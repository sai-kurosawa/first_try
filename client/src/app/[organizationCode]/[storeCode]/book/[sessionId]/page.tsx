'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useUtmParams } from '@/hooks/useUtmParams';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  generalControllerCreateReservation,
  generalValidateEmailControllerValidateEmail,
} from '@/api/generated/general/general';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Select } from '@/components/ui/select';

import { ChevronLeft } from 'lucide-react';
import { PublicStoreHeader } from '@/components/stores/PublicStoreHeader';
import { PublicStoreFooter } from '@/components/stores/PublicStoreFooter';
import { StoreTracking } from '@/components/stores/StoreTracking';
import { usePublicStore } from '@/hooks/usePublicStore';
import { useBookingSession } from '@/hooks/useBookingSession';
import {
  createBookingSchema,
  BookingFormValues,
  BookingFieldSettings,
  convertFormDataToSelectedOptions,
} from '@/lib/booking-form-schema';
import { REFERRAL_SOURCE_OPTIONS, PURPOSE_OPTIONS, GENDER_OPTIONS } from '@/lib/booking-constants';
import {
  DynamicFormField,
  SessionInfoCard,
  BookingConfirmDialog,
  BookingSuccessDialog,
} from '@/components/booking';
import { RichTextContent } from '@/components/common/RichTextContent';

