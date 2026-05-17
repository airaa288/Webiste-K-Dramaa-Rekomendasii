'use client'

import RatingModal from "@/components/rating-modal";
import TrailerModal from "@/components/trailer-modal";
import Toast from "@/components/toast";
import { getDetailsDramaUrl, getImageBaseUrl, server } from "@/utils/api";
import { useAuthStore } from "@/utils/auth";
import { Heart, PlayCircle, Star, User, Globe, Languages, Tv2, CalendarDays, ArrowLeft } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

export default function Details() {
    const { isLoggedIn } = useAuthStore()
    const params = useParams()
    const dramaId = params.id
    const router = useRouter()

    const [drama, setDrama] = useState(null)
    const [dataServer, setDataServer] = useState({ combinedScore: 0, userReviews: [] })
    const [isLoading, setIsLoading] = useState(true)
    const [isFavorited, setIsFavorited] = useState(false)
    const [isRatingModalOpen, setIsRatingModalOpen] = useState(false)
    const [trailerKey, setTrailerKey] = useState(null)
    const [isTrailerOpen, setIsTrailerOpen] = useState(false)

    // === TOAST STATE ===
    const [toast, setToast] = useState(null)

    const showToast = (message, type = "success") => {
        setToast({ message, type, id: Date.now() })
        setTimeout(() => setToast(null), 2000)
    }

    const loadDramaData = useCallback(async () => {
        try {
            setIsLoading(true)
            const resDetails = await fetch(`${getDetailsDramaUrl(dramaId)}`)
            const dataDetails = await resDetails.json()

            // Bug 3 fix: cek ok SEBELUM pakai data
            if (!resDetails.ok) throw new Error("Gagal mengambil data");

            const officialTrailer = dataDetails.videos?.results?.find(
                (vid) => vid.site === "YouTube" && (vid.type === "Trailer" || vid.type === "Teaser")
            );

            if (officialTrailer) {
                setTrailerKey(officialTrailer.key)
            }

            const resServer = await server(`/api/details/${dramaId}/${dataDetails.vote_average || 0}`)
            const dataServer = resServer.data

            setDrama(dataDetails)
            setDataServer(dataServer)
        }
        catch (error) {
            console.error(error)
        } finally {
            setIsLoading(false)
        }
    }, [dramaId]);

    const checkFavorite = useCallback(async () => {
        if (!isLoggedIn) {
            setIsFavorited(false)
            return
        }

        try {
            const res = await server(`/api/favorite/${dramaId}`, {
                method: 'GET'
            })

            setIsFavorited(res.isFavorited)
        }
        catch (error) {
            console.error(error.message)
        }
    }, [dramaId, isLoggedIn]);

    useEffect(() => {
        loadDramaData()
        checkFavorite()
    }, [loadDramaData, checkFavorite])

    const handleFavorite = async () => {
        if (!isLoggedIn) {
            showToast("Silakan login untuk memfavoritkan drama.", "warning")
            router.push("/login")
            return
        }

        const previousState = isFavorited
        setIsFavorited(!previousState)

        try {
            const res = await server('/api/favorite', {
                method: 'POST',
                body: JSON.stringify({
                    dramaId: dramaId,
                    genreIds: drama?.genres?.map(genre => genre.id) || []
                })
            })
            // === TOAST: favorite success ===
            showToast(!previousState ? "Ditambahkan ke favorite ❤️" : "Dihapus dari favorite", "success")
        }
        catch (error) {
            console.error(error.message)
            setIsFavorited(previousState)
            // === TOAST: favorite error ===
            showToast("Gagal memperbarui favorite", "error")
        }
    }

    const handleRatingClick = () => {
        if (!isLoggedIn) {
            showToast("Silakan login untuk memberikan rating.", "warning")
            router.push("/login")
            return
        }
        setIsRatingModalOpen(true)
    }

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p className="text-primary font-bold text-xl">Sedang memuat data...</p>
            </div>
        );
    }

    if (!drama) {
        return <p>Data drama tidak ditemukan.</p>;
    }

    return (
        <>
            <main className="container mx-auto px-4 md:px-8 py-8 relative z-10 min-h-screen">

                {/* ── BACK BUTTON ── */}
                <button
                    onClick={() => router.back()}
                    className="flex items-center gap-2 mb-6 text-sm font-semibold text-gray-500 dark:text-gray-400 hover:text-primary dark:hover:text-primary transition-all duration-200 group"
                >
                    <div className="w-8 h-8 rounded-xl bg-white dark:bg-white/8 border border-pink-100 dark:border-white/10 flex items-center justify-center shadow-sm group-hover:bg-primary group-hover:border-primary group-hover:text-white transition-all duration-200">
                        <ArrowLeft size={15} />
                    </div>
                    Kembali
                </button>

                {/* ── 1. BANNER ── */}
                <div className="w-full h-[300px] md:h-[380px] relative rounded-[2rem] overflow-hidden shadow-2xl shadow-primary/15 mb-10 border border-white/20 dark:border-white/8">
                    {/* Backdrop */}
                    <div
                        className="absolute inset-0 bg-cover scale-105"
                        style={{ 
                            backgroundImage: `url(${getImageBaseUrl()}${drama.backdrop_path})`,
                            backgroundPosition: 'center 20%'
                        }}
                    />
                    {/* Gradient overlay — hitam dari bawah + pink dari kiri */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
                    <div className="absolute inset-0 bg-gradient-to-r from-primary/30 via-transparent to-transparent" />

                    {/* Genre badges di kanan atas */}
                    <div className="absolute top-5 right-5 flex flex-wrap gap-2 justify-end">
                        {drama.genres?.slice(0, 3).map(g => (
                            <span key={g.id} className="text-[10px] font-bold bg-black/40 backdrop-blur-md text-white/90 border border-white/20 px-3 py-1 rounded-full">
                                {g.name}
                            </span>
                        ))}
                    </div>

                    {/* Konten kiri bawah */}
                    <div className="absolute bottom-0 left-0 right-0 p-8 md:p-10">
                        <div className="inline-flex items-center gap-2 bg-primary/80 backdrop-blur-md text-white text-[10px] font-black px-3 py-1.5 rounded-full mb-3 uppercase tracking-widest">
                            Detail Drama
                        </div>
                        <h1 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight drop-shadow-lg mb-3 max-w-2xl">
                            {drama.name}
                        </h1>
                        {/* Stats inline di banner */}
                        <div className="flex items-center gap-3 flex-wrap">
                            <div className="flex items-center gap-1.5 bg-yellow-400/20 backdrop-blur-sm border border-yellow-400/30 px-3 py-1 rounded-full">
                                <Star size={12} className="fill-yellow-400 text-yellow-400" />
                                <span className="text-yellow-300 text-xs font-bold">{dataServer.combinedScore.toFixed(1)}</span>
                            </div>
                            <span className="text-white/40 text-xs">•</span>
                            <span className="text-white/70 text-xs font-medium">{drama.number_of_episodes} Episodes</span>
                            <span className="text-white/40 text-xs">•</span>
                            <span className="text-white/70 text-xs font-medium">{drama.first_air_date?.slice(0, 4)}</span>
                            <span className="text-white/40 text-xs">•</span>
                            <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full ${
                                drama.status === 'Ended' ? 'bg-green-500/20 text-green-300 border border-green-500/30' :
                                'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                            }`}>{drama.status}</span>
                        </div>
                    </div>
                </div>

                {/* ── 2. MAIN CONTENT ── */}
                <div className="flex flex-col lg:flex-row gap-10">

                    {/* SISI KIRI: Poster & Metadata */}
                    <aside className="w-full max-w-[300px] mx-auto lg:mx-0 shrink-0">
                        {/* Poster */}
                        <div className="relative rounded-[1.75rem] overflow-hidden shadow-2xl shadow-primary/20 border-2 border-white/60 dark:border-white/10 group">
                            <div className="absolute top-3 left-3 z-10">
                                <span className="bg-secondary text-primary text-[10px] font-black px-3 py-1.5 rounded-full shadow-md">
                                    {drama.genres[0]?.name || ""}
                                </span>
                            </div>
                            <img
                                src={`${getImageBaseUrl()}${drama.poster_path}`}
                                alt={drama.name}
                                className="w-full h-[420px] object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                            {/* Gradient bawah poster */}
                            <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-black/60 to-transparent" />
                        </div>

                        {/* Metadata Table */}
                        <div className="mt-5 bg-white dark:bg-[#111118] rounded-[1.5rem] p-5 border border-pink-100/60 dark:border-white/8 shadow-sm space-y-3">
                            <div className="flex justify-between items-center">
                                <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 text-xs font-medium">
                                    <Languages size={13} className="text-primary/60" />
                                    Bahasa
                                </div>
                                <span className="text-xs font-bold text-gray-700 dark:text-gray-200 uppercase bg-secondary/50 dark:bg-white/8 px-2.5 py-1 rounded-lg">
                                    {drama.original_language}
                                </span>
                            </div>
                            <div className="h-px bg-pink-50 dark:bg-white/6" />
                            <div className="flex justify-between items-center">
                                <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 text-xs font-medium">
                                    <Tv2 size={13} className="text-primary/60" />
                                    Network
                                </div>
                                {drama.networks?.[0]?.logo_path ? (
                                    <img
                                        className="h-5 w-auto dark:invert dark:opacity-70"
                                        src={`${getImageBaseUrl()}${drama.networks[0].logo_path}`}
                                        alt={drama.networks[0]?.name}
                                    />
                                ) : (
                                    <span className="text-xs font-bold text-gray-700 dark:text-gray-200">{drama.networks?.[0]?.name || '-'}</span>
                                )}
                            </div>
                            <div className="h-px bg-pink-50 dark:bg-white/6" />
                            <div className="flex justify-between items-center">
                                <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 text-xs font-medium">
                                    <CalendarDays size={13} className="text-primary/60" />
                                    Tayang
                                </div>
                                <span className="text-xs font-bold text-gray-700 dark:text-gray-200">
                                    {drama.first_air_date?.slice(0, 4) || '-'}
                                </span>
                            </div>
                        </div>
                    </aside>

                    {/* SISI KANAN */}
                    <div className="flex-1 flex flex-col gap-7">

                        {/* Action Buttons */}
                        <div className="flex flex-wrap items-center gap-3">
                            <button
                                className={`flex items-center gap-2 font-bold py-3 px-6 rounded-full text-sm transition-all active:scale-95 cursor-pointer shadow-lg ${
                                    isFavorited
                                        ? 'bg-primary text-white shadow-primary/30 hover:bg-primary/90'
                                        : 'bg-gradient-to-r from-primary to-pink-400 text-white shadow-primary/25 hover:opacity-90'
                                }`}
                                onClick={handleFavorite}
                            >
                                <Heart size={16} className={isFavorited ? "fill-white" : ""} />
                                {isFavorited ? 'Difavoritkan' : 'Favorite'}
                            </button>
                            <button
                                className={`flex items-center gap-2 font-bold py-3 px-6 rounded-full text-sm shadow-sm transition-all active:scale-95 ${
                                    trailerKey
                                        ? 'bg-white dark:bg-white/8 text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-white/12 hover:bg-gray-50 dark:hover:bg-white/12 cursor-pointer'
                                        : 'bg-gray-100 dark:bg-white/5 text-gray-400 cursor-not-allowed'
                                }`}
                                disabled={!trailerKey}
                                onClick={() => setIsTrailerOpen(true)}
                            >
                                <PlayCircle size={16} /> Trailer
                            </button>
                            <button
                                className="flex items-center gap-2 bg-white dark:bg-white/8 text-gray-800 dark:text-gray-200 font-bold py-3 px-6 rounded-full text-sm shadow-sm border border-gray-200 dark:border-white/12 hover:bg-gray-50 dark:hover:bg-white/12 transition-all active:scale-95 cursor-pointer"
                                onClick={handleRatingClick}
                            >
                                <Star size={16} /> Beri Rating
                            </button>
                        </div>

                        {/* Synopsis Card */}
                        <div className="bg-white dark:bg-[#111118] rounded-[1.75rem] p-7 shadow-sm border border-pink-100/60 dark:border-white/8 relative overflow-hidden">
                            <div className="absolute -top-8 -right-8 w-32 h-32 bg-primary/10 rounded-full blur-2xl pointer-events-none" />
                            <div className="relative z-10">
                                <div className="flex items-center gap-2.5 mb-4">
                                    <div className="w-1 h-5 bg-gradient-to-b from-primary to-pink-400 rounded-full" />
                                    <h2 className="text-base font-black text-gray-800 dark:text-gray-100 tracking-wide uppercase">Synopsis</h2>
                                </div>
                                <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-sm">
                                    {drama.overview}
                                </p>
                            </div>
                        </div>

                        {/* User Reviews */}
                        <div>
                            <div className="flex items-center gap-2.5 mb-5">
                                <div className="w-1 h-5 bg-gradient-to-b from-primary to-pink-400 rounded-full" />
                                <h2 className="text-base font-black text-gray-800 dark:text-gray-100 tracking-wide uppercase">User Reviews</h2>
                                {dataServer.userReviews.length > 0 && (
                                    <span className="text-xs font-bold text-primary bg-primary/10 px-2.5 py-0.5 rounded-full ml-1">
                                        {dataServer.userReviews.length}
                                    </span>
                                )}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {dataServer.userReviews.length > 0 ? dataServer.userReviews.map(item => (
                                    <div key={item._id} className="bg-white dark:bg-[#111118] border border-pink-100/60 dark:border-white/8 rounded-[1.5rem] p-5 shadow-sm flex flex-col gap-3">
                                        {/* Header reviewer */}
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className="w-9 h-9 bg-gradient-to-br from-primary/20 to-pink-400/20 dark:from-primary/30 dark:to-pink-400/30 rounded-full flex items-center justify-center text-primary shrink-0">
                                                    <User size={15} />
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-sm text-gray-800 dark:text-gray-100 leading-tight">{item.userId.name}</h4>
                                                    <p className="text-[10px] text-gray-400 dark:text-gray-500">Reviewer</p>
                                                </div>
                                            </div>
                                            {/* Rating bintang visual */}
                                            <div className="flex items-center gap-1 bg-yellow-50 dark:bg-yellow-400/10 border border-yellow-200/60 dark:border-yellow-400/20 px-2.5 py-1 rounded-full">
                                                <Star size={11} className="fill-yellow-400 text-yellow-400" />
                                                <span className="text-xs font-black text-yellow-600 dark:text-yellow-400">{item.rating}</span>
                                            </div>
                                        </div>
                                        {/* Review text */}
                                        {item.review && (
                                            <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed italic line-clamp-4 border-t border-pink-50 dark:border-white/6 pt-3">
                                                &quot;{item.review}&quot;
                                            </p>
                                        )}
                                    </div>
                                )) : (
                                    <div className="col-span-2 text-center py-10 text-muted-foreground text-sm">
                                        Belum ada review untuk drama ini.
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            {isRatingModalOpen && (
                <RatingModal
                    isOpen={isRatingModalOpen}
                    onClose={() => setIsRatingModalOpen(false)}
                    dramaId={dramaId}
                    dramaGenres={drama.genres ? drama.genres.map(g => g.id) : []}
                    onSubmitSuccess={() => { loadDramaData(); showToast("Rating berhasil dikirim ⭐", "success") }}
                />
            )}

            {isTrailerOpen && (
                <TrailerModal
                    isOpen={isTrailerOpen}
                    onClose={() => setIsTrailerOpen(false)}
                    trailerKey={trailerKey}
                />
            )}

            {/* === TOAST === */}
            <Toast toast={toast} />
        </>
    )
}
