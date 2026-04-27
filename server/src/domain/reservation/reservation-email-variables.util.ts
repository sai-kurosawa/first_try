import { Reservation } from './reservation.entity';
import { Course } from '../course/course.entity';
import { Organization } from '../organization/organization.entity';
import { Store } from '../store/store.entity';
import { Session } from '../session/session.entity';
import { ja } from 'date-fns/locale';
import { formatInTimeZone } from 'date-fns-tz';

export interface ReservationEmailVariablesParams {
  reservation: Reservation;
  course: Course;
  store: Store;
  organization: Organization | null;
  session: Session;
}

/**
 * selectedOptionsを読みやすい文字列形式に変換します
 */
function formatSelectedOptions(selectedOptions?: Record<string, unknown>): string {
  if (!selectedOptions || Object.keys(selectedOptions).length === 0) {
    return '';
  }

  const optionsText = Object.entries(selectedOptions)
    .map(([key, value]) => {
      if (value === null || value === undefined) {
        return `${key}: -`;
      }
      if (typeof value === 'object') {
        return `${key}: ${JSON.stringify(value, null, 2)}`;
      }
      return `${key}: ${String(value)}`;
    })
    .join('\n');

  return `【追加入力情報】\n${optionsText}\n`;
}

/**
 * メールテンプレート用の変数を生成します
 */
export function buildReservationEmailVariables(
  params: ReservationEmailVariablesParams,
): Record<string, string> {
  const { reservation, course, store, organization, session } = params;

  const siteUrl = process.env.CLIENT_URL || '';
  // 確認用URLは予約確認ページを指す
  const confirmationUrl = organization
    ? `${siteUrl}/${organization.code}/${store.code}/reservations/${reservation.id}?confirmationCode=${reservation.confirmationCode}`
    : '';

  return {
    // 顧客情報
    customerName: reservation.name || '',
    customerNameKana: reservation.nameKana || '',
    customerEmail: reservation.email,
    customerPhone: reservation.phone || '',
    customerGender: reservation.gender || '',
    customerBirthDate: reservation.birthDate
      ? formatInTimeZone(reservation.birthDate, 'Asia/Tokyo', 'yyyy年MM月dd日', { locale: ja })
      : '',
    customerAge: reservation.age !== undefined ? `${reservation.age}歳` : '',
    referralSource: reservation.referralSource || '',
    referralSourceOther: reservation.referralSourceOther || '',
    purpose: reservation.purpose || '',
    purposeOther: reservation.purposeOther || '',
    // 予約情報
    reservationId: reservation.id,
    participantCount: reservation.participantCount.toString(),
    confirmationCode: reservation.confirmationCode,
    confirmationUrl,
    reservationNotes: reservation.notes || '',
    isOptIn: reservation.isOptIn ? '受け取る' : '受け取らない',
    selectedOptions: formatSelectedOptions(reservation.selectedOptions),
    // 日時情報
    reservationDate: formatInTimeZone(session.startAt, 'Asia/Tokyo', 'yyyy年MM月dd日(E)', {
      locale: ja,
    }),
    startTime: formatInTimeZone(session.startAt, 'Asia/Tokyo', 'HH:mm'),
    endTime: formatInTimeZone(session.endAt, 'Asia/Tokyo', 'HH:mm'),
    // コース情報
    courseName: course.name,
    requirements: course.requirements || '',
    itemsToBring: course.itemsToBring || '',
    courseNotes: course.notes || '',
    // 店舗情報
    storeName: store.name,
    storeAddress: store.address || '',
    storePhone: store.phone || '',
    // 組織情報
    orgName: organization?.name || '',
  };
}