export default function BookingPage({
  params,
}: {
  params: { organizationCode: string; storeCode: string; sessionId: string };
}) {
  const router = useRouter();
  const utmParams = useUtmParams();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [successOpen, setSuccessOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<BookingFormValues | null>(null);
  const [bannedEmailError, setBannedEmailError] = useState<string | null>(null);

  const { store } = usePublicStore(params.organizationCode, params.storeCode);
  const { session, course } = useBookingSession(
    params.organizationCode,
    params.storeCode,
    params.sessionId,
  );

  // コースのフォーム表示設定
  const fieldSettings: BookingFieldSettings = useMemo(() => {
    if (!course) return {};
    return {
      showName: course.showName,
      showNameKana: course.showNameKana,
      showGender: course.showGender,
      showBirthDate: course.showBirthDate,
      showAge: course.showAge,
      showPhone: course.showPhone,
      showNotes: course.showNotes,
      showReferralSource: course.showReferralSource,
      showPurpose: course.showPurpose,
      showParticipantCount: course.showParticipantCount,
    };
  }, [course]);

  // 空き人数を計算（最大5人まで）
  const availableSpots = useMemo(() => {
    if (!session) return undefined;
    const available = session.capacity - (session.currentParticipantCount || 0);
    return Math.min(5, Math.max(0, available)); // 最大5人、最小0人
  }, [session]);

  // 空き人数が0以下の場合は予約不可
  const canReserve = availableSpots !== undefined && availableSpots > 0;

  const bookingSchema = useMemo(() => {
    return createBookingSchema(
      session?.capacity ?? 10,
      course?.reservationFormFields,
      availableSpots,
      fieldSettings,
    );
  }, [session?.capacity, course?.reservationFormFields, availableSpots, fieldSettings]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    control,
    setValue,
  } = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      participantCount: 1,
      optIn: true, // メールマガジン受信はデフォルトでチェック
    },
  });

  // courseが取得されたら、チェックボックスの初期値を設定
  useEffect(() => {
    if (course?.reservationFormFields) {
      course.reservationFormFields.forEach((field, index) => {
        if (field.type === 'checkbox' && field.options && field.options.trim() !== '') {
          const fieldKey = `customField_${index}`;
          const currentValue = watch(fieldKey);
          if (currentValue === undefined || currentValue === null) {
            setValue(fieldKey, [], { shouldValidate: false });
          }
        }
      });
    }
  }, [course, setValue, watch]);

  // 参加人数を非表示にしている場合は1で固定
  useEffect(() => {
    if (course && course.showParticipantCount === false) {
      setValue('participantCount', 1, { shouldValidate: false });
    }
  }, [course, setValue]);

  // ページタイトルを設定
  useEffect(() => {
    const storeTitle = store?.siteName || store?.name;
    if (storeTitle && session?.courseName) {
      document.title = `予約申し込み - ${session.courseName} - ${storeTitle}`;
    } else if (storeTitle) {
      document.title = `予約申し込み - ${storeTitle}`;
    }
  }, [store?.siteName, store?.name, session?.courseName]);

  const validateBannedEmail = useCallback(
    async (email: string) => {
      if (!email) {
        setBannedEmailError(null);
        return false;
      }
      try {
        const result = await generalValidateEmailControllerValidateEmail(params.organizationCode, {
          email,
        });
        if (result.isBanned) {
          setBannedEmailError('このメールアドレスでは予約できません。');
          return true;
        }
        setBannedEmailError(null);
        return false;
      } catch {
        setBannedEmailError(null);
        return false;
      }
    },
    [params.organizationCode],
  );

  const handleEmailBlur = useCallback(async () => {
    const email = String(watch('customerEmail') || '');
    if (email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      await validateBannedEmail(email);
    }
  }, [watch, validateBannedEmail]);

  const onSubmit = async (data: BookingFormValues) => {
    const isBanned = await validateBannedEmail(String(data.customerEmail));
    if (isBanned) return;
    setFormData(data);
    setConfirmOpen(true);
  };

  const handleConfirmBooking = async () => {
    if (!formData) return;

    setIsSubmitting(true);
    try {
      const trackingParams = {
        utmSource: utmParams.utm_source,
        utmMedium: utmParams.utm_medium,
        utmCampaign: utmParams.utm_campaign,
        utmContent: utmParams.utm_content,
        utmTerm: utmParams.utm_term,
        fingerprintId: utmParams.fingerprintId,
        visitSessionId: utmParams.visitSessionId,
      };

      const selectedOptions = convertFormDataToSelectedOptions(
        formData,
        course?.reservationFormFields,
      );

      // 生年月日をISO date文字列に変換
      const fd = formData as Record<string, unknown>;
      let customerBirthDate: string | undefined;
      if (fd.customerBirthYear && fd.customerBirthMonth && fd.customerBirthDay) {
        const y = String(fd.customerBirthYear).padStart(4, '0');
        const m = String(fd.customerBirthMonth).padStart(2, '0');
        const d = String(fd.customerBirthDay).padStart(2, '0');
        customerBirthDate = `${y}-${m}-${d}`;
      }

      const response = (await generalControllerCreateReservation(
        params.organizationCode,
        params.storeCode,
        {
          sessionId: params.sessionId,
          participantCount: formData.participantCount ? Number(formData.participantCount) : 1,
          customerName: formData.customerName ? String(formData.customerName) : undefined,
          customerEmail: String(formData.customerEmail),
          customerPhone: formData.customerPhone ? String(formData.customerPhone) : undefined,
          customerNameKana: fd.customerNameKana ? String(fd.customerNameKana) : undefined,
          customerGender: fd.customerGender ? String(fd.customerGender) : undefined,
          customerBirthDate,
          customerAge: fd.customerAge != null ? Number(fd.customerAge) : undefined,
          referralSource: fd.referralSource ? String(fd.referralSource) : undefined,
          referralSourceOther: fd.referralSourceOther ? String(fd.referralSourceOther) : undefined,
          purpose: fd.purpose ? String(fd.purpose) : undefined,
          purposeOther: fd.purposeOther ? String(fd.purposeOther) : undefined,
          notes: formData.notes ? String(formData.notes) : undefined,
          isOptIn: formData.optIn ?? false,
          selectedOptions: Object.keys(selectedOptions).length > 0 ? selectedOptions : undefined,
          ...trackingParams,
        } as unknown as Parameters<typeof generalControllerCreateReservation>[2],
      )) as unknown as { reservationId?: string; confirmationCode?: string };

      setConfirmOpen(false);

      if (response?.reservationId && response?.confirmationCode) {
        router.push(
          `/${params.organizationCode}/${params.storeCode}/book/${params.sessionId}/complete?reservationId=${response.reservationId}&confirmationCode=${response.confirmationCode}`,
        );
      } else {
        setSuccessOpen(true);
      }
    } catch (error: unknown) {
      const err = error as {
        response?: { data?: string | { message?: string; error?: string } };
        message?: string;
      };
      let errorMessage = '予約に失敗しました。もう一度お試しください。';

      if (err?.response?.data) {
        if (typeof err.response.data === 'string') {
          errorMessage = err.response.data;
        } else if (err.response.data.message) {
          errorMessage = err.response.data.message;
        } else if (err.response.data.error) {
          errorMessage = err.response.data.error;
        }
      } else if (err?.message) {
        errorMessage = err.message;
      }

      alert(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSuccessClose = () => {
    setSuccessOpen(false);
    router.push(`/${params.organizationCode}/${params.storeCode}/schedule`);
  };

  const handleBackToCalendar = () => {
    // 予約したコースを選択状態でカレンダー画面に遷移
    const courseId = session?.courseId;
    const url = courseId
      ? `/${params.organizationCode}/${params.storeCode}?courseId=${courseId}`
      : `/${params.organizationCode}/${params.storeCode}`;
    router.push(url);
  };

  const buttonStyle = {
    backgroundColor: store?.mainColor || '#000000',
  };

  const showName = fieldSettings.showName ?? true;
  const showNameKana = fieldSettings.showNameKana ?? false;
  const showGender = fieldSettings.showGender ?? false;
  const showBirthDate = fieldSettings.showBirthDate ?? false;
  const showAge = fieldSettings.showAge ?? false;
  const showPhone = fieldSettings.showPhone ?? true;
  const showNotes = fieldSettings.showNotes ?? true;
  const showReferralSource = fieldSettings.showReferralSource ?? false;
  const showPurpose = fieldSettings.showPurpose ?? false;
  const showParticipantCount = fieldSettings.showParticipantCount ?? true;

  // 生年月日のオプション
  const currentYear = new Date().getFullYear();
  const yearOptions = Array.from({ length: 100 }, (_, i) => currentYear - i);
  const monthOptions = Array.from({ length: 12 }, (_, i) => i + 1);
  const dayOptions = Array.from({ length: 31 }, (_, i) => i + 1);

  const watchedReferralSource = watch('referralSource' as any);
  const watchedPurpose = watch('purpose' as any);

  return (
    <div className="min-h-screen bg-white">
      <StoreTracking store={store} />
      <PublicStoreHeader store={store} />

      <div className="container mx-auto py-8 px-4 max-w-[50rem]">
        <div className="max-w-lg mx-auto">
          {/* 戻るボタン */}
          <div className="mb-4">
            <Button
              onClick={handleBackToCalendar}
              variant="ghost"
              size="sm"
              className="text-gray-600 hover:text-gray-900 hover:bg-gray-100"
            >
              <ChevronLeft className="h-5 w-5 mr-1" />
              戻る
            </Button>
          </div>
          <Card className="shadow-none border-0 ring-0">
            <CardHeader>
              <CardTitle className="text-2xl text-center">予約申し込み</CardTitle>
            </CardHeader>
            <CardContent>
              {course?.bookingPageDescription && (
                <div className="text-sm text-gray-600">
                  <RichTextContent content={course.bookingPageDescription} />
                </div>
              )}
              {session && <SessionInfoCard session={session} className="mb-6" />}

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                {/* ①お名前 */}
                {showName && (
                  <div className="space-y-2">
                    <Label htmlFor="customerName">
                      お名前 <RequiredBadge />
                    </Label>
                    <Input
                      id="customerName"
                      placeholder="山田 太郎"
                      {...register('customerName')}
                      className={errors.customerName ? 'border-red-500' : ''}
                    />
                    {errors.customerName && (
                      <p className="text-red-500 text-sm">※{errors.customerName.message}</p>
                    )}
                  </div>
                )}

                {/* ②お名前カナ */}
                {showNameKana && (
                  <div className="space-y-2">
                    <Label htmlFor="customerNameKana">
                      お名前（カナ） <RequiredBadge />
                    </Label>
                    <Input
                      id="customerNameKana"
                      placeholder="ヤマダ タロウ"
                      {...register('customerNameKana' as any)}
                      className={(errors as any).customerNameKana ? 'border-red-500' : ''}
                    />
                    {(errors as any).customerNameKana && (
                      <p className="text-red-500 text-sm">
                        ※{(errors as any).customerNameKana.message}
                      </p>
                    )}
                  </div>
                )}

                {/* ③性別 */}
                {showGender && (
                  <div className="space-y-2">
                    <Label>
                      性別 <RequiredBadge />
                    </Label>
                    <Controller
                      name={'customerGender' as any}
                      control={control}
                      render={({ field }) => (
                        <div className="flex gap-4">
                          {GENDER_OPTIONS.map((option) => (
                            <label
                              key={option}
                              htmlFor={`gender-${option}`}
                              className="flex items-center space-x-2 cursor-pointer"
                            >
                              <input
                                type="radio"
                                id={`gender-${option}`}
                                name="customerGender"
                                value={option}
                                checked={field.value === option}
                                onChange={() => field.onChange(option)}
                                className="h-4 w-4"
                              />
                              <span className="text-sm font-normal">{option}</span>
                            </label>
                          ))}
                        </div>
                      )}
                    />
                    {(errors as any).customerGender && (
                      <p className="text-red-500 text-sm">
                        ※{(errors as any).customerGender.message}
                      </p>
                    )}
                  </div>
                )}

                {/* ④生年月日 */}
                {showBirthDate && (
                  <div className="space-y-2">
                    <Label>
                      生年月日 <RequiredBadge />
                    </Label>
                    <div className="flex gap-2 items-center">
                      <Controller
                        name={'customerBirthYear' as any}
                        control={control}
                        render={({ field }) => (
                          <Select
                            className={`w-[120px] ${(errors as any).customerBirthYear ? 'border-red-500' : ''}`}
                            value={field.value ? String(field.value) : ''}
                            onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                              field.onChange(e.target.value ? Number(e.target.value) : undefined)
                            }
                          >
                            <option value="">年</option>
                            {yearOptions.map((year) => (
                              <option key={year} value={String(year)}>
                                {year}
                              </option>
                            ))}
                          </Select>
                        )}
                      />
                      <span>年</span>
                      <Controller
                        name={'customerBirthMonth' as any}
                        control={control}
                        render={({ field }) => (
                          <Select
                            className={`w-[90px] ${(errors as any).customerBirthMonth ? 'border-red-500' : ''}`}
                            value={field.value ? String(field.value) : ''}
                            onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                              field.onChange(e.target.value ? Number(e.target.value) : undefined)
                            }
                          >
                            <option value="">月</option>
                            {monthOptions.map((month) => (
                              <option key={month} value={String(month)}>
                                {month}
                              </option>
                            ))}
                          </Select>
                        )}
                      />
                      <span>月</span>
                      <Controller
                        name={'customerBirthDay' as any}
                        control={control}
                        render={({ field }) => (
                          <Select
                            className={`w-[90px] ${(errors as any).customerBirthDay ? 'border-red-500' : ''}`}
                            value={field.value ? String(field.value) : ''}
                            onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                              field.onChange(e.target.value ? Number(e.target.value) : undefined)
                            }
                          >
                            <option value="">日</option>
                            {dayOptions.map((day) => (
                              <option key={day} value={String(day)}>
                                {day}
                              </option>
                            ))}
                          </Select>
                        )}
                      />
                      <span>日</span>
                    </div>
                    {((errors as any).customerBirthYear ||
                      (errors as any).customerBirthMonth ||
                      (errors as any).customerBirthDay) && (
                      <p className="text-red-500 text-sm">※生年月日を選択してください</p>
                    )}
                  </div>
                )}

                {/* ⑤年齢 */}
                {showAge && (
                  <div className="space-y-2">
                    <Label htmlFor="customerAge">
                      年齢 <RequiredBadge />
                    </Label>
                    <Input
                      id="customerAge"
                      type="number"
                      min={0}
                      max={120}
                      placeholder="例: 30"
                      {...register('customerAge' as any)}
                      className={`w-[120px] ${(errors as any).customerAge ? 'border-red-500' : ''}`}
                    />
                    {(errors as any).customerAge && (
                      <p className="text-red-500 text-sm">※{(errors as any).customerAge.message}</p>
                    )}
                  </div>
                )}

                {/* ⑥電話番号 */}
                {showPhone && (
                  <div className="space-y-2">
                    <Label htmlFor="customerPhone">
                      電話番号 <RequiredBadge />
                    </Label>
                    <Input
                      id="customerPhone"
                      placeholder="090-1234-5678"
                      {...register('customerPhone')}
                      className={errors.customerPhone ? 'border-red-500' : ''}
                    />
                    {errors.customerPhone && (
                      <p className="text-red-500 text-sm">※{errors.customerPhone.message}</p>
                    )}
                  </div>
                )}

                {/* ⑥メールアドレス */}
                <div className="space-y-2">
                  <Label htmlFor="customerEmail">
                    メールアドレス <RequiredBadge />
                  </Label>
                  <Input
                    id="customerEmail"
                    type="email"
                    placeholder="example@email.com"
                    {...register('customerEmail', {
                      onBlur: handleEmailBlur,
                    })}
                    className={errors.customerEmail || bannedEmailError ? 'border-red-500' : ''}
                    onChange={(e) => {
                      register('customerEmail').onChange(e);
                      if (bannedEmailError) setBannedEmailError(null);
                    }}
                  />
                  {errors.customerEmail && (
                    <p className="text-red-500 text-sm">※{errors.customerEmail.message}</p>
                  )}
                  {!errors.customerEmail && bannedEmailError && (
                    <p className="text-red-500 text-sm">※{bannedEmailError}</p>
                  )}
                </div>

                {/* ⑥-2 メールアドレス（確認用） */}
                <div className="space-y-2">
                  <Label htmlFor="customerEmailConfirm">
                    メールアドレス（確認用） <RequiredBadge />
                  </Label>
                  <Input
                    id="customerEmailConfirm"
                    type="email"
                    placeholder="example@email.com"
                    {...register('customerEmailConfirm')}
                    className={(errors as any).customerEmailConfirm ? 'border-red-500' : ''}
                  />
                  {(errors as any).customerEmailConfirm && (
                    <p className="text-red-500 text-sm">
                      ※{(errors as any).customerEmailConfirm.message}
                    </p>
                  )}
                </div>

                {/* 参加人数 */}
                {showParticipantCount && (
                  <div className="space-y-2">
                    <Label htmlFor="participantCount">参加人数</Label>
                    <Input
                      id="participantCount"
                      type="number"
                      min={1}
                      max={availableSpots !== undefined ? Math.max(1, availableSpots) : 5}
                      step={1}
                      placeholder="1"
                      disabled={!canReserve}
                      {...register('participantCount', { valueAsNumber: true })}
                      className={errors.participantCount ? 'border-red-500' : ''}
                      onKeyDown={(e) => {
                        if (
                          !/[0-9]/.test(e.key) &&
                          ![
                            'Backspace',
                            'Delete',
                            'Tab',
                            'ArrowLeft',
                            'ArrowRight',
                            'ArrowUp',
                            'ArrowDown',
                          ].includes(e.key)
                        ) {
                          e.preventDefault();
                        }
                      }}
                      onWheel={(e) => (e.target as HTMLInputElement).blur()}
                    />
                    {session && availableSpots !== undefined && (
                      <p className="text-sm text-gray-500">
                        定員: {session.capacity}名 / 空き: {availableSpots}名
                        {availableSpots > 0 ? `（1名〜${availableSpots}名まで）` : '（満席）'}
                      </p>
                    )}
                    {availableSpots === 0 && (
                      <p className="text-red-500 text-sm">※現在満席のため予約できません</p>
                    )}
                    {errors.participantCount && (
                      <p className="text-red-500 text-sm">※{errors.participantCount.message}</p>
                    )}
                  </div>
                )}

                {/* ⑦何を見てお申込されましたか？ */}
                {showReferralSource && (
                  <div className="space-y-2">
                    <Label>
                      何を見てお申込されましたか？ <RequiredBadge />
                    </Label>
                    <Controller
                      name={'referralSource' as any}
                      control={control}
                      render={({ field }) => (
                        <Select
                          className={(errors as any).referralSource ? 'border-red-500' : ''}
                          value={(field.value as string) || ''}
                          onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                            field.onChange(e.target.value)
                          }
                        >
                          <option value="">選択してください</option>
                          {REFERRAL_SOURCE_OPTIONS.map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </Select>
                      )}
                    />
                    {(errors as any).referralSource && (
                      <p className="text-red-500 text-sm">
                        ※{(errors as any).referralSource.message}
                      </p>
                    )}
                    {watchedReferralSource === 'その他' && (
                      <div className="mt-2 space-y-1">
                        <Label>
                          その他 <RequiredBadge />
                        </Label>
                        <Input
                          placeholder="具体的にご記入ください"
                          {...register('referralSourceOther' as any, {
                            validate: (value: unknown) => {
                              if (watchedReferralSource === 'その他') {
                                return (
                                  (typeof value === 'string' && value.trim().length > 0) ||
                                  'その他の内容を入力してください'
                                );
                              }
                              return true;
                            },
                          })}
                          className={(errors as any).referralSourceOther ? 'border-red-500' : ''}
                        />
                        {(errors as any).referralSourceOther && (
                          <p className="text-red-500 text-sm mt-1">
                            ※{(errors as any).referralSourceOther.message}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* ⑨目的・期待する効果は？ */}
                {showPurpose && (
                  <div className="space-y-2">
                    <Label>
                      目的・期待する効果は？ <RequiredBadge />
                    </Label>
                    <Controller
                      name={'purpose' as any}
                      control={control}
                      render={({ field }) => (
                        <Select
                          className={(errors as any).purpose ? 'border-red-500' : ''}
                          value={(field.value as string) || ''}
                          onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                            field.onChange(e.target.value)
                          }
                        >
                          <option value="">選択してください</option>
                          {PURPOSE_OPTIONS.map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </Select>
                      )}
                    />
                    {(errors as any).purpose && (
                      <p className="text-red-500 text-sm">※{(errors as any).purpose.message}</p>
                    )}
                    {watchedPurpose === 'その他' && (
                      <div className="mt-2 space-y-1">
                        <Label>
                          その他 <RequiredBadge />
                        </Label>
                        <Input
                          placeholder="具体的にご記入ください"
                          {...register('purposeOther' as any, {
                            validate: (value: unknown) => {
                              if (watchedPurpose === 'その他') {
                                return (
                                  (typeof value === 'string' && value.trim().length > 0) ||
                                  'その他の内容を入力してください'
                                );
                              }
                              return true;
                            },
                          })}
                          className={(errors as any).purposeOther ? 'border-red-500' : ''}
                        />
                        {(errors as any).purposeOther && (
                          <p className="text-red-500 text-sm mt-1">
                            ※{(errors as any).purposeOther.message}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* 動的フォームフィールド（予約時追加入力項目） */}
                {course?.reservationFormFields?.map((field, index) => (
                  <DynamicFormField
                    key={index}
                    field={field}
                    index={index}
                    register={register}
                    watch={watch}
                    setValue={setValue}
                    errors={errors}
                  />
                ))}

                {/* 備考 */}
                {showNotes && (
                  <div className="space-y-2">
                    <Label htmlFor="notes">備考欄</Label>
                    <Textarea
                      id="notes"
                      placeholder="ご質問やご要望があればご記入ください"
                      {...register('notes')}
                      className="min-h-[120px]"
                    />
                  </div>
                )}

                {/* オプトイン */}
                <div className="space-y-2">
                  <Controller
                    name="optIn"
                    control={control}
                    render={({ field }) => (
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="optIn"
                          checked={Boolean(field.value)}
                          onCheckedChange={(checked) => field.onChange(checked === true)}
                        />
                        <Label htmlFor="optIn" className="text-sm font-normal cursor-pointer">
                          メールマガジンやお得な情報を受け取る
                        </Label>
                      </div>
                    )}
                  />
                </div>

                {/* ボタン */}
                <div className="pt-4 flex gap-4">
                  <Button
                    type="button"
                    variant="ghost"
                    className="w-full hover:bg-gray-50"
                    onClick={() => router.back()}
                  >
                    戻る
                  </Button>
                  <Button
                    type="submit"
                    className="w-full text-white hover:opacity-90"
                    style={buttonStyle}
                    disabled={!canReserve || !!bannedEmailError}
                  >
                    入力内容を確認する
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>

      <PublicStoreFooter
        store={store}
        organizationCode={params.organizationCode}
        storeCode={params.storeCode}
      />

      {/* 確認ダイアログ */}
      <BookingConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        formData={formData}
        session={session}
        reservationFormFields={course?.reservationFormFields}
        fieldSettings={fieldSettings}
        isSubmitting={isSubmitting}
        onConfirm={handleConfirmBooking}
        mainColor={store?.mainColor}
      />

      {/* 完了ダイアログ */}
      <BookingSuccessDialog
        open={successOpen}
        onOpenChange={setSuccessOpen}
        onClose={handleSuccessClose}
        mainColor={store?.mainColor}
      />
    </div>
  );
}

/**
 * 必須バッジコンポーネント
 */
function RequiredBadge() {
  return (
    <Badge
      variant="destructive"
      className="ml-1 text-[10px] px-1 py-0 h-4 shadow-none bg-transparent text-red-500 hover:bg-transparent font-normal border-0"
    >
      必須
    </Badge>
  );
}
