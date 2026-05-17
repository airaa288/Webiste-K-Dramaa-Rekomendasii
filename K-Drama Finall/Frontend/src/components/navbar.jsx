'use client'

import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { Sparkles, LogOut, UserCircle2, Sun, Moon, Menu, X } from "lucide-react";
import { useAuthStore } from "@/utils/auth";
import { server } from "@/utils/api";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { useEffect, useState } from "react";
import { useTheme } from "./theme-provider";

const navLinks = [
    { href: "/", label: "Home", match: (p) => p === "/" },
    { href: "/myrecommendations", label: "Rekomendasi", match: (p) => p.startsWith("/myrecommendations"), authOnly: true },
    { href: "/feedback", label: "Feedback", match: (p) => p.startsWith("/feedback") },
]

export default function Navbar() {
    const router = useRouter()
    const pathname = usePathname()
    const { isLoggedIn, user, logout } = useAuthStore()
    const { theme, setTheme } = useTheme()
    const toggleTheme = () => setTheme(theme === 'dark' ? 'light' : 'dark')
    const [avatar, setAvatar] = useState(null)
    const [mounted, setMounted] = useState(false)
    const [mobileOpen, setMobileOpen] = useState(false)

    useEffect(() => {
        setMounted(true)
        const saved = localStorage.getItem("user-avatar")
        if (saved) setAvatar(saved)
    }, [])

    useEffect(() => {
        if (!mounted) return
        const saved = localStorage.getItem("user-avatar")
        if (saved) setAvatar(saved)
        else if (user?.avatar) setAvatar(user.avatar)
        else setAvatar(null)
    }, [user, mounted])

    // Tutup mobile menu saat navigasi
    useEffect(() => { setMobileOpen(false) }, [pathname])

    const handleLogout = async () => {
        await server(`/api/auth/logout`, { method: "POST" }).catch(() => {})
        localStorage.removeItem("user-avatar")
        logout()
        router.push("/login")
    }

    const isLoginPage = pathname.startsWith("/login")

    const AvatarDisplay = ({ size = "sm" }) => {
        const cls = size === "sm" ? "w-7 h-7 rounded-lg text-xs" : "w-8 h-8 rounded-xl text-sm"
        return (
            <div className={`${cls} overflow-hidden shrink-0 shadow-sm`}>
                {avatar ? (
                    <img src={avatar} alt="avatar" className="w-full h-full object-cover" />
                ) : (
                    <div className="w-full h-full bg-gradient-to-br from-primary to-pink-400 flex items-center justify-center text-white font-black">
                        {user?.name?.charAt(0)?.toUpperCase() || "?"}
                    </div>
                )}
            </div>
        )
    }

    return (
        <header className="sticky top-0 z-50 px-4 py-3">
            <nav className="max-w-6xl mx-auto flex items-center justify-between gap-4 px-6 py-2.5 rounded-full bg-white/70 dark:bg-white/5 backdrop-blur-2xl border border-pink-100/80 dark:border-white/10 shadow-[0_8px_32px_rgba(194,43,120,0.1)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.4)] transition-all duration-300">

                {/* ── LOGO ── */}
                <Link href="/" className="flex items-center gap-2 shrink-0 group">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-pink-400 flex items-center justify-center shadow-md shadow-primary/30 group-hover:scale-105 group-hover:shadow-[0_0_15px_rgba(194,43,120,0.6)] transition-all duration-300">
                        <Sparkles size={15} className="text-white" />
                    </div>
                    <div className="leading-none">
                        <span className="block text-primary font-black text-[15px] tracking-tight">K-Drama</span>
                        <span className="block text-pink-400/70 font-medium text-[9px] tracking-[0.15em] uppercase">Explorer</span>
                    </div>
                </Link>

                {/* ── NAV LINKS (desktop) ── */}
                <div className="hidden md:flex items-center gap-1 flex-1 justify-center">
                    {navLinks.map(({ href, label, match, authOnly }) => {
                        if (authOnly && !isLoggedIn) return null
                        const isActive = match(pathname)
                        return (
                            <Link
                                key={href}
                                href={href}
                                className={`relative px-4 py-2 text-sm font-semibold transition-all duration-200 group ${
                                    isActive
                                        ? 'text-primary'
                                        : 'text-gray-500 dark:text-gray-400 hover:text-primary dark:hover:text-primary'
                                }`}
                            >
                                <span className="relative z-10">{label}</span>
                                <span className="absolute inset-0 rounded-full bg-primary/0 group-hover:bg-primary/5 dark:group-hover:bg-primary/10 transition-colors duration-200" />
                                {isActive && (
                                    <span className="absolute inset-0 rounded-full bg-primary/10 dark:bg-primary/20 transition-colors duration-200" />
                                )}
                            </Link>
                        )
                    })}
                </div>

                {/* ── RIGHT SIDE ── */}
                <div className="flex items-center gap-2 shrink-0">

                    {/* Toggle dark/light — hanya render setelah mounted */}
                    {mounted && (
                        <button
                            onClick={toggleTheme}
                            className="w-9 h-9 rounded-full flex items-center justify-center bg-secondary/60 dark:bg-white/8 hover:bg-secondary dark:hover:bg-white/15 text-primary dark:text-pink-300 transition-all duration-200 active:scale-95"
                            aria-label="Toggle theme"
                        >
                            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
                        </button>
                    )}

                    {/* User / Login */}
                    {isLoggedIn ? (
                        <Popover>
                            <PopoverTrigger asChild>
                                <button className="flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-full bg-primary/8 dark:bg-primary/15 border border-primary/15 dark:border-primary/25 hover:bg-primary/12 dark:hover:bg-primary/20 transition-all duration-200 cursor-pointer">
                                    <AvatarDisplay size="sm" />
                                    <span className="text-primary text-xs font-bold max-w-[80px] truncate hidden sm:block">
                                        {user?.name?.split(' ')[0]}
                                    </span>
                                </button>
                            </PopoverTrigger>
                            <PopoverContent
                                className="w-48 p-2 bg-white/95 dark:bg-[hsl(240,8%,12%)] backdrop-blur-xl border border-pink-100 dark:border-white/8 shadow-xl shadow-primary/10 rounded-2xl"
                                align="end"
                            >
                                <div className="flex items-center gap-2.5 px-3 py-2.5 mb-1 border-b border-pink-50 dark:border-white/8">
                                    <AvatarDisplay size="md" />
                                    <div className="min-w-0">
                                        <p className="text-xs font-bold text-gray-800 dark:text-gray-100 truncate">{user?.name}</p>
                                        <p className="text-[10px] text-pink-400 truncate">{user?.email}</p>
                                    </div>
                                </div>
                                <Link
                                    href="/me"
                                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-primary/8 dark:hover:bg-primary/15 hover:text-primary transition-all duration-150"
                                >
                                    <UserCircle2 size={15} className="text-primary/60 shrink-0" />
                                    My Profile
                                </Link>
                                <button
                                    onClick={handleLogout}
                                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-gray-600 dark:text-gray-400 hover:bg-red-50 dark:hover:bg-red-500/10 hover:text-red-500 transition-all duration-150"
                                >
                                    <LogOut size={15} className="text-red-400/60 shrink-0" />
                                    Logout
                                </button>
                            </PopoverContent>
                        </Popover>
                    ) : (
                        !isLoginPage && (
                            <Link
                                href="/login"
                                className="px-5 py-2 rounded-full bg-primary text-white text-sm font-bold hover:bg-primary/90 transition-all duration-200 shadow-md shadow-primary/25 active:scale-95"
                            >
                                Masuk
                            </Link>
                        )
                    )}

                    {/* Hamburger mobile */}
                    <button
                        className="md:hidden w-9 h-9 rounded-full flex items-center justify-center bg-secondary/60 dark:bg-white/8 hover:bg-secondary dark:hover:bg-white/15 text-primary transition-all duration-200"
                        onClick={() => setMobileOpen(!mobileOpen)}
                        aria-label="Menu"
                    >
                        {mobileOpen ? <X size={18} /> : <Menu size={18} />}
                    </button>
                </div>
            </nav>

            {/* ── MOBILE MENU ── */}
            {mobileOpen && (
                <div className="md:hidden max-w-6xl mx-auto mt-2 px-4 py-3 rounded-2xl bg-white/90 dark:bg-[hsl(240,8%,10%)]/95 backdrop-blur-xl border border-pink-100/80 dark:border-white/8 shadow-lg">
                    <div className="flex flex-col gap-1">
                        {navLinks.map(({ href, label, match, authOnly }) => {
                            if (authOnly && !isLoggedIn) return null
                            const isActive = match(pathname)
                            return (
                                <Link
                                    key={href}
                                    href={href}
                                    className={`px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-150 ${
                                        isActive
                                            ? 'bg-primary/10 text-primary'
                                            : 'text-gray-600 dark:text-gray-400 hover:bg-primary/5 hover:text-primary'
                                    }`}
                                >
                                    {label}
                                </Link>
                            )
                        })}
                        {isLoggedIn && (
                            <>
                                <div className="h-px bg-pink-50 dark:bg-white/8 my-1" />
                                <Link href="/me" className="px-4 py-3 rounded-xl text-sm font-semibold text-gray-600 dark:text-gray-400 hover:bg-primary/5 hover:text-primary transition-all duration-150 flex items-center gap-2">
                                    <UserCircle2 size={15} className="text-primary/60" /> My Profile
                                </Link>
                                <button onClick={handleLogout} className="px-4 py-3 rounded-xl text-sm font-semibold text-gray-600 dark:text-gray-400 hover:bg-red-50 dark:hover:bg-red-500/10 hover:text-red-500 transition-all duration-150 flex items-center gap-2 w-full text-left">
                                    <LogOut size={15} className="text-red-400/60" /> Logout
                                </button>
                            </>
                        )}
                    </div>
                </div>
            )}
        </header>
    )
}
