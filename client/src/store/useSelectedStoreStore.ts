import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

interface SelectedStoreState {
  selectedStoreId: string | null;
  setSelectedStoreId: (storeId: string | null) => void;
}

export const useSelectedStoreStore = create<SelectedStoreState>()(
  persist(
    (set) => ({
      selectedStoreId: null,
      setSelectedStoreId: (storeId) => set({ selectedStoreId: storeId }),
    }),
    {
      name: 'selected-store-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        selectedStoreId: state.selectedStoreId,
      }),
    },
  ),
);
