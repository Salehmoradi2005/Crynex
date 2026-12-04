import { create } from "zustand";

export const useHydration = create<{ ready: boolean }>(() => ({ ready: false }));
