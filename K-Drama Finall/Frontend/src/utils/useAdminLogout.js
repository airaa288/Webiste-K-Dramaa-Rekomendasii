'use client'

import { useAuthStore } from "./auth";
import { server } from "./api";
import { useRouter } from "next/navigation";

export function useAdminLogout() {
    const { logout } = useAuthStore()
    const router = useRouter()

    const handleLogout = async () => {
        await server(`/api/auth/logout`, { method: "POST" }).catch(() => {})
        logout()
        router.push("/admin")
    }

    return { handleLogout }
}
