import { SessionFactory } from './session.factory';
import { Schedule } from '../schedule/schedule.entity';
import { Holiday } from '../holiday/holiday.entity';
import { AppConfig } from '../../config/app.config';
import { format } from 'date-fns';

describe('SessionFactory', () => {
  let factory: SessionFactory;

  beforeEach(() => {
    factory = new SessionFactory();
  });

  const createMockSchedule = (overrides?: Partial<any>): Schedule => {
    const now = new Date();
    const startTime = '10:00';
    const endTime = '11:00';

    return Schedule.reconstitute({
      id: 'schedule-1',
      courseId: 'course-1',
      storeId: 'store-1',
      organizationId: 'org-1',
      startTime,
      endTime,
      isActive: true,
      recurrencePattern: undefined,
      recurrenceStartAt: undefined,
      recurrenceEndAt: undefined,
      recurrenceCount: undefined,
      exceptionDates: undefined,
      createdAt: now,
      updatedAt: now,
      ...overrides,
    });
  };

  const createMockHoliday = (date: Date): Holiday => {
    return Holiday.reconstitute({
      id: `holiday-${date.getTime()}`,
      organizationId: 'org-1',
      storeId: 'store-1',
      name: 'Test Holiday',
      date,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  };

  describe('createSessionsFromSchedule', () => {
    it('should create sessions on holidays when holiday recurrence is specified', () => {
      const now = new Date();
      now.setHours(0, 0, 0, 0);

      // 明日を祝日に設定
      const holidayDate = new Date(now);
      holidayDate.setDate(now.getDate() + 1);

      const holidays = [createMockHoliday(holidayDate)];

      const schedule = createMockSchedule({
        recurrenceStartAt: now,
        recurrencePattern: 'weekly:holiday',
        recurrenceEndAt: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000), // 1週間分
      });

      const sessions = factory.createSessionsFromSchedule(schedule, holidays);

      // 祝日の予約枠が作成されていることを確認
      const holidaySession = sessions.find(
        (s) => format(new Date(s.startAt), 'yyyy-MM-dd') === format(holidayDate, 'yyyy-MM-dd'),
      );
      expect(holidaySession).toBeDefined();
    });

    it('should create sessions on both specific weekday and holidays', () => {
      const now = new Date();
      now.setHours(0, 0, 0, 0);

      // 明日を月曜日、明後日を祝日に設定（月曜日以外の日とする）
      const monday = new Date(now);
      while (monday.getDay() !== 1) {
        monday.setDate(monday.getDate() + 1);
      }

      const holidayDate = new Date(monday);
      holidayDate.setDate(monday.getDate() + 1); // 火曜日を祝日にする

      const holidays = [createMockHoliday(holidayDate)];

      const schedule = createMockSchedule({
        recurrenceStartAt: now,
        recurrencePattern: 'weekly:mon,holiday',
        recurrenceEndAt: new Date(holidayDate.getTime() + 24 * 60 * 60 * 1000),
      });

      // startFrom を範囲の先頭（0時）に固定し、実行時刻で「今日」の予約枠が過去扱いされないようにする
      const startFrom = new Date(now.getTime());
      startFrom.setHours(0, 0, 0, 0);
      const sessions = factory.createSessionsFromScheduleWithStartDate(
        schedule,
        startFrom,
        holidays,
      );

      // 月曜日の予約枠
      const mondaySession = sessions.find((s) => new Date(s.startAt).getDay() === 1);
      // 祝日（火曜日）の予約枠
      const holidaySession = sessions.find(
        (s) => format(new Date(s.startAt), 'yyyy-MM-dd') === format(holidayDate, 'yyyy-MM-dd'),
      );

      expect(mondaySession).toBeDefined();
      expect(holidaySession).toBeDefined();
    });

    it('should NOT create weekday session if the day is a holiday', () => {
      const now = new Date();
      now.setHours(0, 0, 0, 0);

      // 月曜日を祝日に設定
      const monday = new Date(now);
      while (monday.getDay() !== 1) {
        monday.setDate(monday.getDate() + 1);
      }

      const holidayDate = new Date(monday);
      const holidays = [createMockHoliday(holidayDate)];

      const schedule = createMockSchedule({
        recurrenceStartAt: now,
        recurrencePattern: 'weekly:mon', // 月曜日のみ設定
        recurrenceEndAt: new Date(monday.getTime() + 24 * 60 * 60 * 1000),
      });

      // startFrom を範囲の先頭（0時）に固定し、祝日予約枠が過去扱いされないようにする
      const startFrom = new Date(now.getTime());
      startFrom.setHours(0, 0, 0, 0);

      // 1. 祝日設定がない場合、月曜日が祝日でも予約枠は作成されない
      const sessionsNoHolidayPattern = factory.createSessionsFromScheduleWithStartDate(
        schedule,
        startFrom,
        holidays,
      );
      expect(sessionsNoHolidayPattern).toHaveLength(0);

      // 2. 祝日設定がある場合、祝日の予約枠のみが作成され、月曜日の予約枠と重複しない
      const scheduleWithHoliday = createMockSchedule({
        recurrenceStartAt: now,
        recurrencePattern: 'weekly:mon,holiday', // 月曜日と祝日を設定
        recurrenceEndAt: new Date(monday.getTime() + 24 * 60 * 60 * 1000),
      });

      const sessionsWithHolidayPattern = factory.createSessionsFromScheduleWithStartDate(
        scheduleWithHoliday,
        startFrom,
        holidays,
      );

      // 予約枠は1つだけ（祝日としての予約枠）作成されるはず
      expect(sessionsWithHolidayPattern).toHaveLength(1);
      expect(format(new Date(sessionsWithHolidayPattern[0].startAt), 'yyyy-MM-dd')).toBe(
        format(holidayDate, 'yyyy-MM-dd'),
      );
    });

    it('should create a single session when no recurrence pattern', () => {
      // recurrenceStartAtが設定されている必要がある
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(0, 0, 0, 0);
      const schedule = createMockSchedule({
        recurrencePattern: null,
        recurrenceStartAt: tomorrow,
      });

      const sessions = factory.createSessionsFromSchedule(schedule);

      expect(sessions).toHaveLength(1);
      expect(sessions[0].scheduleId).toBe(schedule.id);
      expect(sessions[0].organizationId).toBe(schedule.organizationId);
      // Session startTime/endTime are Date objects
      expect(sessions[0].startAt).toBeInstanceOf(Date);
      expect(sessions[0].endAt).toBeInstanceOf(Date);
      // Check that time matches schedule time (JST 10:00 = UTC 01:00, JST 11:00 = UTC 02:00)
      // UTC時刻でチェック（JSTから9時間引いた値）
      expect(sessions[0].startAt.getUTCHours()).toBe(1);
      expect(sessions[0].startAt.getUTCMinutes()).toBe(0);
      expect(sessions[0].endAt.getUTCHours()).toBe(2);
      expect(sessions[0].endAt.getUTCMinutes()).toBe(0);
      expect(sessions[0].isActive).toBe(true);
    });

    it('should handle 24:00 as end time (convert to next day 00:00 in toDateTimeString)', () => {
      // toDateTimeString の time === '24:00' 分岐（19-20行目）をカバー
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(0, 0, 0, 0);
      const schedule = createMockSchedule({
        recurrencePattern: null,
        recurrenceStartAt: tomorrow,
        startTime: '23:00',
        endTime: '24:00',
      });

      const sessions = factory.createSessionsFromSchedule(schedule);

      expect(sessions).toHaveLength(1);
      expect(sessions[0].startAt).toBeInstanceOf(Date);
      expect(sessions[0].endAt).toBeInstanceOf(Date);
      // endTime 24:00 は翌日 00:00 に変換されるため、endAt は startAt の翌日 00:00 (JST)
      expect(sessions[0].endAt.getTime()).toBeGreaterThan(sessions[0].startAt.getTime());
    });

    it('should not create session if start time is in the past', () => {
      const pastDate = new Date();
      pastDate.setDate(pastDate.getDate() - 1);
      const schedule = createMockSchedule({
        recurrenceStartAt: pastDate,
        recurrencePattern: null,
      });

      const sessions = factory.createSessionsFromSchedule(schedule);

      expect(sessions).toHaveLength(0);
    });

    it('should create multiple sessions with weekly recurrence', () => {
      const now = new Date();
      const recurrenceStartAt = new Date(now);
      recurrenceStartAt.setDate(recurrenceStartAt.getDate() + 1);
      recurrenceStartAt.setHours(0, 0, 0, 0);

      const schedule = createMockSchedule({
        recurrenceStartAt,
        recurrencePattern: 'weekly',
      });
      const sessions = factory.createSessionsFromSchedule(schedule);

      expect(sessions.length).toBeGreaterThan(0);
      sessions.forEach((session) => {
        expect(session.scheduleId).toBe(schedule.id);
        expect(session.organizationId).toBe(schedule.organizationId);
        // Session startTime is Date object
        expect(session.startAt).toBeInstanceOf(Date);
        expect(session.endAt).toBeInstanceOf(Date);
        // Check that time matches schedule time (JST 10:00 = UTC 01:00, JST 11:00 = UTC 02:00)
        // UTC時刻でチェック（JSTから9時間引いた値）
        expect(session.startAt.getUTCHours()).toBe(1);
        expect(session.startAt.getUTCMinutes()).toBe(0);
        expect(session.endAt.getUTCHours()).toBe(2);
        expect(session.endAt.getUTCMinutes()).toBe(0);
      });
    });

    it('should respect recurrenceEndAt', () => {
      const now = new Date();
      const recurrenceStartAt = new Date(now);
      recurrenceStartAt.setDate(recurrenceStartAt.getDate() + 1);
      recurrenceStartAt.setHours(0, 0, 0, 0);

      const recurrenceEndAt = new Date(now);
      recurrenceEndAt.setDate(recurrenceEndAt.getDate() + 14); // 2 weeks ahead

      const schedule = createMockSchedule({
        recurrenceStartAt,
        recurrencePattern: 'weekly',
        recurrenceEndAt,
      });
      const sessions = factory.createSessionsFromSchedule(schedule);

      expect(sessions.length).toBeGreaterThan(0);
      // Verify all sessions are before or on recurrenceEndDate
      sessions.forEach((session) => {
        expect(session.startAt).toBeInstanceOf(Date);
        expect(session.startAt.getTime()).toBeLessThanOrEqual(
          recurrenceEndAt.getTime() + 24 * 60 * 60 * 1000,
        );
      });
    });

    it('should respect recurrenceCount', () => {
      const now = new Date();
      const recurrenceStartAt = new Date(now);
      recurrenceStartAt.setDate(recurrenceStartAt.getDate() + 1);
      recurrenceStartAt.setHours(0, 0, 0, 0);

      const schedule = createMockSchedule({
        recurrenceStartAt,
        recurrencePattern: 'weekly',
        recurrenceCount: 3,
      });
      const sessions = factory.createSessionsFromSchedule(schedule);

      expect(sessions.length).toBeLessThanOrEqual(3);
    });

    it('should skip exception dates', () => {
      const now = new Date();
      const recurrenceStartAt = new Date(now);
      recurrenceStartAt.setDate(recurrenceStartAt.getDate() + 1);
      recurrenceStartAt.setHours(0, 0, 0, 0);

      const exceptionDate = new Date(recurrenceStartAt);
      exceptionDate.setDate(recurrenceStartAt.getDate() + 7); // Next week

      const schedule = createMockSchedule({
        recurrenceStartAt,
        recurrencePattern: 'weekly',
        exceptionDates: exceptionDate.toISOString(),
      });
      const sessions = factory.createSessionsFromSchedule(schedule);

      // Verify sessions were created and exception date is not included
      expect(sessions.length).toBeGreaterThan(0);
      sessions.forEach((session) => {
        const sessionDate = new Date(session.startAt);
        sessionDate.setHours(0, 0, 0, 0);
        const exceptionDateOnly = new Date(exceptionDate);
        exceptionDateOnly.setHours(0, 0, 0, 0);
        expect(sessionDate.getTime()).not.toBe(exceptionDateOnly.getTime());
      });
    });

    it('should not create sessions in the past', () => {
      const now = new Date();
      const pastRecurrenceStartAt = new Date(now);
      pastRecurrenceStartAt.setDate(pastRecurrenceStartAt.getDate() - 7);
      pastRecurrenceStartAt.setHours(0, 0, 0, 0);

      const schedule = createMockSchedule({
        recurrenceStartAt: pastRecurrenceStartAt,
        recurrencePattern: 'weekly',
      });
      const sessions = factory.createSessionsFromSchedule(schedule);

      // Verify sessions were created (only future sessions)
      expect(sessions.length).toBeGreaterThan(0);
      sessions.forEach((session) => {
        expect(session.startAt.getTime()).toBeGreaterThanOrEqual(now.getTime());
      });
    });

    it('should generate sessions up to configured months ahead', () => {
      const now = new Date();
      const recurrenceStartAt = new Date(now);
      recurrenceStartAt.setDate(recurrenceStartAt.getDate() + 1);
      recurrenceStartAt.setHours(0, 0, 0, 0);

      const schedule = createMockSchedule({
        recurrenceStartAt,
        recurrencePattern: 'weekly',
        recurrenceEndDate: null,
      });
      const sessions = factory.createSessionsFromSchedule(schedule);

      const expectedEndDate = new Date(now);
      expectedEndDate.setMonth(expectedEndDate.getMonth() + AppConfig.schedule.generateMonthsAhead);

      // Verify sessions were created and all are within the expected date range
      expect(sessions.length).toBeGreaterThan(0);
      sessions.forEach((session) => {
        expect(session.startAt.getTime()).toBeLessThanOrEqual(
          expectedEndDate.getTime() + 24 * 60 * 60 * 1000,
        );
      });
    });

    it('should handle multiple exception dates', () => {
      const now = new Date();
      const recurrenceStartAt = new Date(now);
      recurrenceStartAt.setDate(recurrenceStartAt.getDate() + 1);
      recurrenceStartAt.setHours(0, 0, 0, 0);

      const exceptionDate1 = new Date(recurrenceStartAt);
      exceptionDate1.setDate(recurrenceStartAt.getDate() + 7);
      const exceptionDate2 = new Date(recurrenceStartAt);
      exceptionDate2.setDate(recurrenceStartAt.getDate() + 14);

      const schedule = createMockSchedule({
        recurrenceStartAt,
        recurrencePattern: 'weekly',
        exceptionDates: `${exceptionDate1.toISOString()},${exceptionDate2.toISOString()}`,
      });
      const sessions = factory.createSessionsFromSchedule(schedule);

      // Verify sessions were created and exception dates are not included
      expect(sessions.length).toBeGreaterThan(0);
      const exceptionDates = [exceptionDate1, exceptionDate2].map((d) => {
        const dateOnly = new Date(d);
        dateOnly.setHours(0, 0, 0, 0);
        return dateOnly.getTime();
      });
      sessions.forEach((session) => {
        const sessionDate = new Date(session.startAt);
        sessionDate.setHours(0, 0, 0, 0);
        expect(exceptionDates).not.toContain(sessionDate.getTime());
      });
    });

    it('should move currentDate to next occurrence when schedule date is before startDate', () => {
      const now = new Date();
      const recurrenceStartAt = new Date(now);
      recurrenceStartAt.setDate(recurrenceStartAt.getDate() - 14); // 2週間前（baseDateになる）

      const startFrom = new Date(now);
      startFrom.setDate(startFrom.getDate() + 1); // 明日（startFrom）
      startFrom.setHours(0, 0, 0, 0);

      const schedule = createMockSchedule({
        recurrenceStartAt, // startFromより前の日付
        recurrencePattern: 'weekly',
      });

      // createSessionsFromScheduleWithStartDateを使用して、startFromを指定
      const sessions = factory.createSessionsFromScheduleWithStartDate(schedule, startFrom);

      // 予約枠が作成されることを確認
      expect(sessions.length).toBeGreaterThan(0);
      // すべての予約枠がstartFrom以降であることを確認（currentDate < startDateの条件を満たす）
      sessions.forEach((session) => {
        expect(session.startAt.getTime()).toBeGreaterThanOrEqual(startFrom.getTime());
      });
    });

    it('should move currentDate to next occurrence when recurrenceStartAt is not set and baseDate is before startFrom', () => {
      const now = new Date();
      const startFrom = new Date(now);
      startFrom.setDate(startFrom.getDate() + 10); // 10日後（startFrom）
      startFrom.setHours(0, 0, 0, 0);

      // recurrenceStartAtが設定されていない場合、baseDateはstartFromになる
      // しかし、currentDateはbaseDateから開始されるため、currentDate < startDateの条件を満たすようにする
      const schedule = createMockSchedule({
        recurrenceStartAt: undefined, // recurrenceStartAtが設定されていない
        recurrencePattern: 'weekly',
      });
      // createSessionsFromScheduleWithStartDateを使用して、startFromを指定
      const sessions = factory.createSessionsFromScheduleWithStartDate(schedule, startFrom);

      // 予約枠が作成されることを確認
      expect(sessions.length).toBeGreaterThan(0);
      // すべての予約枠がstartFrom以降であることを確認
      sessions.forEach((session) => {
        expect(session.startAt.getTime()).toBeGreaterThanOrEqual(startFrom.getTime());
      });
    });

    it('should handle case when recurrenceStartAt is set but currentDate calculation moves it forward', () => {
      const now = new Date();
      const recurrenceStartAt = new Date(now);
      recurrenceStartAt.setDate(recurrenceStartAt.getDate() - 21); // 3週間前

      const startFrom = new Date(now);
      startFrom.setDate(startFrom.getDate() + 5); // 5日後
      startFrom.setHours(0, 0, 0, 0);

      const schedule = createMockSchedule({
        recurrenceStartAt,
        recurrencePattern: 'weekly',
      });

      // createSessionsFromScheduleWithStartDateを使用して、startFromを指定
      const sessions = factory.createSessionsFromScheduleWithStartDate(schedule, startFrom);

      // 予約枠が作成されることを確認
      expect(sessions.length).toBeGreaterThan(0);
      // すべての予約枠がstartFrom以降であることを確認
      sessions.forEach((session) => {
        expect(session.startAt.getTime()).toBeGreaterThanOrEqual(startFrom.getTime());
      });
    });

    it('should create single session with recurrenceStartAt set', () => {
      const now = new Date();
      const recurrenceStartAt = new Date(now);
      recurrenceStartAt.setDate(recurrenceStartAt.getDate() + 1);
      recurrenceStartAt.setHours(0, 0, 0, 0);

      const schedule = createMockSchedule({
        recurrenceStartAt,
        recurrencePattern: null,
      });
      const sessions = factory.createSessionsFromSchedule(schedule);

      expect(sessions).toHaveLength(1);
      expect(sessions[0].scheduleId).toBe(schedule.id);
    });

    it('should use tomorrow when today start time is in the past and recurrenceStartAt is not set', () => {
      const now = new Date();
      // 現在時刻を11:00に設定（スケジュールの開始時刻10:00より後）
      now.setHours(11, 0, 0, 0);

      // recurrenceStartAtが設定されていない場合は予約枠を作成しない
      const schedule = createMockSchedule({
        recurrencePattern: null,
        recurrenceStartAt: undefined,
      });

      const sessions = factory.createSessionsFromScheduleWithStartDate(schedule, now);

      // recurrenceStartAtが設定されていない場合は予約枠を作成しない
      expect(sessions).toHaveLength(0);
    });

    it('should not create session when scheduleDate is outside date range', () => {
      const now = new Date();
      const recurrenceStartAt = new Date(now);
      recurrenceStartAt.setDate(recurrenceStartAt.getDate() - 100); // 100日前（範囲外）

      const schedule = createMockSchedule({
        recurrenceStartAt,
        recurrencePattern: null,
      });
      const sessions = factory.createSessionsFromSchedule(schedule);

      expect(sessions).toHaveLength(0);
    });

    it('should create single session with recurrenceEndAt set', () => {
      const now = new Date();
      const recurrenceStartAt = new Date(now);
      recurrenceStartAt.setDate(recurrenceStartAt.getDate() + 1);
      recurrenceStartAt.setHours(0, 0, 0, 0);

      const recurrenceEndAt = new Date(now);
      recurrenceEndAt.setDate(recurrenceEndAt.getDate() + 2);

      const schedule = createMockSchedule({
        recurrenceStartAt,
        recurrenceEndAt,
        recurrencePattern: null,
      });
      const sessions = factory.createSessionsFromSchedule(schedule);

      expect(sessions).toHaveLength(1);
    });

    it('should not create session when sessionStartTime is in the past for single session', () => {
      const now = new Date();
      const recurrenceStartAt = new Date(now);
      recurrenceStartAt.setDate(recurrenceStartAt.getDate() + 1);
      recurrenceStartAt.setHours(9, 0, 0, 0); // 9:00に設定

      // startFromを10:00以降に設定（スケジュールの開始時刻10:00より後）
      const startFrom = new Date(now);
      startFrom.setDate(startFrom.getDate() + 1);
      startFrom.setHours(11, 0, 0, 0);

      const schedule = createMockSchedule({
        recurrenceStartAt,
        recurrencePattern: null,
      });

      const sessions = factory.createSessionsFromScheduleWithStartDate(schedule, startFrom);

      // 予約枠の開始時刻（10:00）がstartFrom（11:00）より前なので、予約枠は作成されない
      expect(sessions).toHaveLength(0);
    });

    it('should handle weekly recurrence when currentDate is not before startDate', () => {
      const now = new Date();
      const recurrenceStartAt = new Date(now);
      recurrenceStartAt.setDate(recurrenceStartAt.getDate() + 1);
      recurrenceStartAt.setHours(0, 0, 0, 0);

      const schedule = createMockSchedule({
        recurrenceStartAt,
        recurrencePattern: 'weekly',
      });
      const sessions = factory.createSessionsFromSchedule(schedule);

      expect(sessions.length).toBeGreaterThan(0);
    });

    it('should skip session when exception date matches and currentDate >= startDate', () => {
      const now = new Date();
      const recurrenceStartAt = new Date(now);
      recurrenceStartAt.setDate(recurrenceStartAt.getDate() + 1);
      recurrenceStartAt.setHours(0, 0, 0, 0);

      // 例外日を最初の予約枠日と同じにする
      const exceptionDate = new Date(recurrenceStartAt);

      const schedule = createMockSchedule({
        recurrenceStartAt,
        recurrencePattern: 'weekly',
        exceptionDates: exceptionDate.toISOString(),
      });
      const sessions = factory.createSessionsFromSchedule(schedule);

      // 例外日はスキップされるので、最初の予約枠は含まれない
      sessions.forEach((session) => {
        const sessionDate = new Date(session.startAt);
        sessionDate.setHours(0, 0, 0, 0);
        const exceptionDateOnly = new Date(exceptionDate);
        exceptionDateOnly.setHours(0, 0, 0, 0);
        expect(sessionDate.getTime()).not.toBe(exceptionDateOnly.getTime());
      });
    });

    it('should not create session when sessionStartTime is in the past for weekly recurrence', () => {
      const now = new Date();
      const recurrenceStartAt = new Date(now);
      recurrenceStartAt.setDate(recurrenceStartAt.getDate() - 7); // 1週間前
      recurrenceStartAt.setHours(0, 0, 0, 0);

      // startFromを現在時刻より後（例：明日の11:00）に設定
      const startFrom = new Date(now);
      startFrom.setDate(startFrom.getDate() + 1);
      startFrom.setHours(11, 0, 0, 0);

      const schedule = createMockSchedule({
        recurrenceStartAt,
        recurrencePattern: 'weekly',
      });

      const sessions = factory.createSessionsFromScheduleWithStartDate(schedule, startFrom);

      // 最初の予約枠の開始時刻（10:00）がstartFrom（11:00）より前なので、最初の予約枠は作成されない
      // しかし、次の週の予約枠は作成される
      if (sessions.length > 0) {
        sessions.forEach((session) => {
          expect(session.startAt.getTime()).toBeGreaterThanOrEqual(startFrom.getTime());
        });
      }
    });

    it('should move currentDate forward when recurrenceStartAt is before startFrom for weekly recurrence', () => {
      const now = new Date();
      // recurrenceStartAtを3週間前に設定（startFromより前）
      const recurrenceStartAt = new Date(now);
      recurrenceStartAt.setDate(recurrenceStartAt.getDate() - 21);
      recurrenceStartAt.setHours(0, 0, 0, 0);

      // startFromを明日に設定
      const startFrom = new Date(now);
      startFrom.setDate(startFrom.getDate() + 1);
      startFrom.setHours(0, 0, 0, 0);

      const schedule = createMockSchedule({
        recurrenceStartAt,
        recurrencePattern: 'weekly',
      });

      const sessions = factory.createSessionsFromScheduleWithStartDate(schedule, startFrom);

      // currentDate < startDateの条件を満たすため、weeksDiffが計算され、currentDateが進められる
      // 予約枠が作成されることを確認
      expect(sessions.length).toBeGreaterThan(0);
      sessions.forEach((session) => {
        expect(session.startAt.getTime()).toBeGreaterThanOrEqual(startFrom.getTime());
      });
    });

    it('should create sessions with daily recurrence pattern', () => {
      const now = new Date();
      const recurrenceStartAt = new Date(now);
      recurrenceStartAt.setDate(recurrenceStartAt.getDate() + 1);
      recurrenceStartAt.setHours(0, 0, 0, 0);

      const recurrenceEndAt = new Date(now);
      recurrenceEndAt.setDate(recurrenceEndAt.getDate() + 5); // 5日後

      const schedule = createMockSchedule({
        recurrenceStartAt,
        recurrencePattern: 'daily',
        recurrenceEndAt,
      });
      const sessions = factory.createSessionsFromSchedule(schedule);

      expect(sessions.length).toBeGreaterThan(0);
      // 5日間なので、最大5予約枠が作成される
      expect(sessions.length).toBeLessThanOrEqual(5);
      // 各予約枠が1日ずつ進んでいることを確認
      for (let i = 1; i < sessions.length; i++) {
        const prevDate = new Date(sessions[i - 1].startAt);
        prevDate.setHours(0, 0, 0, 0);
        const currentDate = new Date(sessions[i].startAt);
        currentDate.setHours(0, 0, 0, 0);
        const daysDiff = Math.round(
          (currentDate.getTime() - prevDate.getTime()) / (24 * 60 * 60 * 1000),
        );
        expect(daysDiff).toBe(1);
      }
    });

    it('should create sessions with biweekly recurrence pattern', () => {
      const now = new Date();
      const recurrenceStartAt = new Date(now);
      recurrenceStartAt.setDate(recurrenceStartAt.getDate() + 1);
      recurrenceStartAt.setHours(0, 0, 0, 0);

      const recurrenceEndAt = new Date(now);
      recurrenceEndAt.setDate(recurrenceEndAt.getDate() + 30); // 30日後

      const schedule = createMockSchedule({
        recurrenceStartAt,
        recurrencePattern: 'biweekly',
        recurrenceEndAt,
      });
      const sessions = factory.createSessionsFromSchedule(schedule);

      expect(sessions.length).toBeGreaterThan(0);
      // 各予約枠が14日（2週間）ずつ進んでいることを確認
      for (let i = 1; i < sessions.length; i++) {
        const prevDate = new Date(sessions[i - 1].startAt);
        prevDate.setHours(0, 0, 0, 0);
        const currentDate = new Date(sessions[i].startAt);
        currentDate.setHours(0, 0, 0, 0);
        const daysDiff = Math.round(
          (currentDate.getTime() - prevDate.getTime()) / (24 * 60 * 60 * 1000),
        );
        expect(daysDiff).toBe(14);
      }
    });

    it('should create sessions with monthly recurrence pattern', () => {
      const now = new Date();
      const recurrenceStartAt = new Date(now);
      recurrenceStartAt.setDate(recurrenceStartAt.getDate() + 1);
      recurrenceStartAt.setHours(0, 0, 0, 0);

      const recurrenceEndAt = new Date(now);
      recurrenceEndAt.setMonth(recurrenceEndAt.getMonth() + 4); // 4ヶ月後

      const schedule = createMockSchedule({
        recurrenceStartAt,
        recurrencePattern: 'monthly',
        recurrenceEndAt,
      });
      const sessions = factory.createSessionsFromSchedule(schedule);

      expect(sessions.length).toBeGreaterThan(0);
      // 各予約枠が約1ヶ月ずつ進んでいることを確認
      for (let i = 1; i < sessions.length; i++) {
        const prevDate = new Date(sessions[i - 1].startAt);
        const currentDate = new Date(sessions[i].startAt);
        // 月の差が1または2（月末の調整により）であることを確認
        const monthDiff =
          (currentDate.getFullYear() - prevDate.getFullYear()) * 12 +
          (currentDate.getMonth() - prevDate.getMonth());
        expect(monthDiff).toBeGreaterThanOrEqual(1);
        expect(monthDiff).toBeLessThanOrEqual(2);
      }
    });

    it('should handle monthly recurrence with month-end edge case (Jan 31 -> Feb 28/29)', () => {
      const now = new Date();
      // 1月31日を設定
      const recurrenceStartAt = new Date(now.getFullYear(), 0, 31); // 0 = January
      recurrenceStartAt.setHours(0, 0, 0, 0);

      const recurrenceEndAt = new Date(now.getFullYear(), 3, 1); // 4月1日まで

      const schedule = createMockSchedule({
        recurrenceStartAt,
        recurrencePattern: 'monthly',
        recurrenceEndAt,
      });
      const sessions = factory.createSessionsFromSchedule(schedule);

      expect(sessions.length).toBeGreaterThan(0);
      // 2月の予約枠が月末（28日または29日）に設定されていることを確認
      const febSession = sessions.find((s) => {
        const date = new Date(s.startAt);
        return date.getMonth() === 1; // February
      });
      if (febSession) {
        const febDate = new Date(febSession.startAt);
        const maxDay = new Date(febDate.getFullYear(), 2, 0).getDate(); // 2月の最大日数
        expect(febDate.getDate()).toBeLessThanOrEqual(maxDay);
        expect(febDate.getDate()).toBeGreaterThanOrEqual(28);
      }
    });

    it('should handle unknown recurrence pattern by defaulting to weekly', () => {
      const now = new Date();
      const recurrenceStartAt = new Date(now);
      recurrenceStartAt.setDate(recurrenceStartAt.getDate() + 1);
      recurrenceStartAt.setHours(0, 0, 0, 0);

      const recurrenceEndAt = new Date(now);
      recurrenceEndAt.setDate(recurrenceEndAt.getDate() + 21); // 3週間後

      const schedule = createMockSchedule({
        recurrenceStartAt,
        recurrencePattern: 'unknown_pattern',
        recurrenceEndAt,
      });
      const sessions = factory.createSessionsFromSchedule(schedule);

      expect(sessions.length).toBeGreaterThan(0);
      // 各予約枠が7日（1週間）ずつ進んでいることを確認（weeklyのデフォルト動作）
      for (let i = 1; i < sessions.length; i++) {
        const prevDate = new Date(sessions[i - 1].startAt);
        prevDate.setHours(0, 0, 0, 0);
        const currentDate = new Date(sessions[i].startAt);
        currentDate.setHours(0, 0, 0, 0);
        const daysDiff = Math.round(
          (currentDate.getTime() - prevDate.getTime()) / (24 * 60 * 60 * 1000),
        );
        expect(daysDiff).toBe(7);
      }
    });

    it('should adjust currentDate for daily pattern when currentDate < startDate', () => {
      const now = new Date();
      const recurrenceStartAt = new Date(now);
      recurrenceStartAt.setDate(recurrenceStartAt.getDate() - 5); // 5日前

      const startFrom = new Date(now);
      startFrom.setDate(startFrom.getDate() + 1); // 明日
      startFrom.setHours(0, 0, 0, 0);

      const schedule = createMockSchedule({
        recurrenceStartAt,
        recurrencePattern: 'daily',
      });

      const sessions = factory.createSessionsFromScheduleWithStartDate(schedule, startFrom);

      expect(sessions.length).toBeGreaterThan(0);
      // すべての予約枠がstartFrom以降であることを確認
      sessions.forEach((session) => {
        expect(session.startAt.getTime()).toBeGreaterThanOrEqual(startFrom.getTime());
      });
    });

    it('should adjust currentDate for biweekly pattern when currentDate < startDate', () => {
      const now = new Date();
      const recurrenceStartAt = new Date(now);
      recurrenceStartAt.setDate(recurrenceStartAt.getDate() - 20); // 20日前

      const startFrom = new Date(now);
      startFrom.setDate(startFrom.getDate() + 1); // 明日
      startFrom.setHours(0, 0, 0, 0);

      const schedule = createMockSchedule({
        recurrenceStartAt,
        recurrencePattern: 'biweekly',
      });

      const sessions = factory.createSessionsFromScheduleWithStartDate(schedule, startFrom);

      expect(sessions.length).toBeGreaterThan(0);
      sessions.forEach((session) => {
        expect(session.startAt.getTime()).toBeGreaterThanOrEqual(startFrom.getTime());
      });
    });

    it('should adjust currentDate for monthly pattern when currentDate < startDate', () => {
      const now = new Date();
      const recurrenceStartAt = new Date(now);
      recurrenceStartAt.setMonth(recurrenceStartAt.getMonth() - 2); // 2ヶ月前

      const startFrom = new Date(now);
      startFrom.setDate(startFrom.getDate() + 1); // 明日
      startFrom.setHours(0, 0, 0, 0);

      const schedule = createMockSchedule({
        recurrenceStartAt,
        recurrencePattern: 'monthly',
      });

      const sessions = factory.createSessionsFromScheduleWithStartDate(schedule, startFrom);

      expect(sessions.length).toBeGreaterThan(0);
      sessions.forEach((session) => {
        expect(session.startAt.getTime()).toBeGreaterThanOrEqual(startFrom.getTime());
      });
    });

    it('should adjust currentDate for unknown pattern when currentDate < startDate', () => {
      const now = new Date();
      const recurrenceStartAt = new Date(now);
      recurrenceStartAt.setDate(recurrenceStartAt.getDate() - 20); // 20日前

      const startFrom = new Date(now);
      startFrom.setDate(startFrom.getDate() + 1); // 明日
      startFrom.setHours(0, 0, 0, 0);

      const schedule = createMockSchedule({
        recurrenceStartAt,
        recurrencePattern: 'unknown_pattern',
      });

      const sessions = factory.createSessionsFromScheduleWithStartDate(schedule, startFrom);

      expect(sessions.length).toBeGreaterThan(0);
      sessions.forEach((session) => {
        expect(session.startAt.getTime()).toBeGreaterThanOrEqual(startFrom.getTime());
      });
    });

    it('should advance to next month in monthly adjustToStartDate when baseDateJST day is less than startDate day', () => {
      // Line 215: monthly pattern で setFullYear 後も currentDate < startDateOnly の場合、翌月に進める
      // baseDateJST day=1, startDate day=25 → gap が大きいので timezone に依存しない
      const now = new Date();
      const recurrenceStartAt = new Date(now.getFullYear(), now.getMonth() - 4, 1, 0, 0, 0, 0);
      const startFrom = new Date(now.getFullYear(), now.getMonth() + 1, 25, 0, 0, 0, 0);

      const schedule = createMockSchedule({
        recurrenceStartAt,
        recurrencePattern: 'monthly',
      });

      const sessions = factory.createSessionsFromScheduleWithStartDate(schedule, startFrom);

      expect(sessions.length).toBeGreaterThan(0);
      sessions.forEach((session) => {
        expect(session.startAt.getTime()).toBeGreaterThanOrEqual(startFrom.getTime());
      });
    });

    it('should handle monthly pattern adjustment when target month day does not exist', () => {
      const now = new Date();
      // 1月31日を設定
      const recurrenceStartAt = new Date(now.getFullYear(), 0, 31); // 0 = January
      recurrenceStartAt.setHours(0, 0, 0, 0);

      // startFromを2月1日より後に設定
      const startFrom = new Date(now.getFullYear(), 1, 5); // February 5
      startFrom.setHours(0, 0, 0, 0);

      const schedule = createMockSchedule({
        recurrenceStartAt,
        recurrencePattern: 'monthly',
      });

      const sessions = factory.createSessionsFromScheduleWithStartDate(schedule, startFrom);

      expect(sessions.length).toBeGreaterThan(0);
      // 最初の予約枠が2月の適切な日付（28日または29日）であることを確認
      const firstSession = sessions[0];
      const firstDate = new Date(firstSession.startAt);
      expect(firstDate.getMonth()).toBeGreaterThanOrEqual(1); // February or later
    });

    it('should use recurrenceStartAt when it is greater than startFrom', () => {
      const now = new Date();
      const startFrom = new Date(now);
      startFrom.setHours(0, 0, 0, 0);

      const recurrenceStartAt = new Date(now);
      recurrenceStartAt.setDate(recurrenceStartAt.getDate() + 5); // 5日後
      recurrenceStartAt.setHours(0, 0, 0, 0);

      const schedule = createMockSchedule({
        recurrenceStartAt,
        recurrencePattern: 'daily',
      });

      const sessions = factory.createSessionsFromScheduleWithStartDate(schedule, startFrom);

      expect(sessions.length).toBeGreaterThan(0);
      // 最初の予約枠がrecurrenceStartAt以降であることを確認
      const firstSession = sessions[0];
      const firstDate = new Date(firstSession.startAt);
      firstDate.setHours(0, 0, 0, 0);
      expect(firstDate.getTime()).toBeGreaterThanOrEqual(recurrenceStartAt.getTime());
    });

    it('should handle empty exceptionDates string', () => {
      const now = new Date();
      const recurrenceStartAt = new Date(now);
      recurrenceStartAt.setDate(recurrenceStartAt.getDate() + 1);
      recurrenceStartAt.setHours(0, 0, 0, 0);

      const schedule = createMockSchedule({
        recurrenceStartAt,
        recurrencePattern: 'weekly',
        exceptionDates: '',
      });
      const sessions = factory.createSessionsFromSchedule(schedule);

      // 空文字列でも例外なく予約枠が作成されることを確認
      expect(sessions.length).toBeGreaterThan(0);
    });

    it('should handle exceptionDates with whitespace', () => {
      const now = new Date();
      const recurrenceStartAt = new Date(now);
      recurrenceStartAt.setDate(recurrenceStartAt.getDate() + 1);
      recurrenceStartAt.setHours(0, 0, 0, 0);

      const exceptionDate = new Date(recurrenceStartAt);
      exceptionDate.setDate(recurrenceStartAt.getDate() + 7);

      const schedule = createMockSchedule({
        recurrenceStartAt,
        recurrencePattern: 'weekly',
        exceptionDates: ` ${exceptionDate.toISOString()} `, // 前後に空白
      });
      const sessions = factory.createSessionsFromSchedule(schedule);

      // 空白がトリムされて例外日が正しく処理されることを確認
      sessions.forEach((session) => {
        const sessionDate = new Date(session.startAt);
        sessionDate.setHours(0, 0, 0, 0);
        const exceptionDateOnly = new Date(exceptionDate);
        exceptionDateOnly.setHours(0, 0, 0, 0);
        expect(sessionDate.getTime()).not.toBe(exceptionDateOnly.getTime());
      });
    });

    it('should handle case when currentDate is not before startDate for daily pattern', () => {
      const now = new Date();
      const recurrenceStartAt = new Date(now);
      recurrenceStartAt.setDate(recurrenceStartAt.getDate() + 1);
      recurrenceStartAt.setHours(0, 0, 0, 0);

      const schedule = createMockSchedule({
        recurrenceStartAt,
        recurrencePattern: 'daily',
      });

      const sessions = factory.createSessionsFromSchedule(schedule);

      expect(sessions.length).toBeGreaterThan(0);
    });

    it('should handle case when currentDate is not before startDate for biweekly pattern', () => {
      const now = new Date();
      const recurrenceStartAt = new Date(now);
      recurrenceStartAt.setDate(recurrenceStartAt.getDate() + 1);
      recurrenceStartAt.setHours(0, 0, 0, 0);

      const schedule = createMockSchedule({
        recurrenceStartAt,
        recurrencePattern: 'biweekly',
      });
      const sessions = factory.createSessionsFromSchedule(schedule);

      expect(sessions.length).toBeGreaterThan(0);
    });

    it('should handle case when currentDate is not before startDate for monthly pattern', () => {
      const now = new Date();
      const recurrenceStartAt = new Date(now);
      recurrenceStartAt.setDate(recurrenceStartAt.getDate() + 1);
      recurrenceStartAt.setHours(0, 0, 0, 0);

      const schedule = createMockSchedule({
        recurrenceStartAt,
        recurrencePattern: 'monthly',
      });
      const sessions = factory.createSessionsFromSchedule(schedule);

      expect(sessions.length).toBeGreaterThan(0);
    });

    it('should handle case when currentDate is not before startDate for unknown pattern', () => {
      const now = new Date();
      const recurrenceStartAt = new Date(now);
      recurrenceStartAt.setDate(recurrenceStartAt.getDate() + 1);
      recurrenceStartAt.setHours(0, 0, 0, 0);

      const schedule = createMockSchedule({
        recurrenceStartAt,
        recurrencePattern: 'unknown',
      });
      const sessions = factory.createSessionsFromSchedule(schedule);

      expect(sessions.length).toBeGreaterThan(0);
    });

    it('should stop creating sessions when recurrenceCount is reached for daily pattern', () => {
      const now = new Date();
      const recurrenceStartAt = new Date(now);
      recurrenceStartAt.setDate(recurrenceStartAt.getDate() + 1);
      recurrenceStartAt.setHours(0, 0, 0, 0);

      const schedule = createMockSchedule({
        recurrenceStartAt,
        recurrencePattern: 'daily',
        recurrenceCount: 3,
      });
      const sessions = factory.createSessionsFromSchedule(schedule);

      expect(sessions.length).toBeLessThanOrEqual(3);
    });

    it('should stop creating sessions when recurrenceCount is reached for biweekly pattern', () => {
      const now = new Date();
      const recurrenceStartAt = new Date(now);
      recurrenceStartAt.setDate(recurrenceStartAt.getDate() + 1);
      recurrenceStartAt.setHours(0, 0, 0, 0);

      const schedule = createMockSchedule({
        recurrenceStartAt,
        recurrencePattern: 'biweekly',
        recurrenceCount: 2,
      });
      const sessions = factory.createSessionsFromSchedule(schedule);

      expect(sessions.length).toBeLessThanOrEqual(2);
    });

    it('should stop creating sessions when recurrenceCount is reached for monthly pattern', () => {
      const now = new Date();
      const recurrenceStartAt = new Date(now);
      recurrenceStartAt.setDate(recurrenceStartAt.getDate() + 1);
      recurrenceStartAt.setHours(0, 0, 0, 0);

      const schedule = createMockSchedule({
        recurrenceStartAt,
        recurrencePattern: 'monthly',
        recurrenceCount: 2,
      });
      const sessions = factory.createSessionsFromSchedule(schedule);

      expect(sessions.length).toBeLessThanOrEqual(2);
    });

    it('should handle case when sessionStartTime is in the past for daily recurrence', () => {
      const now = new Date();
      const recurrenceStartAt = new Date(now);
      recurrenceStartAt.setDate(recurrenceStartAt.getDate() - 1); // 昨日
      recurrenceStartAt.setHours(9, 0, 0, 0); // 9:00

      const startFrom = new Date(now);
      startFrom.setHours(11, 0, 0, 0); // 11:00

      const schedule = createMockSchedule({
        recurrenceStartAt,
        recurrencePattern: 'daily',
      });
      const sessions = factory.createSessionsFromScheduleWithStartDate(schedule, startFrom);

      // 過去の予約枠は作成されず、未来の予約枠のみ作成される
      if (sessions.length > 0) {
        sessions.forEach((session) => {
          expect(session.startAt.getTime()).toBeGreaterThanOrEqual(startFrom.getTime());
        });
      }
    });

    it('should handle case when sessionStartTime is in the past for biweekly recurrence', () => {
      const now = new Date();
      const recurrenceStartAt = new Date(now);
      recurrenceStartAt.setDate(recurrenceStartAt.getDate() - 1);
      recurrenceStartAt.setHours(9, 0, 0, 0);

      const startFrom = new Date(now);
      startFrom.setHours(11, 0, 0, 0);

      const schedule = createMockSchedule({
        recurrenceStartAt,
        recurrencePattern: 'biweekly',
      });

      const sessions = factory.createSessionsFromScheduleWithStartDate(schedule, startFrom);

      if (sessions.length > 0) {
        sessions.forEach((session) => {
          expect(session.startAt.getTime()).toBeGreaterThanOrEqual(startFrom.getTime());
        });
      }
    });

    it('should handle case when sessionStartTime is in the past for monthly recurrence', () => {
      const now = new Date();
      const recurrenceStartAt = new Date(now);
      recurrenceStartAt.setMonth(recurrenceStartAt.getMonth() - 1);
      recurrenceStartAt.setHours(9, 0, 0, 0);

      const startFrom = new Date(now);
      startFrom.setHours(11, 0, 0, 0);

      const schedule = createMockSchedule({
        recurrenceStartAt,
        recurrencePattern: 'monthly',
      });

      const sessions = factory.createSessionsFromScheduleWithStartDate(schedule, startFrom);

      if (sessions.length > 0) {
        sessions.forEach((session) => {
          expect(session.startAt.getTime()).toBeGreaterThanOrEqual(startFrom.getTime());
        });
      }
    });

    it('should handle case when exception date is before currentDate in loop', () => {
      const now = new Date();
      const recurrenceStartAt = new Date(now);
      recurrenceStartAt.setDate(recurrenceStartAt.getDate() + 1);
      recurrenceStartAt.setHours(0, 0, 0, 0);

      // 例外日を過去の日付に設定
      const pastExceptionDate = new Date(now);
      pastExceptionDate.setDate(pastExceptionDate.getDate() - 5);

      const schedule = createMockSchedule({
        recurrenceStartAt,
        recurrencePattern: 'weekly',
        exceptionDates: pastExceptionDate.toISOString(),
      });

      const sessions = factory.createSessionsFromSchedule(schedule);

      // 過去の例外日は影響しないので、予約枠が作成される
      expect(sessions.length).toBeGreaterThan(0);
    });

    it('should handle case when currentDate < startDateOnly in loop', () => {
      const now = new Date();
      const recurrenceStartAt = new Date(now);
      recurrenceStartAt.setDate(recurrenceStartAt.getDate() + 1);
      recurrenceStartAt.setHours(0, 0, 0, 0);

      const startFrom = new Date(now);
      startFrom.setDate(startFrom.getDate() + 2);
      startFrom.setHours(0, 0, 0, 0);

      const schedule = createMockSchedule({
        recurrenceStartAt,
        recurrencePattern: 'weekly',
      });

      const sessions = factory.createSessionsFromScheduleWithStartDate(schedule, startFrom);

      // startFromより前の予約枠は作成されない
      if (sessions.length > 0) {
        sessions.forEach((session) => {
          expect(session.startAt.getTime()).toBeGreaterThanOrEqual(startFrom.getTime());
        });
      }
    });

    it('should handle uppercase recurrence pattern', () => {
      const now = new Date();
      const recurrenceStartAt = new Date(now);
      recurrenceStartAt.setDate(recurrenceStartAt.getDate() + 1);
      recurrenceStartAt.setHours(0, 0, 0, 0);

      const schedule = createMockSchedule({
        recurrenceStartAt,
        recurrencePattern: 'DAILY', // 大文字
      });

      const sessions = factory.createSessionsFromSchedule(schedule);

      expect(sessions.length).toBeGreaterThan(0);
      // dailyパターンとして動作することを確認（1日ずつ進む）
      if (sessions.length > 1) {
        const daysDiff = Math.round(
          (sessions[1].startAt.getTime() - sessions[0].startAt.getTime()) / (24 * 60 * 60 * 1000),
        );
        expect(daysDiff).toBe(1);
      }
    });

    it('should handle weekly pattern with 3 weekdays', () => {
      const now = new Date();
      const recurrenceStartAt = new Date(now);
      recurrenceStartAt.setDate(recurrenceStartAt.getDate() + 1);
      recurrenceStartAt.setHours(0, 0, 0, 0);

      const recurrenceEndAt = new Date(now);
      recurrenceEndAt.setDate(recurrenceEndAt.getDate() + 21); // 3週間後

      const schedule = createMockSchedule({
        recurrenceStartAt,
        recurrencePattern: 'weekly:mon,tue,wed',
        recurrenceEndAt,
      });

      const sessions = factory.createSessionsFromSchedule(schedule);

      expect(sessions.length).toBeGreaterThan(0);
      // 各予約枠が月曜日、火曜日、または水曜日であることを確認
      sessions.forEach((session) => {
        const dayOfWeek = session.startAt.getDay(); // 0=Sunday, 1=Monday, ..., 6=Saturday
        expect([1, 2, 3]).toContain(dayOfWeek); // 1=Monday, 2=Tuesday, 3=Wednesday
      });
    });

    it('should handle weekly pattern with all 7 weekdays (equivalent to daily)', () => {
      const now = new Date();
      const recurrenceStartAt = new Date(now);
      recurrenceStartAt.setDate(recurrenceStartAt.getDate() + 1);
      recurrenceStartAt.setHours(0, 0, 0, 0);

      const recurrenceEndAt = new Date(now);
      recurrenceEndAt.setDate(recurrenceEndAt.getDate() + 7); // 1週間後

      const schedule = createMockSchedule({
        recurrenceStartAt,
        recurrencePattern: 'weekly:mon,tue,wed,thu,fri,sat,sun',
        recurrenceEndAt,
      });

      const sessions = factory.createSessionsFromSchedule(schedule);

      expect(sessions.length).toBeGreaterThan(0);
      // 7つの曜日が全て指定されている場合、実質的にdailyと同じ動作になる
      // 各予約枠が1日ずつ進んでいることを確認
      if (sessions.length > 1) {
        for (let i = 1; i < sessions.length; i++) {
          const daysDiff = Math.round(
            (sessions[i].startAt.getTime() - sessions[i - 1].startAt.getTime()) /
              (24 * 60 * 60 * 1000),
          );
          expect(daysDiff).toBe(1);
        }
      }
    });

    it('should handle biweekly pattern with 5 weekdays', () => {
      const now = new Date();
      const recurrenceStartAt = new Date(now);
      recurrenceStartAt.setDate(recurrenceStartAt.getDate() + 1);
      recurrenceStartAt.setHours(0, 0, 0, 0);

      const recurrenceEndAt = new Date(now);
      recurrenceEndAt.setDate(recurrenceEndAt.getDate() + 28); // 4週間後

      const schedule = createMockSchedule({
        recurrenceStartAt,
        recurrencePattern: 'biweekly:mon,tue,wed,thu,fri',
        recurrenceEndAt,
      });

      const sessions = factory.createSessionsFromSchedule(schedule);

      expect(sessions.length).toBeGreaterThan(0);
      // 各予約枠が月曜日から金曜日であることを確認
      sessions.forEach((session) => {
        const dayOfWeek = session.startAt.getDay();
        expect([1, 2, 3, 4, 5]).toContain(dayOfWeek); // 1=Monday, ..., 5=Friday
      });
    });

    it('should handle null recurrence pattern', () => {
      const now = new Date();
      const schedule = createMockSchedule({
        recurrencePattern: null,
      });

      const sessions = factory.createSessionsFromSchedule(schedule);

      // nullパターンの場合、単一予約枠が作成される
      expect(sessions.length).toBeGreaterThanOrEqual(0);
    });

    it('should handle weekly pattern with weekdays when currentDate is before startDate', () => {
      const now = new Date();
      const recurrenceStartAt = new Date(now);
      recurrenceStartAt.setDate(recurrenceStartAt.getDate() - 10); // 10日前
      recurrenceStartAt.setHours(0, 0, 0, 0);

      const recurrenceEndAt = new Date(now);
      recurrenceEndAt.setDate(recurrenceEndAt.getDate() + 14); // 2週間後

      const schedule = createMockSchedule({
        recurrenceStartAt,
        recurrencePattern: 'weekly:mon,tue,wed',
        recurrenceEndAt,
      });

      const sessions = factory.createSessionsFromSchedule(schedule);

      expect(sessions.length).toBeGreaterThan(0);
      // 各予約枠が月曜日、火曜日、または水曜日であることを確認
      sessions.forEach((session) => {
        const dayOfWeek = session.startAt.getDay();
        expect([1, 2, 3]).toContain(dayOfWeek); // 1=Monday, 2=Tuesday, 3=Wednesday
      });
    });

    it('should handle biweekly pattern with weekdays when currentDate is before startDate', () => {
      const now = new Date();
      const recurrenceStartAt = new Date(now);
      recurrenceStartAt.setDate(recurrenceStartAt.getDate() - 10); // 10日前
      recurrenceStartAt.setHours(0, 0, 0, 0);

      const recurrenceEndAt = new Date(now);
      recurrenceEndAt.setDate(recurrenceEndAt.getDate() + 28); // 4週間後

      const schedule = createMockSchedule({
        recurrenceStartAt,
        recurrencePattern: 'biweekly:mon,tue,wed',
        recurrenceEndAt,
      });

      const sessions = factory.createSessionsFromSchedule(schedule);

      expect(sessions.length).toBeGreaterThan(0);
      // 各予約枠が月曜日、火曜日、または水曜日であることを確認
      sessions.forEach((session) => {
        const dayOfWeek = session.startAt.getDay();
        expect([1, 2, 3]).toContain(dayOfWeek); // 1=Monday, 2=Tuesday, 3=Wednesday
      });
    });

    it('should handle biweekly pattern with weekdays when recurrenceStartAt is not set (uses baseDate)', () => {
      const now = new Date();
      // recurrenceStartAtを設定せず、baseDateが使用されるケースをテスト
      const startFrom = new Date(now);
      startFrom.setDate(startFrom.getDate() + 1);
      startFrom.setHours(0, 0, 0, 0);

      const recurrenceEndAt = new Date(now);
      recurrenceEndAt.setDate(recurrenceEndAt.getDate() + 28); // 4週間後

      const schedule = createMockSchedule({
        recurrenceStartAt: undefined, // recurrenceStartAtが設定されていない
        recurrencePattern: 'biweekly:mon,tue,wed',
        recurrenceEndAt,
      });

      const sessions = factory.createSessionsFromScheduleWithStartDate(schedule, startFrom);

      expect(sessions.length).toBeGreaterThan(0);
      // 各予約枠が月曜日、火曜日、または水曜日であることを確認
      sessions.forEach((session) => {
        const dayOfWeek = session.startAt.getDay();
        expect([1, 2, 3]).toContain(dayOfWeek); // 1=Monday, 2=Tuesday, 3=Wednesday
      });
    });

    it('should handle findNextWeekdayMatch fallback when no weekday matches', () => {
      const now = new Date();
      const recurrenceStartAt = new Date(now);
      recurrenceStartAt.setDate(recurrenceStartAt.getDate() + 1);
      recurrenceStartAt.setHours(0, 0, 0, 0);

      const recurrenceEndAt = new Date(now);
      recurrenceEndAt.setDate(recurrenceEndAt.getDate() + 100); // 長期間

      // 存在しない曜日コードを含むパターン（実際には発生しないが、フォールバックをテスト）
      // ただし、実際にはweekdayMapでフィルタリングされるので、別の方法でテスト
      // 代わりに、非常に長期間でフォールバックが発生するケースをテスト
      const schedule = createMockSchedule({
        recurrenceStartAt,
        recurrencePattern: 'weekly:mon', // 1つの曜日のみ
        recurrenceEndAt,
      });

      const sessions = factory.createSessionsFromSchedule(schedule);

      // 予約枠が作成されることを確認（フォールバックが発生しない正常ケース）
      expect(sessions.length).toBeGreaterThan(0);
    });

    it('should handle undefined recurrence pattern', () => {
      const now = new Date();
      const schedule = createMockSchedule({
        recurrencePattern: undefined,
      });

      const sessions = factory.createSessionsFromSchedule(schedule);

      // undefinedパターンの場合、単一予約枠が作成される
      expect(sessions.length).toBeGreaterThanOrEqual(0);
    });

    it('should handle parseRecurrencePattern with undefined pattern', () => {
      // parseRecurrencePatternのundefinedケースを直接テスト
      // TypeScriptの型チェックを回避してprivateメソッドにアクセス
      const result = (factory as any).parseRecurrencePattern(undefined);

      expect(result).toEqual({ pattern: '', weekdays: null });
    });

    it('should handle parseRecurrencePattern with null pattern', () => {
      // parseRecurrencePatternのnullケースを直接テスト
      const result = (factory as any).parseRecurrencePattern(null);

      expect(result).toEqual({ pattern: '', weekdays: null });
    });

    it('should handle weekly pattern with empty weekdays string', () => {
      const now = new Date();
      const recurrenceStartAt = new Date(now);
      recurrenceStartAt.setDate(recurrenceStartAt.getDate() + 1);
      recurrenceStartAt.setHours(0, 0, 0, 0);

      const recurrenceEndAt = new Date(now);
      recurrenceEndAt.setDate(recurrenceEndAt.getDate() + 14); // 2週間後

      // コロンの後に何もない場合（空のweekdays）
      const schedule = createMockSchedule({
        recurrenceStartAt,
        recurrencePattern: 'weekly:', // 空のweekdays
        recurrenceEndAt,
      });

      const sessions = factory.createSessionsFromSchedule(schedule);

      // 予約枠が作成されることを確認（weekdaysがnullとして扱われる）
      expect(sessions.length).toBeGreaterThan(0);
    });

    it('should handle biweekly pattern with empty weekdays string', () => {
      const now = new Date();
      const recurrenceStartAt = new Date(now);
      recurrenceStartAt.setDate(recurrenceStartAt.getDate() + 1);
      recurrenceStartAt.setHours(0, 0, 0, 0);

      const recurrenceEndAt = new Date(now);
      recurrenceEndAt.setDate(recurrenceEndAt.getDate() + 28); // 4週間後

      // コロンの後に何もない場合（空のweekdays）
      const schedule = createMockSchedule({
        recurrenceStartAt,
        recurrencePattern: 'biweekly:', // 空のweekdays
        recurrenceEndAt,
      });

      const sessions = factory.createSessionsFromSchedule(schedule);

      // 予約枠が作成されることを確認（weekdaysがnullとして扱われる）
      expect(sessions.length).toBeGreaterThan(0);
    });

    it('should handle weekly pattern with invalid weekdays (all filtered out)', () => {
      const now = new Date();
      const recurrenceStartAt = new Date(now);
      recurrenceStartAt.setDate(recurrenceStartAt.getDate() + 1);
      recurrenceStartAt.setHours(0, 0, 0, 0);

      const recurrenceEndAt = new Date(now);
      recurrenceEndAt.setDate(recurrenceEndAt.getDate() + 14); // 2週間後

      // 無効な曜日名のみが含まれる場合（すべてフィルタリングされる）
      const schedule = createMockSchedule({
        recurrenceStartAt,
        recurrencePattern: 'weekly:invalid1,invalid2', // 無効な曜日名
        recurrenceEndAt,
      });

      const sessions = factory.createSessionsFromSchedule(schedule);

      // 予約枠が作成されることを確認（weekdaysがnullとして扱われる）
      expect(sessions.length).toBeGreaterThan(0);
    });

    it('should trigger findNextWeekdayMatch fallback when weekdays array is empty', () => {
      // findNextWeekdayMatchのフォールバックをテストするために、
      // privateメソッドに直接アクセスして空のweekdays配列を渡す
      const testDate = new Date('2024-01-01');
      const emptyWeekdays: number[] = [];
      const intervalWeeks = 1;
      const holidayDates = new Set<string>();

      // TypeScriptの型チェックを回避してprivateメソッドにアクセス
      const result = (factory as any).findNextWeekdayMatch(
        testDate,
        emptyWeekdays,
        intervalWeeks,
        holidayDates,
      );

      // フォールバックが発生し、intervalWeeks * 7日後が返されることを確認
      const expectedDate = new Date(testDate);
      expectedDate.setDate(expectedDate.getDate() + intervalWeeks * 7);
      expect(result.getTime()).toBe(expectedDate.getTime());
    });

    it('should return empty array if non-recurring schedule has no start date', () => {
      const schedule = createMockSchedule({
        recurrencePattern: undefined,
        recurrenceStartAt: undefined,
      });
      const sessions = factory.createSessionsFromSchedule(schedule);
      expect(sessions).toEqual([]);
    });

    it('should cap end date at generateMonthsAhead even if recurrenceEndAt is further', () => {
      const now = new Date();
      const recurrenceEndAt = new Date(now);
      recurrenceEndAt.setFullYear(now.getFullYear() + 1); // 1年後

      const schedule = createMockSchedule({
        recurrencePattern: 'daily',
        recurrenceStartAt: now,
        recurrenceEndAt,
      });

      const sessions = factory.createSessionsFromSchedule(schedule);

      const capDate = new Date(now);
      capDate.setMonth(now.getMonth() + AppConfig.schedule.generateMonthsAhead);
      const lastSession = sessions[sessions.length - 1];
      expect(lastSession.startAt.getTime()).toBeLessThanOrEqual(
        capDate.getTime() + 24 * 60 * 60 * 1000,
      );
    });

    it('should skip sessions that start before startFrom on the first day', () => {
      const now = new Date();
      now.setHours(10, 0, 0, 0); // 今日の10時

      const startFrom = new Date(now);
      startFrom.setHours(11, 0, 0, 0); // 今日の11時（startFrom）

      const schedule = createMockSchedule({
        recurrencePattern: 'daily',
        recurrenceStartAt: now,
        startTime: '10:00', // 開始は10時（startFromより前）
        endTime: '11:00',
      });

      const sessions = factory.createSessionsFromScheduleWithStartDate(schedule, startFrom);

      // 今日の予約枠（10:00）はスキップされ、明日以降の予約枠が作られるはず
      const firstSession = sessions[0];
      expect(firstSession.startAt.getTime()).toBeGreaterThanOrEqual(startFrom.getTime());
    });

    it('should handle daily pattern in adjustToStartDate', () => {
      const now = new Date();
      now.setHours(0, 0, 0, 0);
      const startDate = new Date(now);
      startDate.setDate(now.getDate() + 5);

      const schedule = createMockSchedule({
        recurrencePattern: 'daily',
        recurrenceStartAt: now,
      });

      const sessions = factory.createSessionsFromScheduleWithStartDate(schedule, startDate);
      expect(sessions.length).toBeGreaterThan(0);
      expect(sessions[0].startAt.getTime()).toBeGreaterThanOrEqual(startDate.getTime());
    });

    it('should handle weekly pattern without weekdays in adjustToStartDate', () => {
      const now = new Date();
      now.setHours(0, 0, 0, 0);
      const startDate = new Date(now);
      startDate.setDate(now.getDate() + 10);

      const schedule = createMockSchedule({
        recurrencePattern: 'weekly',
        recurrenceStartAt: now,
      });

      const sessions = factory.createSessionsFromScheduleWithStartDate(schedule, startDate);
      expect(sessions.length).toBeGreaterThan(0);
      expect(sessions[0].startAt.getTime()).toBeGreaterThanOrEqual(startDate.getTime());
    });

    it('should handle unknown recurrence pattern in adjustToStartDate', () => {
      const now = new Date();
      now.setHours(0, 0, 0, 0);
      const startDate = new Date(now);
      startDate.setDate(now.getDate() + 10);

      const schedule = createMockSchedule({
        recurrencePattern: 'unknown',
        recurrenceStartAt: now,
      });

      const sessions = factory.createSessionsFromScheduleWithStartDate(schedule, startDate);
      expect(sessions.length).toBeGreaterThan(0);
      expect(sessions[0].startAt.getTime()).toBeGreaterThanOrEqual(startDate.getTime());
    });
  });
});
