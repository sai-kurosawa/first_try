import { Link, useNavigate } from "@remix-run/react";
import { useState, useEffect } from "react";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "~/components/ui/card";
import { CheckCircle, Home } from "lucide-react";
import { useReservationStore } from "~/stores/reservationStore";

export default function ReservationComplete() {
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

  return (
    <div className="container max-w-lg mx-auto py-4 px-2 sm:py-6 sm:px-0">
      <div className="space-y-5">
        <div className="pb-2">
          <h2 className="text-xl font-semibold tracking-tight text-center">予約完了</h2>
        </div>
        
        <Card>
          <CardHeader className="flex flex-col items-center space-y-2">
            <CheckCircle className="h-16 w-16 text-green-500" />
            <CardTitle className="text-lg">予約が完了しました</CardTitle>
            <p className="text-sm text-muted-foreground text-center">
              {personalInfo.name} 様、ご予約ありがとうございます
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            {reservation.date && personalInfo.name ? (
              <div className="space-y-5">
                <div className="bg-muted/20 p-4 rounded-lg">
                  <h3 className="font-medium text-sm mb-2">予約内容</h3>
                  <div className="grid grid-cols-3 gap-y-2 text-sm">
                    <div className="text-muted-foreground">お名前</div>
                    <div className="col-span-2">{personalInfo.name}　 様</div>
                    
                    <div className="text-muted-foreground">予約日時</div>
                    <div className="col-span-2 text-destructive font-medium">
                      {formatFullDate(reservation.date)} ({getDayOfWeek(reservation.date)}) {reservation.time}
                    </div>
                    
                    <div className="text-muted-foreground">内容</div>
                    <div className="col-span-2">[男女共通]初回体験レッスン（40分）</div>
                  </div>
                </div>
                
                <div className="text-sm text-muted-foreground space-y-2">
                  <p>ご予約いただきありがとうございます。当日はお気をつけてお越しください。</p>
                  <p>【持ち物】動きやすい服装・タオル・飲み物</p>
                  <p>ご不明な点がございましたら、お気軽にお問い合わせください。</p>
                  <p>※ご予約のキャンセルはお電話でお願いいたします。</p>
                </div>
                
                <div className="text-sm border-t border-border pt-4 mt-4">
                  <p className="text-center text-muted-foreground">
                    予約内容の確認メールを{personalInfo.name} 　様 ({personalInfo.email}) 宛に送信しました。
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-center text-muted-foreground">読み込み中...</p>
            )}
          </CardContent>
          <CardFooter className="flex justify-center pt-2">
            <Button 
              asChild
              size="sm"
              className="gap-1"
            >
              <Link to="/">
                <Home className="h-4 w-4" />
                トップページに戻る
              </Link>
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
} 