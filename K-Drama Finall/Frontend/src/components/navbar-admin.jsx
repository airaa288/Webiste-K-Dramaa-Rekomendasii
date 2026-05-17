'use client'

import { useAuthStore } from "@/utils/auth";
import { useAdminLogout } from "@/utils/useAdminLogout";
import { LogOut, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { useTheme } from "./theme-provider";

export default function NavbarAdmin() {
    const { user } = useAuthStore()
    const { handleLogout } = useAdminLogout()
    const { theme, setTheme } = useTheme()
    const toggleTheme = () => setTheme(theme === 'dark' ? 'light' : 'dark')
    const [currentTime, setCurrentTime] = useState("")
    const [mounted, setMounted] = useState(false)

    useEffect(() => {
        setMounted(true)
        const updateTime = () => {
            const now = new Date()
            setCurrentTime(now.toLocaleString('id-ID', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            }))
        }
        updateTime()
        const interval = setInterval(updateTime, 60000)
        return () => clearInterval(interval)
    }, [])

    return (
        <header className="h-16 px-6 flex items-center justify-between border-b border-pink-100 dark:border-white/5 bg-white/60 dark:bg-[#0a0a0f]/80 backdrop-blur-2xl sticky top-0 z-10">

            {/* Kiri — waktu */}
            <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                    <span className="text-xs text-gray-500 dark:text-gray-400 font-medium hidden sm:block">
                        {currentTime}
                    </span>
                </div>
            </div>

            {/* Kanan — Info admin + logout */}
            <div className="flex items-center gap-3">
                {/* Toggle dark/light */}
                {mounted && (
                    <button
                        onClick={toggleTheme}
                        className="w-9 h-9 rounded-full flex items-center justify-center bg-secondary/60 dark:bg-white/8 hover:bg-secondary dark:hover:bg-white/15 text-primary dark:text-pink-300 transition-all duration-200 active:scale-95"
                        aria-label="Toggle theme"
                    >
                        {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
                    </button>
                )}

                {user && (
                    <>
                        <div className="flex items-center gap-2.5 bg-pink-50/80 dark:bg-white/5 border border-pink-100 dark:border-white/10 px-3 py-1.5 rounded-full">
                            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-primary to-pink-400 flex items-center justify-center text-white font-black text-[10px] shrink-0">
                                {user?.name?.charAt(0)?.toUpperCase() || "A"}
                            </div>
                            <div className="hidden sm:block">
                                <p className="text-xs font-bold text-gray-700 dark:text-gray-200 leading-none">{user?.name}</p>
                                <p className="text-[9px] text-primary dark:text-pink-400 font-medium">Administrator</p>
                            </div>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="w-9 h-9 rounded-full bg-gray-100 dark:bg-white/10 hover:bg-red-50 dark:hover:bg-red-500/20 hover:text-red-500 dark:hover:text-red-400 flex items-center justify-center text-gray-500 dark:text-gray-300 transition-all duration-200 active:scale-95"
                            title="Logout"
                        >
                            <LogOut size={16} />
                        </button>
                    </>
                )}
            </div>
        </header>
    )
}
