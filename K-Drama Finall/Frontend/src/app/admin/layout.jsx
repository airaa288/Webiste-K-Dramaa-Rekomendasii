'use client'
import Background from "@/components/background";
import NavbarAdmin from "@/components/navbar-admin";
import Sidebar from "@/components/sidebar";
import { useAuthStore } from "@/utils/auth";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function AdminLayout({ children }) {
    const pathname = usePathname()
    const isLoginPage = pathname === "/admin"
    const { isLoggedIn, user } = useAuthStore()
    const router = useRouter()
    const [mounted, setMounted] = useState(false)

    useEffect(() => { setMounted(true) }, [])

    // Auth guard di level layout — redirect sebelum shell render
    useEffect(() => {
        if (!mounted) return
        if (!isLoginPage && (!isLoggedIn || user?.role !== 'admin')) {
            router.push("/admin")
        }
    }, [mounted, isLoginPage, isLoggedIn, user?.role, router])

    if (isLoginPage) {
        return (
            <div className="min-h-screen">
                <Background />
                {children}
            </div>
        )
    }

    // Jangan render shell sebelum mounted dan auth terverifikasi
    if (!mounted || !isLoggedIn || user?.role !== 'admin') {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary" />
            </div>
        )
    }

    return (
        <div className="min-h-screen flex">
            <Background />
            <Sidebar />
            <div className="flex-1 md:ml-64 flex flex-col min-h-screen relative z-10">
                <NavbarAdmin />
                <div>
                    {children}
                </div>
            </div>
        </div>
    );
}