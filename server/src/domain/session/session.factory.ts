import { Injectable } from '@nestjs/common';
import { Schedule } from '../../domain/schedule/schedule.entity';
import { Session } from '../../domain/session/session.entity';
import { Holiday } from '../../domain/holiday/holiday.entity';
import { AppConfig } from '../../config/app.config';
import { toZonedTime, fromZonedTime } from 'date-fns-tz';
import { addDays, format, parse } from 'date-fns';

@Injectable()
export class SessionFactory {
  private readonly HOLIDAY_VALUE = 7;
  private readonly TIMEZONE = 'Asia/Tokyo'; // JST固定

  createSessionsFromSchedule(schedule: Schedule, holidays: Holiday[] = []): Session[] {
    const now = new Date();
    return this.createSessionsFromScheduleWithStartDate(schedule, now, holidays);
  }

  createSessionsFromScheduleWithStartDate(
    schedule: Schedule,
    startFrom: Date,
    holidays: Holiday[] = [],
  ): Session[] {
    const holidayDates = new Set(
      holidays.map((h) => format(toZonedTime(new Date(h.date), this.TIMEZONE), 'yyyy-MM-dd')),
    );

    const { startDate, endDate } = this.calculateDateRange(schedule, startFrom);

    // リカレンスパターンがない場合（単発）
    if (!schedule.recurrencePattern) {
      return this.handleSingleOccurrence(schedule, startFrom);
    }

    const { pattern: recurrencePattern, weekdays } = this.parseRecurrencePattern(
      schedule.recurrencePattern,
    );

    const baseDateJST = this.calculateBaseDateJST(schedule, startDate);
    const currentDate = this.adjustToStartDate(
      new Date(baseDateJST),
      startDate,
      recurrencePattern,
      weekdays,
      holidayDates,
    );

    const sessions: Session[] = [];
    const endDateOnly = this.setToEndOfDay(endDate);

    while (currentDate <= endDateOnly) {
      if (
        this.isValidSessionDate(
          currentDate,
          schedule,
          startDate,
          startFrom,
          recurrencePattern,
          weekdays,
          holidayDates,
          baseDateJST,
        )
      ) {
        const session = this.createSession(currentDate, schedule, startFrom);
        if (session) sessions.push(session);
      }

      this.incrementDate(currentDate, recurrencePattern, weekdays, holidayDates, baseDateJST);

      if (schedule.recurrenceCount && sessions.length >= schedule.recurrenceCount) {
        break;
      }
    }

    return sessions;
  }

  private calculateDateRange(schedule: Schedule, startFrom: Date) {
    const startDate =
      schedule.recurrenceStartAt && schedule.recurrenceStartAt > startFrom
        ? new Date(schedule.recurrenceStartAt)
        : new Date(startFrom);

    const now = new Date();
    const capDate = new Date(now);
    capDate.setMonth(capDate.getMonth() + AppConfig.schedule.generateMonthsAhead);

    let endDate: Date;
    if (schedule.recurrenceEndAt) {
      const recurrenceEnd = new Date(schedule.recurrenceEndAt);
      endDate = recurrenceEnd < capDate ? recurrenceEnd : new Date(capDate);
    } else {
      endDate = new Date(capDate);
    }

    return { startDate, endDate };
  }

  private handleSingleOccurrence(schedule: Schedule, startFrom: Date): Session[] {
    if (!schedule.recurrenceStartAt) return [];

    const recurrenceStartAtJST = toZonedTime(new Date(schedule.recurrenceStartAt), this.TIMEZONE);
    const session = this.createSession(recurrenceStartAtJST, schedule, startFrom);
    return session ? [session] : [];
  }

  private isValidSessionDate(
    date: Date,
    schedule: Schedule,
    startDate: Date,
    startFrom: Date,
    pattern: string,
    weekdays: number[] | null,
    holidayDates: Set<string>,
    baseDateJST: Date,
  ): boolean {
    if (this.isExceptionDate(date, schedule.exceptionDates)) return false;

    // 曜日要件のチェック
    const matchesWeekday =
      !weekdays || weekdays.length === 0 || this.matchesWeekdays(date, weekdays, holidayDates);
    if (!matchesWeekday) return false;

    // 隔週の周期チェック
    if (pattern === 'biweekly' && weekdays && weekdays.length > 0) {
      const daysDiff = Math.floor(
        (this.setToStartOfDay(date).getTime() - this.setToStartOfDay(baseDateJST).getTime()) /
          (24 * 60 * 60 * 1000),
      );
      const weeksDiff = Math.floor(daysDiff / 7);
      if (weeksDiff % 2 !== 0) return false;
    }

    return true;
  }

  private createSession(date: Date, schedule: Schedule, startFrom: Date): Session | null {
    const dateStr = format(date, 'yyyy-MM-dd');
    const startTimeUTC = fromZonedTime(
      parse(this.toDateTimeString(dateStr, schedule.startTime), 'yyyy-MM-dd HH:mm:ss', new Date()),
      this.TIMEZONE,
    );
    const endTimeUTC = fromZonedTime(
      parse(this.toDateTimeString(dateStr, schedule.endTime), 'yyyy-MM-dd HH:mm:ss', new Date()),
      this.TIMEZONE,
    );

    if (startTimeUTC < startFrom) return null;

    return Session.create({
      scheduleId: schedule.id,
      courseId: schedule.courseId,
      storeId: schedule.storeId,
      organizationId: schedule.organizationId,
      startAt: startTimeUTC,
      endAt: endTimeUTC,
    });
  }

