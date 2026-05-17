import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useAuthStore = create(
    persist(
        (set) => ({
            //set awal
            user: null,
            isLoggedIn: false,

            login: (userData) => set({
                user: userData,
                isLoggedIn: true
            }),

            logout: () => set({
                user: null,
                isLoggedIn: false
            }),
            updateUser: (updatedData) => set((state) => ({
                user: { ...state.user, ...updatedData }
            }))
        }),
        {
            name: "kdrama-user-auth"
        }
    )
)