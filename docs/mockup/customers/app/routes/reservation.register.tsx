import { Link, useNavigate } from "@remix-run/react";
import { useState, useEffect, useMemo } from "react";
import React from "react";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "~/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "~/components/ui/table";
import { cn } from "~/lib/utils";
import { ChevronLeft, ChevronRight, Calendar, X } from "lucide-react";
import { useReservationStore } from "~/stores/reservationStore";

export default function ReservationRegister() {
  const navigate = useNavigate();
  
  // Zustandストアから状態と更新関数を取得
  const setReservation = useReservationStore(state => state.setReservation);
  const clearReservation = useReservationStore(state => state.clearReservation);
  const resetStore = useReservationStore(state => state.resetStore);
  
  // 今日の日付を設定
  const today = useMemo(() => {
    const date = new Date();
    // 仮の日付を2025年4月15日に設定 (デモ用)
    date.setFullYear(2025);
    date.setMonth(3); // 0-indexed (4月)
    date.setDate(15); // 例として15日に設定
    // 時間を0:00:00に設定して日付の比較を容易にする
    date.setHours(0, 0, 0, 0);
    return date;
  }, []);
  
  // モーダルの表示状態
  const [showCalendarModal, setShowCalendarModal] = useState(false);
  
  // 週の開始日を今日の日付に設定
  const [weekStart, setWeekStart] = useState(() => {
    const startDate = new Date(today);
    return startDate;
  });

  // 月間カレンダー用の年月
  const [currentYearMonth, setCurrentYearMonth] = useState(() => {
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });

  // State for selected time slot
  const [selectedSlot, setSelectedSlot] = useState<{ date: Date; time: string } | null>(null);
  
  // エラーメッセージ用のstate
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Time slots
  const timeSlots = ["11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "19:00", "21:00"];

  // Generate dates for the current week
  const weekDates = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(weekStart);
    date.setDate(weekStart.getDate() + i);
    return date;
  });

  // 月間カレンダーの日付を生成
  const monthDates = useMemo(() => {
    const year = currentYearMonth.getFullYear();
    const month = currentYearMonth.getMonth();
    
    // 月の最初の日
    const firstDay = new Date(year, month, 1);
    // 月の最後の日
    const lastDay = new Date(year, month + 1, 0);
    
    // 最初の週の日曜日まで遡る
    const startDate = new Date(firstDay);
    startDate.setDate(firstDay.getDate() - firstDay.getDay());
    
    // 最後の週の土曜日まで進める
    const endDate = new Date(lastDay);
    endDate.setDate(lastDay.getDate() + (6 - lastDay.getDay()));
    
    // 日付の配列を生成
    const dates = [];
    const currentDate = new Date(startDate);
    
    while (currentDate <= endDate) {
      dates.push(new Date(currentDate));
      currentDate.setDate(currentDate.getDate() + 1);
    }
    
    // 週ごとに分割する
    const weeks = [];
    for (let i = 0; i < dates.length; i += 7) {
      weeks.push(dates.slice(i, i + 7));
    }
    
    return weeks;
  }, [currentYearMonth]);

  // Format date as MM/DD
  const formatDate = (date: Date): string => {
    return `${date.getMonth() + 1}/${date.getDate()}`;
  };

  // Format date as YYYY年MM月DD日 for display
  const formatFullDate = (date: Date): string => {
    return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
  };

  // Format date as YYYY年MM月 for month display
  const formatYearMonth = (date: Date): string => {
    return `${date.getFullYear()}年${date.getMonth() + 1}月`;
  };

  // 週の表示用に年月を取得（複数月にまたがる場合は両方表示）
  const getWeekMonthDisplay = (dates: Date[]): string => {
    if (!dates || dates.length === 0) return "";
    
    // 最初の日付と最後の日付を取得
    const firstDate = dates[0];
    const lastDate = dates[dates.length - 1];
    
    const firstYear = firstDate.getFullYear();
    const lastYear = lastDate.getFullYear();
    const firstMonth = firstDate.getMonth() + 1;
    const lastMonth = lastDate.getMonth() + 1;
    
    // 年が異なる場合は両方表示
    if (firstYear !== lastYear) {
      return `${firstYear}年${firstMonth}月/${lastYear}年${lastMonth}月`;
    }
    
    // 同じ年の異なる月の場合
    if (firstMonth !== lastMonth) {
      return `${firstYear}年${firstMonth}月/${lastMonth}月`;
    }
    
    // 同じ年・同じ月の場合
    return `${firstYear}年${firstMonth}月`;
  };

  // Get day of week in Japanese
  const getDayOfWeek = (date: Date): string => {
    const daysJP = ["日", "月", "火", "水", "木", "金", "土"];
    return daysJP[date.getDay()];
  };

  // Class for day of week
  const getDayClass = (date: Date): string => {
    const day = date.getDay();
    if (day === 0) return "text-destructive"; // Sunday
    if (day === 6) return "text-blue-500"; // Saturday
    return ""; // Weekday
  };

  // 過去の日付かどうかをチェック
  const isPastDate = (date: Date): boolean => {
    return date < today;
  };

  // 月カレンダーの日付のクラスを取得
  const getMonthDateClass = (date: Date): string => {
    const isCurrentMonth = date.getMonth() === currentYearMonth.getMonth();
    const isToday = date.getTime() === today.getTime();
    const isPast = isPastDate(date);
    
    return cn(
      "text-center p-0 relative",
      getDayClass(date),
      !isCurrentMonth && "text-muted-foreground/50",
      isToday && "font-bold bg-primary/10",
      isPast && "text-muted-foreground/30"
    );
  };

  // Handle week navigation
  const goToPreviousWeek = () => {
    const prevWeek = new Date(weekStart);
    prevWeek.setDate(weekStart.getDate() - 7);
    setWeekStart(prevWeek);
  };

  const goToNextWeek = () => {
    const nextWeek = new Date(weekStart);
    nextWeek.setDate(weekStart.getDate() + 7);
    setWeekStart(nextWeek);
  };

  // 月間カレンダーのナビゲーション
  const goToPreviousMonth = () => {
    const prevMonth = new Date(currentYearMonth);
    prevMonth.setMonth(prevMonth.getMonth() - 1);
    setCurrentYearMonth(prevMonth);
  };

  const goToNextMonth = () => {
    const nextMonth = new Date(currentYearMonth);
    nextMonth.setMonth(nextMonth.getMonth() + 1);
    setCurrentYearMonth(nextMonth);
  };

  // 月間カレンダーから週の開始日を設定
  const setWeekFromDate = (date: Date) => {
    if (isPastDate(date)) return;
    setWeekStart(new Date(date));
    setShowCalendarModal(false); // カレンダー選択後はモーダルを閉じる
  };

  // Handle time slot selection
  const handleSelectTimeSlot = (date: Date, time: string) => {
    if (isPastDate(date)) return;
    setSelectedSlot({ date: new Date(date), time });
  };

  // Check if a slot is selected
  const isSelected = (date: Date, time: string) => {
    if (!selectedSlot) return false;
    return selectedSlot.date.getDate() === date.getDate() && 
           selectedSlot.date.getMonth() === date.getMonth() && 
           selectedSlot.time === time;
  };

  // 週カレンダーが表示されている月と月間カレンダーの月を同期する
  useEffect(() => {
    setCurrentYearMonth(new Date(weekStart.getFullYear(), weekStart.getMonth(), 1));
  }, [weekStart]);

  // 確認画面へ遷移する関数
  const handleConfirmation = () => {
    if (!selectedSlot) {
      setErrorMessage("※ご希望のお日にちを選択してください");
      return;
    }
    
    // 選択した予約情報をZustandストアに保存
    setReservation({
      date: new Date(selectedSlot.date),
      time: selectedSlot.time
    });
    
    // 個人情報登録画面へ遷移
    navigate('/reservation/personal-info');
  };

  // ページロード時に保存されたデータがあれば復元
  useEffect(() => {
    // トップページから直接アクセスした場合は、予約データをクリア
    const path = window.location.pathname;
    
    // 予約登録画面に直接アクセスしたら選択状態を初期化
    if (path === '/reservation/register') {
      // 前回の選択をクリア
      setSelectedSlot(null);
      setErrorMessage(null);
      // ストアのデータもクリア
      resetStore();
      return;
    }

    // ここでは特にZustandからのデータ復元は行わない
    // 予約の選択状態のみをUIで管理し、確定時にストアに保存する
  }, []);

  const backButtonClass = "text-xs border border-muted-foreground/30 rounded-full py-1 px-2 inline-flex items-center hover:bg-muted/50 text-muted-foreground";

  return (
    <div className="container max-w-lg mx-auto py-4 px-2 sm:py-6 sm:px-0">
      {/* 一覧に戻るボタン（上部） */}
      <div className="mb-4 flex justify-start">
        <Link to="/" className={backButtonClass}>
          <ChevronLeft className="h-3 w-3 mr-0.5" />
          一覧に戻る
        </Link>
      </div>
      
      <div className="space-y-5">
        <div className="pb-2">
          <h2 className="text-xl font-semibold tracking-tight text-center">[男女共通]初回体験レッスン（40分）</h2>
        </div>
        
        {/* 説明テキスト */}
        <div className="text-sm text-muted-foreground space-y-2">
          <p>ご予約頂いた日時にジムまでお越し頂きトレーナーよりヒアリングさせていただきます。
その上でお客様に適した体験メニューをご指導させていただきます。
無料体験で、無理な勧誘等ございませんのでご安心ください。
 
【持ち物：動きやすい服装・タオル・飲み物を持参ください】
ご都合のよい時間帯をクリックし、予約を確定してください。</p>
        </div>

        {/* カレンダーを表示ボタン */}
        <div className="flex justify-center">
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setShowCalendarModal(true)}
            className="flex items-center gap-1"
          >
            カレンダーを表示 <Calendar className="h-4 w-4 ml-1" />
          </Button>
        </div>
        
        {/* 週間カレンダー */}
        <div className="space-y-2 mt-4">
          {/* Week navigation */}
          <div className="flex justify-between items-center">
            <Button 
              variant="outline" 
              size="sm"
              onClick={goToPreviousWeek}
            >
              前の週へ
            </Button>
            <div className="text-sm font-semibold">
              {getWeekMonthDisplay(weekDates)}
            </div>
            <Button 
              variant="outline" 
              size="sm"
              onClick={goToNextWeek}
            >
              次の週へ
            </Button>
          </div>
          
          {/* Calendar grid */}
          <div className="rounded-md border overflow-hidden shadow-sm">
            <Table className="border-collapse text-xs [&_tr]:border-b [&_tr:last-child]:border-0 w-full table-fixed">
              <TableHeader className="bg-muted/60">
                <TableRow className="border-b-2 border-border">
                  <TableHead className="w-14 font-bold text-center p-2 border-r">時間</TableHead>
                  {weekDates.map((date, i) => (
                    <TableHead 
                      key={i} 
                      className={cn("text-center p-1 font-bold border-r last:border-r-0", getDayClass(date))}
                    >
                      <div className="text-xs">{formatDate(date)}</div>
                      <div className="text-xs">({getDayOfWeek(date)})</div>
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {timeSlots.map((time, timeIndex) => {
                  // 時間帯によって背景色を変える（11時〜16時と夜間で区別）
                  const isEveningTime = time === "19:00" || time === "21:00";
                  const timeRowClass = isEveningTime ? "bg-muted/5" : "";
                  const isFirstRow = time === "11:00";
                  
                  return (
                    <TableRow 
                      key={timeIndex} 
                      className={cn(
                        timeRowClass,
                        isFirstRow && "border-t-2 border-border"
                      )}
                    >
                      <TableCell className="font-bold text-center p-0 w-14 border-r bg-muted/20">
                        <div className="py-2 text-xs">{time}</div>
                      </TableCell>
                      
                      {weekDates.map((date, dayIndex) => {
                        const isActive = isSelected(date, time);
                        const isPast = isPastDate(date);
                        
                        return (
                          <TableCell 
                            key={dayIndex}
                            className={cn(
                              "text-center p-0 h-10 align-middle border-r last:border-r-0",
                              !isPast && "hover:bg-muted cursor-pointer",
                              isPast && "bg-muted/20 text-muted-foreground/50",
                              isActive && "bg-primary/30 text-primary font-bold"
                            )}
                            onClick={() => !isPast && handleSelectTimeSlot(date, time)}
                          >
                            <div className="flex h-full items-center justify-center">
                              {isPast ? 
                                <span className="text-muted-foreground/50">-</span> : 
                                isActive ? 
                                  <span className="text-primary-foreground font-bold">○</span> : 
                                  <span className="text-sm">○</span>
                              }
                            </div>
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </div>
        
        {selectedSlot && (
          <div className="mt-4 p-3 bg-primary/10 rounded-lg text-sm">
            <p className="font-medium">
              選択した予約日時: {formatFullDate(selectedSlot.date)} ({getDayOfWeek(selectedSlot.date)}) {selectedSlot.time}
            </p>
          </div>
        )}
        
        {errorMessage && (
          <div className="mt-4 p-3 rounded-lg text-sm text-destructive font-medium">
            {errorMessage}
          </div>
        )}
        
        <div className="flex justify-end pt-2 pb-4">
          <Button 
            size="sm"
            onClick={handleConfirmation}
            className="w-full"
          >
            確認画面へ
          </Button>
        </div>
      </div>
      
      {/* 一覧に戻るボタン（下部） */}
      <div className="mt-4 flex justify-start">
        <Link to="/" className={backButtonClass}>
          <ChevronLeft className="h-3 w-3 mr-0.5" />
          一覧に戻る
        </Link>
      </div>

      {/* 月間カレンダーモーダル */}
      {showCalendarModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg p-4 max-w-lg w-[95%] max-h-[90vh] overflow-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium">カレンダー</h3>
              <button onClick={() => setShowCalendarModal(false)} className="text-gray-500 hover:text-gray-700">
                <X className="h-5 w-5" />
              </button>
            </div>
            
            {/* 月カレンダーのナビゲーション */}
            <div className="flex justify-between items-center mb-2">
              <Button 
                variant="outline" 
                size="sm"
                onClick={goToPreviousMonth}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <div className="text-sm font-semibold">
                {formatYearMonth(currentYearMonth)}
              </div>
              <Button 
                variant="outline" 
                size="sm"
                onClick={goToNextMonth}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
            
            {/* 月間カレンダー */}
            <div className="rounded-md border overflow-hidden shadow-sm">
              <Table className="border-collapse text-sm [&_tr]:border-b [&_tr:last-child]:border-0 w-full table-fixed">
                <TableHeader className="bg-muted/60">
                  <TableRow className="border-b border-border">
                    {["日", "月", "火", "水", "木", "金", "土"].map((day, i) => (
                      <TableHead 
                        key={i} 
                        className={cn(
                          "text-center p-2 font-bold",
                          i === 0 ? "text-destructive" : i === 6 ? "text-blue-500" : ""
                        )}
                      >
                        {day}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {monthDates.map((week, weekIndex) => (
                    <TableRow key={weekIndex}>
                      {week.map((date, dayIndex) => {
                        const isPast = isPastDate(date);
                        
                        return (
                          <TableCell 
                            key={dayIndex}
                            className={cn(
                              getMonthDateClass(date),
                              "h-12 w-12"
                            )}
                            onClick={() => !isPast && setWeekFromDate(date)}
                          >
                            <div className={cn(
                              "flex items-center justify-center h-full w-full text-base",
                              !isPast && "hover:bg-muted cursor-pointer"
                            )}>
                              {date.getDate()}
                            </div>
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            
            <div className="mt-4 flex justify-end">
              <Button 
                onClick={() => setShowCalendarModal(false)}
                variant="outline"
                size="sm"
              >
                閉じる
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 