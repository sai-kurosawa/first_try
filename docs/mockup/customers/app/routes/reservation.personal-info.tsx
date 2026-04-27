import { Link, useNavigate } from "@remix-run/react";
import { useState, useEffect } from "react";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "~/components/ui/card";
import { ChevronLeft } from "lucide-react";
import { Label } from "~/components/ui/label";
import { RadioGroup, RadioGroupItem } from "~/components/ui/radio-group";
import { Textarea } from "~/components/ui/textarea";
import { z } from "zod";
import { useReservationStore, type PersonalInfo } from "~/stores/reservationStore";

// フォームデータのスキーマ定義
const formSchema = z.object({
  name: z.string().min(1, "お名前を入力してください"),
  nameKana: z.string().min(1, "フリガナを入力してください")
    .regex(/^[ァ-ヶー\s]+$/, "フリガナは全角カタカナで入力してください"),
  gender: z.enum(["male", "female"]),
  email: z.string().min(1, "メールアドレスを入力してください")
    .email("正しいメールアドレスを入力してください"),
  phone: z.string().min(1, "電話番号を入力してください")
    .regex(/^(0[0-9]{1,4}-[0-9]{1,4}-[0-9]{4}|0[0-9]{9,10})$/, "正しい電話番号形式で入力してください（例：090-1234-5678、0311112222）"),
  purpose: z.string().optional(),
  inquiry: z.string().optional()
});

