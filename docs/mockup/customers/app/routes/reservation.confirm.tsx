import { Link, useNavigate } from "@remix-run/react";
import { useState, useEffect } from "react";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "~/components/ui/card";
import { ChevronLeft } from "lucide-react";
import { useReservationStore } from "~/stores/reservationStore";

export default function ReservationConfirm() {
  const navigate = useNavigate();
  
  // Zustandストアから状態を取得
  const reservation = useReservationStore(state => state.reservation);
  const personalInfo = useReservationStore(state => state.personalInfo);
  
  useEffect(() => {
    // 予約データか個人情報のいずれかが欠けている場合は登録ページにリダイレクト
    if (!reservation.date || !reservation.time || !personalInfo.name || !personalInfo.email) {
      navigate('/reservation/register');
    }
  }, [reservation, personalInfo, navigate]);

  // 日付を "YYYY年MM月DD日" 形式でフォーマット
  const formatFullDate = (date: Date): string => {
    return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
  };

  // 曜日を取得
  const getDayOfWeek = (date: Date): string => {
    const daysJP = ["日", "月", "火", "水", "木", "金", "土"];
    return daysJP[date.getDay()];
  };

  const backButtonClass = "text-xs border border-muted-foreground/30 rounded-full py-1 px-2 inline-flex items-center hover:bg-muted/50 text-muted-foreground";

  // 予約を確定する
  const handleConfirmReservation = () => {
    // ここで予約確定処理を行う(実際のアプリではAPIを呼び出すなど)
    
    // 完了画面へ遷移
    navigate('/reservation/complete');
  };

  // 戻るボタンで入力画面に戻る
  const handleBack = () => {
    // 入力画面に戻る
    navigate('/reservation/personal-info');
  };

  // 目的の表示ラベルを取得
  const getPurposeLabel = (value: string): string => {
    const purposeMap: Record<string, string> = {
      "health": "健康管理",
      "fitness": "体力作り",
      "stress": "ストレス解消",
      "skill": "技術取得",
      "competition": "試合出場",
      "other": "その他"
    };
    return purposeMap[value] || value;
  };

  return (
    <div className="container max-w-lg mx-auto py-4 px-2 sm:py-6 sm:px-0">
      {/* 戻るボタン（上部） */}
      <div className="mb-4 flex justify-start">
        <button 
          onClick={handleBack} 
          className={backButtonClass}
        >
          <ChevronLeft className="h-3 w-3 mr-0.5" />
          情報入力に戻る
        </button>
      </div>
      
      <div className="space-y-5">
        <div className="pb-2">
          <h2 className="text-xl font-semibold tracking-tight text-center">予約確認</h2>
        </div>
        
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">予約内容の確認</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {reservation.date && personalInfo.name ? (
              <div className="space-y-6">
                <div className="bg-primary/10 p-3 rounded-lg">
                  <h3 className="font-medium text-sm mb-2">予約情報</h3>
                  <p className="text-sm">
                    <span className="text-muted-foreground">日時: </span>
                    <span className="text-destructive font-medium">{formatFullDate(reservation.date)} ({getDayOfWeek(reservation.date)}) {reservation.time}</span>
                  </p>
                  <p className="text-sm mt-1">
                    <span className="text-muted-foreground">内容: </span>
                    [男女共通]初回体験レッスン（40分）
                  </p>
                </div>
                
                <div className="space-y-4">
                  <h3 className="font-medium text-sm">お客様情報</h3>
                  
                  <div className="grid grid-cols-3 gap-y-2 text-sm">
                    <div className="text-muted-foreground">お名前</div>
                    <div className="col-span-2">{personalInfo.name}</div>
                    
                    <div className="text-muted-foreground">フリガナ</div>
                    <div className="col-span-2">{personalInfo.nameKana}</div>
                    
                    <div className="text-muted-foreground">性別</div>
                    <div className="col-span-2">{personalInfo.gender === 'male' ? '男性' : '女性'}</div>
                    
                    <div className="text-muted-foreground">メールアドレス</div>
                    <div className="col-span-2">{personalInfo.email}</div>
                    
                    <div className="text-muted-foreground">電話番号</div>
                    <div className="col-span-2">{personalInfo.phone}</div>
                    
                    {personalInfo.purpose && (
                      <>
                        <div className="text-muted-foreground">ご利用目的</div>
                        <div className="col-span-2">{getPurposeLabel(personalInfo.purpose)}</div>
                      </>
                    )}
                    
                    {personalInfo.inquiry && (
                      <>
                        <div className="text-muted-foreground">お問い合わせ内容</div>
                        <div className="col-span-2 whitespace-pre-wrap">{personalInfo.inquiry}</div>
                      </>
                    )}
                  </div>
                </div>
                
                <div className="text-sm text-muted-foreground space-y-1 pt-2">
                  <p>上記の内容で予約を確定します。</p>
                  <p>ご予約内容に変更がある場合は「戻る」ボタンをクリックしてください。</p>
                </div>
              </div>
            ) : (
              <p className="text-center text-muted-foreground">読み込み中...</p>
            )}
          </CardContent>
          <CardFooter className="flex justify-center">
            <Button 
              size="sm"
              onClick={handleConfirmReservation}
              disabled={!reservation.date || !personalInfo.name}
              className="w-full"
            >
              予約を確定する
            </Button>
          </CardFooter>
        </Card>
      </div>
      
      {/* 戻るボタン（下部） */}
      <div className="mt-4 flex justify-start">
        <button 
          onClick={handleBack} 
          className={backButtonClass}
        >
          <ChevronLeft className="h-3 w-3 mr-0.5" />
          情報入力に戻る
        </button>
      </div>
    </div>
  );
} 