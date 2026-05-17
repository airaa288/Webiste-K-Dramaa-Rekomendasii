'use client'

import React, { useEffect, useState } from 'react';
import { TableProperties, SearchX, TrendingUp, ArrowRight, Users, Star, User, X, Activity, Heart, Search } from 'lucide-react';
import { getDetailsDramaUrl, server } from '@/utils/api';
import { useGenreStore } from '@/utils/genre';
import { useAuthStore } from '@/utils/auth';
import { useRouter } from 'next/navigation';

export default function UserBehavior() {
    const [userActivities, setUserActivities] = useState([])
    const [emptySearches, setEmptySearches] = useState([])
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [selectedUserDetail, setSelectedUserDetail] = useState(null)
    const [selectedUserId, setSelectedUserId] = useState(null)
    const [isLoadingDetail, setIsLoadingDetail] = useState(false)
    const [isMounted, setIsMounted] = useState(false)

    const { getGenreName } = useGenreStore()
    const { isLoggedIn, user } = useAuthStore()
    const router = useRouter()

    useEffect(() => {
        const timer = setTimeout(() => setIsMounted(true), 0)
        return () => clearTimeout(timer)
    }, [])

    useEffect(() => {
        if (!isMounted) return
        if (!isLoggedIn || user?.role !== 'admin') {
            router.push("/admin")
            return
        }

        async function fetchUserActivities() {
            try {
                const res = await server('/api/admin/user/activities')
                setUserActivities(res.data)
            } catch (error) {
                console.error(error.message)
            }
        }

        async function fetchMetricsEmptySearches() {
            try {
                const res = await server('/api/admin/metrics/empty-searches')
                setEmptySearches(res.data)
            } catch (error) {
                console.error(error.message)
            }
        }

        fetchUserActivities()
        fetchMetricsEmptySearches()
    }, [isMounted, isLoggedIn, user?.role, router])

    const handleOpenDetail = async (userId) => {
        setIsModalOpen(true)
        setIsLoadingDetail(true)
        setSelectedUserDetail(null)
        setSelectedUserId(userId)

        try {
            const res = await server(`/api/admin/user/${userId}/details`)
            if (res.success) {
                let userData = res.data
                if (userData.recentRatings && userData.recentRatings.length > 0) {
                    const ratingsWithTitles = await Promise.all(
                        userData.recentRatings.map(async (rating) => {
                            try {
                                const tmdbRes = await fetch(`${getDetailsDramaUrl(rating.dramaId)}`)
                                const tmdbData = await tmdbRes.json()
                                return { ...rating, dramaTitle: tmdbData.name || tmdbData.title || `Drama ID: ${rating.dramaId}` }
                            } catch {
                                return { ...rating, dramaTitle: `Drama ID: ${rating.dramaId}` }
                            }
                        })
                    )
                    userData = { ...userData, recentRatings: ratingsWithTitles }
                }
                setSelectedUserDetail(userData)
            }
        } catch (error) {
            console.error("Gagal mengambil detail user", error)
            setSelectedUserDetail(null)
        } finally {
            setIsLoadingDetail(false)
        }
    }

    if (!isMounted) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary"></div>
            </div>
        )
    }

    return (
        <div className="relative p-8 max-w-[1400px] mx-auto space-y-8 overflow-hidden">

            {/* ── HIASAN DEKORATIF USER BEHAVIOUR — grid pattern + garis ── */}
            {/* Blur glow */}
            <div className="absolute top-0 left-1/2 w-80 h-80 bg-primary/6 rounded-full blur-[100px] pointer-events-none" />
            <div className="absolute bottom-0 right-0 w-56 h-56 bg-pink-300/10 rounded-full blur-[80px] pointer-events-none" />

            {/* Grid pattern kanan atas — seperti data chart */}
            <div className="absolute top-4 right-4 pointer-events-none hidden xl:block">
                <div className="grid grid-cols-6 gap-3">
                    {[...Array(24)].map((_, i) => (
                        <div key={i} className="w-1.5 h-1.5 rounded-sm bg-primary/15" />
                    ))}
                </div>
            </div>

            {/* Garis vertikal kiri — seperti sumbu Y chart */}
            <div className="absolute left-4 top-1/4 flex flex-col gap-3 pointer-events-none hidden lg:flex">
                {[...Array(5)].map((_, i) => (
                    <div key={i} className="flex items-center gap-2">
                        <div className="w-3 h-px bg-primary/20" />
                        <div className="w-8 h-px bg-primary/10" />
                    </div>
                ))}
            </div>

            {/* Garis horizontal bawah — seperti sumbu X chart */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-4 pointer-events-none hidden lg:flex">
                {[...Array(6)].map((_, i) => (
                    <div key={i} className="flex flex-col items-center gap-1">
                        <div className="w-px h-3 bg-primary/20" />
                        <div className="w-px h-6 bg-primary/10" />
                    </div>
                ))}
            </div>

            {/* Header */}
            <div className="relative z-10">
                <p className="text-[10px] font-black text-primary/50 dark:text-primary/70 tracking-[0.25em] uppercase mb-1">Admin Panel</p>
                <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-1">User Behavior</h1>
                <p className="text-gray-500 dark:text-gray-400 text-sm">Analisis mendalam preferensi dan aktivitas pengguna.</p>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 relative z-10">

                {/* Tabel Aktivitas */}
                <div className="xl:col-span-2 bg-white/70 dark:bg-white/5 backdrop-blur-xl rounded-[2rem] p-7 shadow-sm border border-pink-100 dark:border-white/10 relative overflow-hidden">
                    <div className="absolute -top-4 -right-4 w-20 h-20 bg-primary/6 rounded-full blur-xl pointer-events-none" />
                    <Users className="absolute top-5 right-5 text-pink-100 dark:text-white/5 w-28 h-28 pointer-events-none" />

                    <div className="flex items-center gap-2.5 mb-6 relative z-10">
                        <div className="w-1 h-5 bg-gradient-to-b from-primary to-pink-400 rounded-full" />
                        <TableProperties className="text-primary dark:text-pink-400" size={18} />
                        <h2 className="text-base font-black text-gray-800 dark:text-gray-100 uppercase tracking-wide">Tabel Aktivitas User</h2>
                    </div>

                    <div className="w-full overflow-x-auto relative z-10">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="text-[10px] font-black tracking-widest text-primary/50 dark:text-primary/80 border-b border-pink-50 dark:border-white/10 uppercase">
                                    <th className="pb-3 pl-2">No.</th>
                                    <th className="pb-3 min-w-[150px]">Nama</th>
                                    <th className="pb-3">Email</th>
                                    <th className="pb-3">Top Genres</th>
                                    <th className="pb-3 text-center">Excluded</th>
                                    <th className="pb-3 text-right pr-2">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-pink-50/80 dark:divide-white/5">
                                {userActivities.map((u, index) => (
                                    <tr key={u.id} className="hover:bg-pink-50/40 dark:hover:bg-white/5 transition-colors cursor-pointer group" onClick={() => handleOpenDetail(u.id)}>
                                        <td className="py-4 pl-2">
                                            <span className="font-bold text-xs text-gray-500 dark:text-gray-400 block">{index + 1}</span>
                                        </td>
                                        <td className="py-4">
                                            <span className="font-bold text-gray-800 dark:text-gray-200 text-sm group-hover:text-primary transition-colors">{u.name}</span>
                                        </td>
                                        <td className="py-4">
                                            <span className="text-gray-500 dark:text-gray-400 text-xs">{u.email}</span>
                                        </td>
                                        <td className="py-4">
                                            <div className="flex flex-wrap gap-1.5">
                                                {u.topGenreIds.map((genreId) => (
                                                    <span key={genreId} className="bg-pink-50 dark:bg-white/10 text-primary dark:text-pink-300 px-2.5 py-0.5 rounded-full text-[10px] font-bold">
                                                        {getGenreName(genreId)}
                                                    </span>
                                                ))}
                                            </div>
                                        </td>
                                        <td className="py-4 text-center">
                                            <span className="text-lg font-extrabold text-gray-800 dark:text-gray-300">{u.excluded}</span>
                                        </td>
                                        <td className="py-4 text-right pr-2">
                                            <span className={`px-3 py-1 rounded-full text-[10px] font-bold inline-block ${u.statusColor}`}>
                                                {u.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                                {userActivities.length === 0 && (
                                    <tr><td colSpan={6} className="py-10 text-center text-gray-400 text-sm">Belum ada data aktivitas.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Log Pencarian Kosong */}
                <div className="xl:col-span-1 bg-white/70 dark:bg-white/5 backdrop-blur-xl rounded-[2rem] p-7 shadow-sm border border-pink-100 dark:border-white/10 flex flex-col h-fit">
                    <div className="flex items-center gap-2.5 mb-6">
                        <div className="w-1 h-5 bg-gradient-to-b from-primary to-pink-400 rounded-full" />
                        <SearchX className="text-primary dark:text-pink-400" size={18} />
                        <h2 className="text-base font-black text-gray-800 dark:text-gray-100 uppercase tracking-wide">Log Pencarian Kosong</h2>
                    </div>

                    <div className="space-y-3 flex-1">
                        {emptySearches.length > 0 ? emptySearches.map((log) => (
                            <div key={log.title} className="bg-gradient-to-r from-pink-50/60 to-white dark:from-white/5 dark:to-transparent rounded-xl p-4 flex items-center justify-between border-l-4 border-primary/40 dark:border-primary/60 hover:shadow-sm hover:-translate-y-0.5 transition-all cursor-pointer group">
                                <div>
                                    <h4 className="font-bold text-gray-800 dark:text-gray-200 text-sm group-hover:text-primary dark:group-hover:text-pink-300 transition-colors">{log.title}</h4>
                                    <p className="text-[10px] text-gray-400 mt-0.5">Dicari {log.requested}x</p>
                                </div>
                                <div>
                                    {log.trend === 'up'
                                        ? <TrendingUp size={16} className="text-primary/50 dark:text-pink-400/50 group-hover:text-primary dark:group-hover:text-pink-400" />
                                        : <ArrowRight size={16} className="text-gray-300 dark:text-gray-600 group-hover:text-primary dark:group-hover:text-pink-400" />
                                    }
                                </div>
                            </div>
                        )) : (
                            <p className="text-gray-400 text-sm text-center py-6">Belum ada history pencarian kosong.</p>
                        )}
                    </div>
                </div>
            </div>

            {/* Modal Detail User */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-[#111118] w-full max-w-3xl rounded-[2rem] shadow-2xl overflow-hidden relative flex flex-col max-h-[90vh] border border-pink-100 dark:border-white/10">

                        {/* Header Modal */}
                        <div className="bg-gradient-to-r from-pink-50/50 to-white dark:from-white/5 dark:to-transparent p-6 border-b border-pink-100 dark:border-white/10 flex justify-between items-center">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-gradient-to-br from-primary to-pink-400 rounded-full flex items-center justify-center text-white shadow-md shadow-primary/25">
                                    <User size={20} />
                                </div>
                                <div>
                                    <h3 className="font-extrabold text-lg text-gray-900 dark:text-white">
                                        {selectedUserDetail?.profile?.name || "Memuat..."}
                                    </h3>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                        {selectedUserDetail?.profile?.email || "Mengambil data..."}
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="w-10 h-10 bg-white dark:bg-white/5 rounded-full flex items-center justify-center text-gray-400 hover:text-primary dark:hover:text-pink-300 hover:bg-pink-50 dark:hover:bg-white/10 transition-all shadow-sm border border-pink-100 dark:border-white/10"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        {/* Konten Modal */}
                        <div className="p-6 overflow-y-auto">
                            {isLoadingDetail ? (
                                <div className="flex justify-center items-center h-40">
                                    <Activity className="animate-spin text-primary" size={28} />
                                </div>
                            ) : selectedUserDetail ? (                                <div className="space-y-6">

                                    {/* Stats */}
                                    <div className="grid grid-cols-3 gap-3">
                                        {[
                                            { icon: Heart, label: "Favorites", value: selectedUserDetail.stats.totalFavorites },
                                            { icon: Star, label: "Ratings", value: selectedUserDetail.stats.totalRatings },
                                            { icon: Search, label: "Searches", value: selectedUserDetail.stats.totalSearches },
                                        ].map(({ icon: Icon, label, value }) => (
                                            <div key={label} className="bg-gradient-to-br from-pink-50 to-white border border-pink-100 p-4 rounded-2xl text-center">
                                                <Icon className="text-primary mx-auto mb-2" size={18} />
                                                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">{label}</p>
                                                <p className="text-2xl font-extrabold text-gray-900">{value}</p>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        {/* Top Genres */}
                                        <div>
                                            <div className="flex items-center gap-2 mb-3 border-b border-pink-50 pb-2">
                                                <div className="w-1 h-4 bg-gradient-to-b from-primary to-pink-400 rounded-full" />
                                                <h4 className="font-black text-gray-800 text-sm uppercase tracking-wide">Top 3 Genres</h4>
                                            </div>
                                            {selectedUserDetail.topGenreIds?.length > 0 ? (
                                                <div className="flex flex-wrap gap-2">
                                                    {selectedUserDetail.topGenreIds.map((id, index) => {
                                                        const colors = ["bg-primary text-white", "bg-primary/80 text-white", "bg-secondary text-primary"]
                                                        return (
                                                            <span key={id} className={`px-3 py-1.5 rounded-full text-xs font-bold border border-transparent ${colors[index] || colors[2]}`}>
                                                                {getGenreName(id)}
                                                            </span>
                                                        )
                                                    })}
                                                </div>
                                            ) : (
                                                <p className="text-sm text-gray-400 italic">Belum ada data genre.</p>
                                            )}
                                        </div>

                                        {/* Recent Ratings */}
                                        <div>
                                            <div className="flex items-center gap-2 mb-3 border-b border-pink-50 pb-2">
                                                <div className="w-1 h-4 bg-gradient-to-b from-primary to-pink-400 rounded-full" />
                                                <h4 className="font-black text-gray-800 text-sm uppercase tracking-wide">Recent Ratings</h4>
                                            </div>
                                            {selectedUserDetail.recentRatings.length > 0 ? (
                                                <ul className="space-y-2">
                                                    {selectedUserDetail.recentRatings.map((r, i) => (
                                                        <li key={i} className="bg-pink-50/60 border border-pink-100/60 p-3.5 rounded-xl">
                                                            <div className="flex justify-between items-start gap-3 mb-1.5">
                                                                <div className="flex-1 min-w-0">
                                                                    <span className="font-bold text-gray-800 block truncate italic text-xs">{r.dramaTitle}</span>
                                                                    <span className="text-[10px] text-gray-400">{new Date(r.createdAt).toLocaleDateString('id-ID')}</span>
                                                                </div>
                                                                <span className="flex items-center gap-1 text-primary font-bold bg-white px-2 py-0.5 rounded-lg border border-pink-100 text-xs shrink-0">
                                                                    <Star size={11} className="fill-current" /> {r.rating}
                                                                </span>
                                                            </div>
                                                            {r.review ? (
                                                                <p className="text-[11px] text-gray-500 italic leading-relaxed border-t border-pink-100 pt-1.5">"{r.review}"</p>
                                                            ) : (
                                                                <p className="text-[10px] text-gray-400 italic">Tanpa ulasan.</p>
                                                            )}
                                                        </li>
                                                    ))}
                                                </ul>
                                            ) : (
                                                <p className="text-sm text-gray-400 italic">Belum ada rating.</p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="text-center py-8">
                                    <p className="text-red-400 text-sm mb-4">Gagal memuat data.</p>
                                    <button
                                        onClick={() => handleOpenDetail(selectedUserId)}
                                        className="px-5 py-2 bg-primary text-white rounded-xl text-xs font-bold hover:bg-primary/90 transition-all"
                                    >
                                        Coba Lagi
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