export default function ReservationPersonalInfo() {
  const navigate = useNavigate();
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  
  // Zustandストアから状態と更新関数を取得
  const reservation = useReservationStore(state => state.reservation);
  const personalInfo = useReservationStore(state => state.personalInfo);
  const updatePersonalInfo = useReservationStore(state => state.updatePersonalInfo);
  
  // ご利用目的の選択肢
  const purposeOptions = [
    { value: "health", label: "健康管理" },
    { value: "fitness", label: "体力作り" },
    { value: "stress", label: "ストレス解消" },
    { value: "skill", label: "技術取得" },
    { value: "competition", label: "試合出場" },
    { value: "other", label: "その他" }
  ];

  // 入力変更ハンドラー
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    updatePersonalInfo(name as keyof PersonalInfo, value);
    
    // エラーをクリア
    if (fieldErrors[name]) {
      setFieldErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  // ラジオボタン変更ハンドラー
  const handleRadioChange = (name: string, value: string) => {
    updatePersonalInfo(name as keyof PersonalInfo, value);
    
    // エラーをクリア
    if (fieldErrors[name]) {
      setFieldErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  useEffect(() => {
    // 予約データがない場合は登録ページにリダイレクト
    if (!reservation.date) {
      navigate('/reservation/register');
    }
  }, [reservation, navigate]);

  // 確認画面へ進む
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      // バリデーション実行
      formSchema.parse(personalInfo);
      
      // 確認画面へ遷移
      navigate('/reservation/confirm');
    } catch (error) {
      if (error instanceof z.ZodError) {
        // エラーメッセージを整形
        const errors: Record<string, string> = {};
        error.errors.forEach((err: z.ZodIssue) => {
          if (err.path[0]) {
            errors[err.path[0]] = err.message;
          }
        });
        setFieldErrors(errors);
        setFormError("入力内容に誤りがあります");
      }
    }
  };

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

  return (
    <div className="container max-w-lg mx-auto py-4 px-2 sm:py-6 sm:px-0">
      {/* 戻るボタン（上部） */}
      <div className="mb-4 flex justify-start">
        <Link to="/reservation/register" className={backButtonClass}>
          <ChevronLeft className="h-3 w-3 mr-0.5" />
          予約登録に戻る
        </Link>
      </div>
      
      <div className="space-y-5">
        <div className="pb-2">
          <h2 className="text-xl font-semibold tracking-tight text-center">お客様情報入力</h2>
        </div>
        
        {reservation.date && (
          <div className="p-3 bg-primary/10 rounded-lg text-sm">
            <p className="font-medium">
              選択した予約日時: {formatFullDate(reservation.date)} ({getDayOfWeek(reservation.date)}) {reservation.time}
            </p>
          </div>
        )}
        
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">お客様情報入力</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm text-muted-foreground mb-1 block">
                  お名前 <span className="text-destructive">*</span>
                </label>
                <input 
                  type="text" 
                  name="name"
                  value={personalInfo.name}
                  onChange={handleInputChange}
                  className={`w-full border ${fieldErrors.name ? 'border-destructive' : 'border-muted-foreground/30'} rounded px-3 py-2`}
                  placeholder="例：山田 太郎"
                  required
                />
                {fieldErrors.name && (
                  <p className="text-destructive text-xs mt-1">{fieldErrors.name}</p>
                )}
              </div>
              
              <div>
                <label className="text-sm text-muted-foreground mb-1 block">
                  フリガナ <span className="text-destructive">*</span>
                </label>
                <input 
                  type="text" 
                  name="nameKana"
                  value={personalInfo.nameKana}
                  onChange={handleInputChange}
                  className={`w-full border ${fieldErrors.nameKana ? 'border-destructive' : 'border-muted-foreground/30'} rounded px-3 py-2`}
                  placeholder="例：ヤマダ タロウ"
                  required
                />
                {fieldErrors.nameKana && (
                  <p className="text-destructive text-xs mt-1">{fieldErrors.nameKana}</p>
                )}
              </div>
              
              <div>
                <label className="text-sm text-muted-foreground mb-1 block">
                  性別 <span className="text-destructive">*</span>
                </label>
                <RadioGroup 
                  defaultValue="male" 
                  value={personalInfo.gender}
                  onValueChange={(value) => handleRadioChange("gender", value)}
                  className="flex space-x-4"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="male" id="male" />
                    <Label htmlFor="male">男性</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="female" id="female" />
                    <Label htmlFor="female">女性</Label>
                  </div>
                </RadioGroup>
              </div>
              
              <div>
                <label className="text-sm text-muted-foreground mb-1 block">
                  メールアドレス <span className="text-destructive">*</span>
                </label>
                <input 
                  type="email" 
                  name="email"
                  value={personalInfo.email}
                  onChange={handleInputChange}
                  className={`w-full border ${fieldErrors.email ? 'border-destructive' : 'border-muted-foreground/30'} rounded px-3 py-2`}
                  placeholder="例：example@email.com"
                  required
                />
                {fieldErrors.email && (
                  <p className="text-destructive text-xs mt-1">{fieldErrors.email}</p>
                )}
              </div>
              
              <div>
                <label className="text-sm text-muted-foreground mb-1 block">
                  電話番号 <span className="text-destructive">*</span>
                </label>
                <input 
                  type="tel" 
                  name="phone"
                  value={personalInfo.phone}
                  onChange={handleInputChange}
                  className={`w-full border ${fieldErrors.phone ? 'border-destructive' : 'border-muted-foreground/30'} rounded px-3 py-2`}
                  placeholder="例：090-1234-5678"
                  required
                />
                {fieldErrors.phone && (
                  <p className="text-destructive text-xs mt-1">{fieldErrors.phone}</p>
                )}
              </div>
              
              <div>
                <label className="text-sm text-muted-foreground mb-1 block">
                  ご利用目的
                </label>
                <div className="border border-muted-foreground/30 rounded p-3">
                  <RadioGroup 
                    value={personalInfo.purpose}
                    onValueChange={(value) => handleRadioChange("purpose", value)}
                    className="space-y-2"
                  >
                    {purposeOptions.map((option) => (
                      <div key={option.value} className="flex items-center space-x-2">
                        <RadioGroupItem value={option.value} id={option.value} />
                        <Label htmlFor={option.value}>{option.label}</Label>
                      </div>
                    ))}
                  </RadioGroup>
                </div>
              </div>
              
              <div>
                <label className="text-sm text-muted-foreground mb-1 block">
                  お問い合わせ内容
                </label>
                <Textarea 
                  name="inquiry"
                  value={personalInfo.inquiry}
                  onChange={handleInputChange}
                  className="w-full border border-muted-foreground/30 rounded px-3 py-2 min-h-[100px]"
                  placeholder="ご質問やご要望がありましたらご記入ください"
                />
              </div>
              
              {formError && (
                <div className="text-destructive text-sm font-medium">
                  {formError}
                </div>
              )}
            </form>
          </CardContent>
          <CardFooter className="flex justify-center">
            <Button 
              size="sm"
              onClick={handleSubmit}
              className="w-full"
            >
              確認画面へ
            </Button>
          </CardFooter>
        </Card>
      </div>
      
      {/* 戻るボタン（下部） */}
      <div className="mt-4 flex justify-start">
        <Link to="/reservation/register" className={backButtonClass}>
          <ChevronLeft className="h-3 w-3 mr-0.5" />
          予約登録に戻る
        </Link>
      </div>
    </div>
  );
} 