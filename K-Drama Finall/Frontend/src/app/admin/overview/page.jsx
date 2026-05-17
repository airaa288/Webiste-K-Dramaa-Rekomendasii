'use client'
import React, { useEffect, useState } from 'react';
import {
    Heart,
    Star,
    SearchIcon,
    TrendingUp,
    TrendingDown,
    Minus
} from 'lucide-react';
import { server } from '@/utils/api';
import { useGenreStore } from '@/utils/genre';
import { useAuthStore } from '@/utils/auth';
import { useRouter } from 'next/navigation';

export default function AdminDashboard() {
    const [favorites, setFavorites] = useState({ total: 0, trend: 0 })
    const [ratings, setRatings] = useState({ total: 0, trend: 0 })
    const [searches, setSearches] = useState({ total: 0, trend: 0 })
    const [topGenres, setTopGenres] = useState([])
    const [isMounted, setIsMounted] = useState(false)
    const [hasError, setHasError] = useState(false)

    const { getGenreName } = useGenreStore()
    const { isLoggedIn, user } = useAuthStore()
    const router = useRouter()

    useEffect(() => {
        const timer = setTimeout(() => {
            setIsMounted(true);
        }, 0);

        return () => clearTimeout(timer);
    }, []);

    useEffect(() => {
        if (!isMounted) return
        if (!isLoggedIn || user?.role !== 'admin') {
            router.push("/admin")
            return
        }

        async function fetchInteractions() {
            try {
                const res = await server('/api/admin/metrics/interactions')
                setFavorites(res.data.favorites)
                setRatings(res.data.ratings)
                setSearches(res.data.searches)
            } catch (error) {
                console.error(error.message)
                setHasError(true)
            }
        }

        async function fetchTopGenres() {
            try {
                const res = await server('/api/admin/metrics/genres')
                setTopGenres(res.data)
            } catch (error) {
                console.error(error.message)
                setHasError(true)
            }
        }

        fetchInteractions()
        fetchTopGenres()
    }, [isMounted, isLoggedIn, user?.role, router])

    if (!isMounted) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary"></div>
            </div>
        )
    }

    if (hasError) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center gap-4">
                <p className="text-red-500 font-semibold">Gagal memuat data. Coba refresh halaman.</p>
                <button
                    onClick={() => { setHasError(false); window.location.reload() }}
                    className="px-6 py-2.5 bg-primary text-white rounded-xl text-sm font-bold hover:bg-primary/90 transition-all"
                >
                    Refresh
                </button>
            </div>
        )
    }

    return (
        <div className="relative p-8 max-w-6xl mx-auto space-y-8">

            {/* ── HIASAN DEKORATIF OVERVIEW ── */}
            <div className="absolute top-4 right-4 w-48 h-48 rounded-full border-2 border-primary/15 pointer-events-none hidden lg:block" />
            <div className="absolute top-12 right-12 w-28 h-28 rounded-full border border-primary/10 pointer-events-none hidden lg:block" />
            <div className="absolute bottom-20 left-0 w-64 h-64 bg-primary/8 rounded-full blur-[80px] pointer-events-none" />
            <div className="absolute top-0 right-1/4 grid grid-cols-3 gap-3 pointer-events-none hidden xl:grid">
                {[...Array(9)].map((_, i) => <div key={i} className="w-1.5 h-1.5 rounded-full bg-primary/20" />)}
            </div>

            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 relative z-10">
                <div>
                    <p className="text-[10px] font-black text-primary/50 dark:text-primary/70 tracking-[0.25em] uppercase mb-1">Dashboard</p>
                    <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-1">System Overview</h1>
                    <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 text-sm">
                        <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
                        Real-time data aktif hari ini
                    </div>
                </div>
            </div>

            {/* Stat Cards */}
            <div className="relative z-10">
                <p className="text-[11px] font-black text-primary/60 tracking-[0.2em] uppercase mb-4">Total Interaksi Hari Ini</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

                    {/* Favorites */}
                    <div className="bg-white/70 dark:bg-white/5 backdrop-blur-xl border border-pink-100 dark:border-white/10 p-6 rounded-[2rem] shadow-sm hover:shadow-md hover:-translate-y-1 transition-all">
                        <div className="flex justify-between items-start mb-5">
                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-pink-400 flex items-center justify-center text-white shadow-md shadow-primary/25">
                                <Heart size={20} className="fill-current" />
                            </div>
                            <span className={`text-xs font-black px-2.5 py-1 rounded-full ${Number(favorites.trend) > 0 ? "bg-green-50 dark:bg-green-500/10 text-green-600 dark:text-green-400" : Number(favorites.trend) < 0 ? "bg-red-50 dark:bg-red-500/10 text-red-500 dark:text-red-400" : "bg-gray-50 dark:bg-white/10 text-gray-500 dark:text-gray-300"}`}>
                                {Number(favorites.trend) > 0 ? `+${favorites.trend}` : `${favorites.trend}`}%
                            </span>
                        </div>
                        <p className="text-gray-500 dark:text-gray-400 text-xs font-bold uppercase tracking-wider mb-1">Favorites</p>
                        <h3 className="text-4xl font-extrabold text-gray-900 dark:text-white mb-4">{favorites.total}</h3>
                        <div className="w-full bg-pink-100 dark:bg-white/10 h-1.5 rounded-full overflow-hidden">
                            <div className="bg-gradient-to-r from-primary to-pink-400 h-full w-full rounded-full"></div>
                        </div>
                    </div>

                    {/* Ratings */}
                    <div className="bg-white/70 dark:bg-white/5 backdrop-blur-xl border border-purple-100 dark:border-white/10 p-6 rounded-[2rem] shadow-sm hover:shadow-md hover:-translate-y-1 transition-all">
                        <div className="flex justify-between items-start mb-5">
                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white shadow-md shadow-purple-200">
                                <Star size={20} className="fill-current" />
                            </div>
                            <span className={`text-xs font-black px-2.5 py-1 rounded-full ${Number(ratings.trend) > 0 ? "bg-green-50 dark:bg-green-500/10 text-green-600 dark:text-green-400" : Number(ratings.trend) < 0 ? "bg-red-50 dark:bg-red-500/10 text-red-500 dark:text-red-400" : "bg-gray-50 dark:bg-white/10 text-gray-500 dark:text-gray-300"}`}>
                                {Number(ratings.trend) > 0 ? `+${ratings.trend}` : `${ratings.trend}`}%
                            </span>
                        </div>
                        <p className="text-gray-500 dark:text-gray-400 text-xs font-bold uppercase tracking-wider mb-1">Ratings</p>
                        <h3 className="text-4xl font-extrabold text-gray-900 dark:text-white mb-4">{ratings.total}</h3>
                        <div className="w-full bg-purple-100 dark:bg-white/10 h-1.5 rounded-full overflow-hidden">
                            <div className="bg-gradient-to-r from-purple-500 to-pink-500 w-full h-full rounded-full"></div>
                        </div>
                    </div>

                    {/* Searches */}
                    <div className="bg-white/70 dark:bg-white/5 backdrop-blur-xl border border-pink-100 dark:border-white/10 p-6 rounded-[2rem] shadow-sm hover:shadow-md hover:-translate-y-1 transition-all">
                        <div className="flex justify-between items-start mb-5">
                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-pink-400 to-rose-400 flex items-center justify-center text-white shadow-md shadow-pink-200">
                                <SearchIcon size={20} />
                            </div>
                            <span className={`text-xs font-black px-2.5 py-1 rounded-full ${Number(searches.trend) > 0 ? "bg-green-50 dark:bg-green-500/10 text-green-600 dark:text-green-400" : Number(searches.trend) < 0 ? "bg-red-50 dark:bg-red-500/10 text-red-500 dark:text-red-400" : "bg-gray-50 dark:bg-white/10 text-gray-500 dark:text-gray-300"}`}>
                                {Number(searches.trend) > 0 ? `+${searches.trend}` : `${searches.trend}`}%
                            </span>
                        </div>
                        <p className="text-gray-500 dark:text-gray-400 text-xs font-bold uppercase tracking-wider mb-1">Searches</p>
                        <h3 className="text-4xl font-extrabold text-gray-900 dark:text-white mb-4">{searches.total}</h3>
                        <div className="w-full bg-pink-100 dark:bg-white/10 h-1.5 rounded-full overflow-hidden">
                            <div className="bg-gradient-to-r from-pink-400 to-rose-400 w-full h-full rounded-full"></div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Top Genres */}
            <div className="bg-white/70 dark:bg-white/5 backdrop-blur-xl border border-pink-100 dark:border-white/10 p-7 rounded-[2rem] shadow-sm relative overflow-hidden z-10">
                <div className="absolute -top-6 -right-6 w-24 h-24 bg-primary/8 rounded-full blur-2xl pointer-events-none" />
                <div className="flex items-center gap-2.5 mb-6">
                    <div className="w-1 h-5 bg-gradient-to-b from-primary to-pink-400 rounded-full" />
                    <h2 className="text-base font-black text-gray-800 dark:text-gray-100 tracking-wide uppercase">Top Genre Global</h2>
                </div>
                <div className="space-y-2">
                    {topGenres.length > 0 ? topGenres.map((genre) => (
                        <div key={genre.rank} className="flex items-center justify-between px-4 py-3 hover:bg-pink-50/60 dark:hover:bg-white/5 rounded-2xl transition-colors group">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-full bg-pink-50 dark:bg-primary/20 flex items-center justify-center font-black text-sm text-primary dark:text-pink-300">
                                    {genre.rank}
                                </div>
                                <div>
                                    <h4 className="font-bold text-gray-800 dark:text-gray-200 text-sm">{getGenreName(genre.genreId)}</h4>
                                    <p className="text-[10px] text-gray-400">{genre.preference} Preference</p>
                                </div>
                            </div>
                            <div>
                                {genre.trend === 'up' && <TrendingUp size={16} className="text-green-500" />}
                                {genre.trend === 'down' && <TrendingDown size={16} className="text-red-400" />}
                                {genre.trend === 'neutral' && <Minus size={16} className="text-gray-500" />}
                            </div>
                        </div>
                    )) : (
                        <p className="text-center text-gray-500 text-sm py-8">Belum ada data.</p>
                    )}
                </div>
            </div>
        </div>
    );
}