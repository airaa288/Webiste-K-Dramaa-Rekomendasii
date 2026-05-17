'use client'

import { useAuthStore } from "@/utils/auth";
import { useAdminLogout } from "@/utils/useAdminLogout";
import { BarChart3, LayoutDashboard, LogOut, MessageSquareText, Sparkles } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
    { href: "/admin/overview", label: "Overview", icon: LayoutDashboard, match: "/admin/overview" },
    { href: "/admin/user-behaviour", label: "User Behavior", icon: BarChart3, match: "/admin/user-behaviour" },
    { href: "/admin/feedback", label: "Feedbacks", icon: MessageSquareText, match: "/admin/feedback" },
]

export default function Sidebar() {
    const pathname = usePathname()
    const { user } = useAuthStore()
    const { handleLogout } = useAdminLogout()

    return (
        <aside className="w-64 flex flex-col hidden md:flex fixed h-full z-10 border-r border-pink-100 dark:border-white/5 shadow-[4px_0_32px_rgba(194,43,120,0.05)] dark:shadow-[4px_0_32px_rgba(0,0,0,0.2)] bg-white/70 dark:bg-white/5 backdrop-blur-2xl overflow-hidden">
            {/* Dekoratif blur glow di pojok */}
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-primary/20 rounded-full blur-[40px] pointer-events-none" />
            <div className="absolute bottom-20 -left-6 w-24 h-24 bg-pink-300/20 rounded-full blur-[30px] pointer-events-none" />

            {/* Logo Area */}
            <div className="h-20 flex items-center px-6 gap-3 border-b border-pink-100/60">
                <div className="w-10 h-10 bg-gradient-to-br from-primary to-pink-400 rounded-xl flex items-center justify-center text-white shadow-md shadow-primary/30">
                    <Sparkles size={18} />
                </div>
                <div>
                    <h1 className="font-extrabold text-primary leading-tight tracking-tight">K-Drama</h1>
                    <p className="text-[10px] text-pink-400 tracking-widest font-semibold uppercase">Admin Panel</p>
                </div>
            </div>

            {/* Admin Info */}
            <div className="mx-4 mt-5 mb-2 bg-white/80 dark:bg-[#1a1a24]/80 backdrop-blur-sm rounded-3xl p-4 border border-white/60 dark:border-white/10 shadow-sm relative z-10">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-pink-400 flex items-center justify-center text-white font-black text-sm shadow-md shadow-primary/30">
                        {user?.name?.charAt(0)?.toUpperCase() || "A"}
                    </div>
                    <div className="min-w-0">
                        <p className="font-bold text-sm text-gray-800 dark:text-gray-200 truncate">{user?.name || "Admin"}</p>
                        <p className="text-[10px] text-primary dark:text-pink-400 font-medium truncate">{user?.email || ""}</p>
                    </div>
                </div>
            </div>

            {/* Section Label */}
            <p className="px-6 pt-4 pb-1 text-[10px] font-black text-primary/40 tracking-[0.2em] uppercase relative z-10">Menu</p>

            {/* Navigation */}
            <nav className="flex-1 px-4 space-y-1 relative z-10">
                {navItems.map(({ href, label, icon: Icon, match }) => {
                    const isActive = pathname === match || pathname.startsWith(match + '/')
                    return isActive ? (
                        <Link
                            key={href}
                            href={href}
                            className="flex items-center gap-3 bg-pink-100/50 dark:bg-primary/20 text-primary dark:text-pink-300 px-4 py-3.5 rounded-full font-bold shadow-sm border border-pink-200/50 dark:border-primary/30 transition-all"
                        >
                            <div className="w-8 h-8 bg-gradient-to-br from-primary to-pink-400 rounded-full flex items-center justify-center text-white shadow-sm">
                                <Icon size={14} />
                            </div>
                            {label}
                        </Link>
                    ) : (
                        <Link
                            key={href}
                            href={href}
                            className="flex items-center gap-3 text-gray-500 dark:text-gray-400 hover:bg-pink-50 dark:hover:bg-white/5 hover:text-primary dark:hover:text-pink-300 px-4 py-3.5 rounded-full font-medium transition-all group"
                        >
                            <div className="w-8 h-8 bg-gray-100 dark:bg-[#1a1a24] group-hover:bg-pink-100 dark:group-hover:bg-primary/20 rounded-full flex items-center justify-center transition-colors">
                                <Icon size={14} />
                            </div>
                            {label}
                        </Link>
                    )
                })}
            </nav>

            {/* Divider */}
            <div className="mx-4 border-t border-pink-100 dark:border-white/5 mb-2 relative z-10" />

            {/* Bottom Actions */}
            <div className="px-4 pb-6 relative z-10">
                <button
                    className="w-full flex items-center gap-3 text-gray-500 dark:text-gray-400 hover:bg-red-50 dark:hover:bg-red-500/10 hover:text-red-500 dark:hover:text-red-400 px-4 py-3.5 rounded-full font-medium transition-all group"
                    onClick={handleLogout}
                >
                    <div className="w-8 h-8 bg-gray-100 dark:bg-[#1a1a24] group-hover:bg-red-100 dark:group-hover:bg-red-500/20 rounded-full flex items-center justify-center transition-colors">
                        <LogOut size={14} />
                    </div>
                    Logout
                </button>
            </div>
        </aside>
    )
}
