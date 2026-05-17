'use client'

import { server } from "@/utils/api";
import { useAuthStore } from "@/utils/auth";
import { CheckCircle, Clock, MessageSquare, Trash2, User } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Toast from "@/components/toast";

export default function AdminFeedback() {
    const [feedbacks, setFeedbacks] = useState([]);
    const [metaData, setMetaData] = useState({ total: 0, unread: 0 });
    const [isLoading, setIsLoading] = useState(true);
    const [isMounted, setIsMounted] = useState(false);
    const [toast, setToast] = useState(null);

    const { isLoggedIn, user } = useAuthStore()
    const router = useRouter()

    const showToast = (message, type = "success") => {
        setToast({ message, type, id: Date.now() })
        setTimeout(() => setToast(null), 3000)
    }

    useEffect(() => {
        const timer = setTimeout(() => setIsMounted(true), 0)
        return () => clearTimeout(timer)
    }, [])

    const fetchFeedbacks = useCallback(async () => {
        try {
            setIsLoading(true);
            const res = await server('/api/admin/feedback', { method: 'GET' });
            setFeedbacks(res.data);
            setMetaData({ total: res.meta.total, unread: res.meta.unread });
        } catch (error) {
            console.error(error.message);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        if (!isMounted) return
        if (!isLoggedIn || user?.role !== 'admin') {
            router.push("/admin")
            return
        }
        fetchFeedbacks();
    }, [isMounted, isLoggedIn, user?.role, router, fetchFeedbacks]);

    const markAsRead = async (id) => {
        // Simpan state lama untuk rollback
        const previousFeedbacks = [...feedbacks];
        const previousMeta = { ...metaData };

        // Optimistic update
        setFeedbacks(prev => prev.map(item =>
            item._id === id ? { ...item, isRead: true } : item
        ));
        setMetaData(prev => ({ ...prev, unread: Math.max(0, prev.unread - 1) }));

        try {
            await server(`/api/admin/feedback/${id}/read`, { method: 'PUT' });
        } catch (error) {
            // Rollback jika gagal
            setFeedbacks(previousFeedbacks);
            setMetaData(previousMeta);
            showToast("Gagal menandai feedback.", "error");
            console.error(error.message);
        }
    };

    const handleDelete = async (id) => {
        const previousFeedbacks = [...feedbacks];
        const previousMeta = { ...metaData };

        // Optimistic update
        setFeedbacks(prev => prev.filter(item => item._id !== id));
        setMetaData(prev => ({
            ...prev,
            total: Math.max(0, prev.total - 1),
            unread: previousFeedbacks.find(f => f._id === id)?.isRead === false
                ? Math.max(0, prev.unread - 1)
                : prev.unread
        }));

        try {
            await server(`/api/admin/feedback/${id}`, { method: 'DELETE' });
            showToast("Feedback berhasil dihapus.", "success")
        } catch (error) {
            setFeedbacks(previousFeedbacks);
            setMetaData(previousMeta);
            showToast("Gagal menghapus feedback.", "error")
        }
    };

    if (!isMounted || isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary"></div>
            </div>
        );
    }

    return (
        <main className="relative px-6 py-8 max-w-5xl mx-auto overflow-hidden">
            <Toast toast={toast} />

            {/* ── HIASAN DEKORATIF FEEDBACK — diamond + garis horizontal ── */}
            {/* Blur glow */}
            <div className="absolute top-0 right-0 w-56 h-56 bg-primary/8 rounded-full blur-[80px] pointer-events-none" />
            <div className="absolute bottom-10 left-0 w-40 h-40 bg-pink-300/10 rounded-full blur-[60px] pointer-events-none" />

            {/* Diamond shapes kanan atas */}
            <div className="absolute top-6 right-6 flex flex-col gap-4 pointer-events-none hidden md:flex">
                {[...Array(3)].map((_, row) => (
                    <div key={row} className="flex gap-4">
                        {[...Array(3)].map((_, col) => (
                            <div
                                key={col}
                                className="w-2.5 h-2.5 bg-primary/20 rotate-45"
                                style={{ opacity: 1 - (row + col) * 0.1 }}
                            />
                        ))}
                    </div>
                ))}
            </div>

            {/* Diamond shapes kiri bawah — lebih kecil */}
            <div className="absolute bottom-12 left-6 flex flex-col gap-3 pointer-events-none hidden lg:flex">
                {[...Array(2)].map((_, row) => (
                    <div key={row} className="flex gap-3">
                        {[...Array(4)].map((_, col) => (
                            <div key={col} className="w-2 h-2 bg-primary/15 rotate-45" />
                        ))}
                    </div>
                ))}
            </div>

            {/* Garis horizontal tipis — seperti ruled lines */}
            <div className="absolute right-0 top-1/3 flex flex-col gap-4 pointer-events-none hidden xl:flex">
                {[...Array(4)].map((_, i) => (
                    <div key={i} className="flex items-center gap-0">
                        <div className="w-16 h-px bg-gradient-to-l from-primary/20 to-transparent" />
                    </div>
                ))}
            </div>

            {/* Header */}
            <div className="mb-8 relative z-10">
                <p className="text-[10px] font-black text-primary/50 dark:text-primary/70 tracking-[0.25em] uppercase mb-1">Admin Panel</p>
                <h1 className="text-3xl font-extrabold text-gray-800 dark:text-gray-100 mb-1">User Feedback</h1>
                <p className="text-gray-500 dark:text-gray-400 text-sm">Kelola pesan dan saran dari pengguna aplikasi.</p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8 relative z-10">
                <div className="bg-white/70 dark:bg-white/5 backdrop-blur-xl border border-pink-100 dark:border-white/10 p-5 rounded-[2rem] shadow-sm flex items-center gap-4 hover:-translate-y-1 transition-transform">
                    <div className="w-12 h-12 bg-gradient-to-br from-primary to-pink-400 rounded-full flex items-center justify-center text-white shadow-md shadow-primary/20">
                        <MessageSquare size={20} />
                    </div>
                    <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 font-bold uppercase tracking-wider">Total Feedback</p>
                        <p className="text-2xl font-extrabold text-gray-800 dark:text-gray-100">{metaData.total}</p>
                    </div>
                </div>
                <div className="bg-white/70 dark:bg-white/5 backdrop-blur-xl border border-orange-100 dark:border-white/10 p-5 rounded-[2rem] shadow-sm flex items-center gap-4 hover:-translate-y-1 transition-transform">
                    <div className="w-12 h-12 bg-gradient-to-br from-orange-400 to-pink-400 rounded-full flex items-center justify-center text-white shadow-md shadow-orange-200">
                        <Clock size={20} />
                    </div>
                    <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 font-bold uppercase tracking-wider">Belum Dibaca</p>
                        <p className="text-2xl font-extrabold text-gray-800 dark:text-gray-100">{metaData.unread}</p>
                    </div>
                </div>
            </div>

            {/* Feedback List */}
            <div className="space-y-3 relative z-10">
                {feedbacks.length > 0 ? (
                    feedbacks.map((item) => (
                        <div
                            key={item._id}
                            className={`p-6 rounded-[2rem] border transition-all duration-300 hover:-translate-y-1 ${
                                !item.isRead
                                    ? 'border-primary/30 shadow-md shadow-primary/5 bg-white/90 dark:bg-primary/5 backdrop-blur-xl'
                                    : 'border-pink-100 dark:border-white/10 shadow-sm bg-white/70 dark:bg-white/5 backdrop-blur-xl'
                            }`}
                        >
                            <div className="flex flex-col md:flex-row justify-between gap-5">
                                <div className="flex gap-4">
                                    <div className="w-12 h-12 bg-pink-50 dark:bg-primary/20 rounded-full flex items-center justify-center text-primary dark:text-pink-300 shrink-0">
                                        <User size={20} />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                                            <h3 className="font-bold text-gray-800 dark:text-gray-100 text-sm">{item.name}</h3>
                                            <span className="text-gray-300 dark:text-gray-600 text-xs">•</span>
                                            <span className="text-xs text-gray-400">
                                                {new Date(item.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                                            </span>
                                            {!item.isRead && (
                                                <span className="bg-primary/10 text-primary dark:text-pink-300 text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider">New</span>
                                            )}
                                        </div>
                                        <p className="text-xs text-gray-400 dark:text-gray-500 mb-2">{item.email}</p>
                                        {item.subject && (
                                            <p className="text-xs font-bold text-primary dark:text-pink-400 mb-2 flex items-center gap-1.5">
                                                <span className="w-1.5 h-3 bg-primary dark:bg-pink-400 rounded-full inline-block" />
                                                {item.subject}
                                            </p>
                                        )}
                                        <div className="bg-pink-50/50 dark:bg-white/5 border border-pink-100/50 dark:border-white/5 p-4 rounded-2xl">
                                            <p className="text-gray-600 dark:text-gray-300 leading-relaxed italic text-sm">"{item.message}"</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-row md:flex-col justify-end gap-2 shrink-0">
                                    {!item.isRead && (
                                        <button
                                            onClick={() => markAsRead(item._id)}
                                            className="flex items-center justify-center gap-1.5 bg-primary/10 dark:bg-primary/20 text-primary dark:text-pink-300 hover:bg-primary hover:text-white rounded-full px-4 py-2 text-xs font-bold transition-all active:scale-95"
                                        >
                                            <CheckCircle size={14} />
                                            Sudah Dibaca
                                        </button>
                                    )}
                                    <button
                                        onClick={() => handleDelete(item._id)}
                                        className="flex items-center justify-center gap-1.5 text-red-500 bg-red-50 dark:bg-red-500/10 hover:bg-red-500 hover:text-white rounded-full px-4 py-2 text-xs font-bold transition-all active:scale-95"
                                    >
                                        <Trash2 size={14} />
                                        Hapus
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="bg-white/70 dark:bg-white/5 backdrop-blur-xl rounded-[2rem] p-16 text-center border border-pink-100 dark:border-white/10 border-dashed">
                        <div className="w-16 h-16 bg-pink-50 dark:bg-white/5 rounded-full flex items-center justify-center text-primary/40 dark:text-gray-500 mx-auto mb-4">
                            <MessageSquare size={28} />
                        </div>
                        <h3 className="text-gray-700 dark:text-gray-300 font-bold">Belum Ada Feedback</h3>
                        <p className="text-gray-400 dark:text-gray-500 text-sm mt-1">Semua pesan dari pengguna akan muncul di sini.</p>
                    </div>
                )}
            </div>
        </main>
    );
}