  private calculateBaseDateJST(schedule: Schedule, startDate: Date): Date {
    if (schedule.recurrenceStartAt) {
      return toZonedTime(new Date(schedule.recurrenceStartAt), this.TIMEZONE);
    }
    return new Date(startDate);
  }

  private isExceptionDate(date: Date, exceptionDatesStr?: string): boolean {
    if (!exceptionDatesStr) return false;
    const dateStr = format(date, 'yyyy-MM-dd');
    return exceptionDatesStr.split(',').some((ex) => {
      const exDate = new Date(ex.trim());
      return format(exDate, 'yyyy-MM-dd') === dateStr;
    });
  }

  private adjustToStartDate(
    currentDate: Date,
    startDate: Date,
    pattern: string,
    weekdays: number[] | null,
    holidayDates: Set<string>,
  ): Date {
    this.setToStartOfDay(currentDate);
    const startDateOnly = this.setToStartOfDay(new Date(startDate));

    if (currentDate >= startDateOnly) return currentDate;

    const daysDiff = Math.ceil(
      (startDateOnly.getTime() - currentDate.getTime()) / (24 * 60 * 60 * 1000),
    );

    switch (pattern) {
      case 'daily':
        currentDate.setDate(currentDate.getDate() + daysDiff);
        break;
      case 'weekly':
      case 'biweekly':
        const interval = pattern === 'biweekly' ? 2 : 1;
        if (weekdays && weekdays.length > 0) {
          return this.findNextWeekdayMatch(startDateOnly, weekdays, interval, holidayDates);
        }
        currentDate.setDate(
          currentDate.getDate() + Math.ceil(daysDiff / (7 * interval)) * (7 * interval),
        );
        break;
      case 'monthly':
        currentDate.setFullYear(
          startDateOnly.getFullYear(),
          startDateOnly.getMonth(),
          currentDate.getDate(),
        );
        if (currentDate < startDateOnly) currentDate.setMonth(currentDate.getMonth() + 1);
        break;
      default:
        currentDate.setDate(currentDate.getDate() + Math.ceil(daysDiff / 7) * 7);
    }
    return currentDate;
  }

  private incrementDate(
    currentDate: Date,
    pattern: string,
    weekdays: number[] | null,
    holidayDates: Set<string>,
    baseDateJST: Date,
  ): void {
    switch (pattern) {
      case 'daily':
        currentDate.setDate(currentDate.getDate() + 1);
        break;
      case 'weekly':
      case 'biweekly':
        if (weekdays && weekdays.length > 0) {
          currentDate.setDate(currentDate.getDate() + 1);
          const next = this.findNextWeekdayMatch(currentDate, weekdays, 1, holidayDates);
          currentDate.setTime(next.getTime());
        } else {
          currentDate.setDate(currentDate.getDate() + (pattern === 'biweekly' ? 14 : 7));
        }
        break;
      case 'monthly':
        currentDate.setMonth(currentDate.getMonth() + 1);
        this.adjustMonthEnd(currentDate, baseDateJST.getDate());
        break;
      default:
        currentDate.setDate(currentDate.getDate() + 7);
    }
  }

  private adjustMonthEnd(date: Date, originalDay: number): void {
    const maxDay = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
    date.setDate(Math.min(originalDay, maxDay));
  }

  private setToStartOfDay(date: Date): Date {
    date.setHours(0, 0, 0, 0);
    return date;
  }

  private setToEndOfDay(date: Date): Date {
    date.setHours(23, 59, 59, 999);
    return date;
  }

  private toDateTimeString(dateStr: string, time: string): string {
    if (time === '24:00') {
      const d = addDays(parse(dateStr, 'yyyy-MM-dd', new Date()), 1);
      return `${format(d, 'yyyy-MM-dd')} 00:00:00`;
    }
    return `${dateStr} ${time}:00`;
  }

  private parseRecurrencePattern(pattern: string | null | undefined): {
    pattern: string;
    weekdays: number[] | null;
  } {
    if (!pattern) return { pattern: '', weekdays: null };

    const [patternType, weekdaysStr] = pattern.split(':');
    const patternLower = patternType.toLowerCase();

    if ((patternLower === 'weekly' || patternLower === 'biweekly') && weekdaysStr) {
      const weekdayMap: { [key: string]: number } = {
        sun: 0,
        mon: 1,
        tue: 2,
        wed: 3,
        thu: 4,
        fri: 5,
        sat: 6,
        holiday: this.HOLIDAY_VALUE,
      };
      const weekdays = weekdaysStr
        .split(',')
        .map((day) => weekdayMap[day.trim().toLowerCase()])
        .filter((day) => day !== undefined);

      return { pattern: patternLower, weekdays: weekdays.length > 0 ? weekdays : null };
    }
    return { pattern: patternLower, weekdays: null };
  }

  private matchesWeekdays(date: Date, weekdays: number[], holidayDates: Set<string>): boolean {
    const isHoliday = holidayDates.has(format(date, 'yyyy-MM-dd'));
    if (isHoliday) return weekdays.includes(this.HOLIDAY_VALUE);
    return weekdays.includes(date.getDay());
  }

  private findNextWeekdayMatch(
    date: Date,
    weekdays: number[],
    intervalWeeks: number,
    holidayDates: Set<string>,
  ): Date {
    const result = new Date(date);
    for (let i = 0; i < intervalWeeks * 7 * 2; i++) {
      if (this.matchesWeekdays(result, weekdays, holidayDates)) return result;
      result.setDate(result.getDate() + 1);
    }
    result.setTime(date.getTime());
    result.setDate(result.getDate() + intervalWeeks * 7);
    return result;
  }
}
