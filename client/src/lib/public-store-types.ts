/**
 * 一般公開用の型定義
 */

export interface PublicStore {
  id: string;
  code: string;
  name: string;
  email?: string | null;
  postalCode?: string | null;
  prefecture?: string | null;
  address?: string | null;
  phone?: string | null;
  hours?: any;
  logo?: string | null;
  imageUrl?: string | null;
  courseListImageUrl?: string | null;
  courseListDescription?: string | null;
  siteName?: string | null;
  description?: string | null;
  startTime?: string | null;
  endTime?: string | null;
  calendarSlotMinutes?: number | null;
  mainColor?: string | null;
  returnUrl?: string | null;
  contactUrl?: string | null;
  ga4MeasurementId?: string | null;
  gtmContainerId?: string | null;
  metaPixelId?: string | null;
  customScript?: string | null;
  conversionScript?: string | null;
}

export interface PublicCourse {
  id: string;
  name: string;
  description: string;
  capacity: number;
  duration: number;
  basePrice: number;
  requirements?: string;
  itemsToBring?: string;
  notes?: string;
  imageUrl?: string;
  videoUrl?: string;
  courseListImageUrl?: string;
  courseListDescription?: string;
}
