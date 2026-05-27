import { create } from "zustand";

export type UserRole = "ORGANIZER" | "VOLUNTEER" | "SPONSOR" | "PARTICIPANT" | "ADMIN";

export interface AppState {
  user: {
    id: string;
    email: string;
    name: string;
    role: UserRole;
    xp?: number;
    level?: number;
    budgetCap?: number;
  } | null;
  events: any[];
  notifications: any[];
  activeLogs: string[];
  isLoading: boolean;
  
  // Setters & Actions
  setUser: (user: AppState["user"]) => void;
  setEvents: (events: any[]) => void;
  addNotification: (notification: any) => void;
  addLog: (message: string) => void;
  clearLogs: () => void;
  setIsLoading: (loading: boolean) => void;
  logout: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  user: null,
  events: [],
  notifications: [],
  activeLogs: [],
  isLoading: false,

  setUser: (user) => set({ user }),
  setEvents: (events) => set({ events }),
  addNotification: (notification) =>
    set((state) => ({
      notifications: [notification, ...state.notifications].slice(0, 50),
    })),
  addLog: (message) =>
    set((state) => ({
      activeLogs: [`[${new Date().toLocaleTimeString()}] ${message}`, ...state.activeLogs].slice(0, 100),
    })),
  clearLogs: () => set({ activeLogs: [] }),
  setIsLoading: (loading) => set({ isLoading: loading }),
  logout: () => set({ user: null, events: [], notifications: [], activeLogs: [] }),
}));
