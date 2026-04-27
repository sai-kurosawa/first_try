import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// 予約情報の型定義
export type ReservationData = {
  date: Date | null;
  time: string | null;
};

// 個人情報の型定義
export type PersonalInfo = {
  name: string;
  nameKana: string;
  gender: 'male' | 'female';
  email: string;
  phone: string;
  purpose: string;
  inquiry: string;
};

// ストアの型定義
type ReservationState = {
  // 予約情報
  reservation: ReservationData;
  setReservation: (data: ReservationData) => void;
  clearReservation: () => void;
  
  // 個人情報
  personalInfo: PersonalInfo;
  setPersonalInfo: (data: PersonalInfo) => void;
  updatePersonalInfo: (field: keyof PersonalInfo, value: string) => void;
  clearPersonalInfo: () => void;
  
  // ストア全体のリセット
  resetStore: () => void;
};

// 初期状態
const initialState = {
  reservation: {
    date: null,
    time: null
  },
  personalInfo: {
    name: '',
    nameKana: '',
    gender: 'male' as const,
    email: '',
    phone: '',
    purpose: '',
    inquiry: ''
  }
};

// Zustandストアの作成
export const useReservationStore = create<ReservationState>()(
  persist(
    (set) => ({
      // 予約情報
      reservation: initialState.reservation,
      setReservation: (data) => set({ reservation: data }),
      clearReservation: () => set({ reservation: initialState.reservation }),
      
      // 個人情報
      personalInfo: initialState.personalInfo,
      setPersonalInfo: (data) => set({ personalInfo: data }),
      updatePersonalInfo: (field, value) => set((state) => ({
        personalInfo: {
          ...state.personalInfo,
          [field]: value
        }
      })),
      clearPersonalInfo: () => set({ personalInfo: initialState.personalInfo }),
      
      // ストア全体のリセット
      resetStore: () => set(initialState)
    }),
    {
      name: 'reservation-storage', // ローカルストレージのキー名
    }
  )
); 