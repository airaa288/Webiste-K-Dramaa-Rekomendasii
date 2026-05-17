"use client"
import { Star, Edit2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuthStore } from "@/utils/auth";
import { useEffect, useState } from "react";
import formatDate from "@/utils/formatDate";
import { getDetailsDramaUrl, server } from "@/utils/api";
import DramaCard from "@/components/drama-card";
import { useGenreStore } from "@/utils/genre";
import EditProfileModal from "@/components/edit-profile-modal";
import RatingModal from "@/components/rating-modal";

export default function UserProfile() {
    const { user, isLoggedIn } = useAuthStore()
    const [isMounted, setIsMounted] = useState(false)
    const [favoriteDramas, setFavoriteDramas] = useState([])
    const [recentRatings, setRecentRatings] = useState([])
    const [topGenres, setTopGenres] = useState([])
    const [recentSearches, setRecentSearches] = useState([])
    const [isEditModalOpen, setIsEditModalOpen] = useState(false)
    const [avatar, setAvatar] = useState(null)
    const [selectedEditRating, setSelectedEditRating] = useState(null)
    const [isEditRatingModalOpen, setIsEditRatingModalOpen] = useState(false)

    const { getGenreName } = useGenreStore()
    const handleUploadAvatar = (e) => {
        const file = e.target.files[0]
        if (!file) return
        const reader = new FileReader()
        reader.onloadend = () => {
            const base64 = reader.result
            localStorage.setItem("user-avatar", base64)
            setAvatar(base64)
        }
        reader.readAsDataURL(file)
    }

    useEffect(() => {
        const timer = setTimeout(() => {
            setIsMounted(true)
            const savedAvatar = localStorage.getItem("user-avatar")
            if (savedAvatar) {
                setAvatar(savedAvatar)
            } else if (user?.avatar) {
                setAvatar(user.avatar)
            }
        }, 0);
        return () => clearTimeout(timer);
    }, [])

    useEffect(() => {
        // Bug 4: jangan fetch kalau belum login
        if (!isLoggedIn) return

        async function fetchFavorites() {
            try {
                const favoriteIds = await server('/api/me/favorites')
                const ids = favoriteIds.data
                if (!ids || ids.length === 0) { setFavoriteDramas([]); return }
                const dramaDetails = await Promise.all(
                    ids.map(async (id) => {
                        try {
                            const res = await fetch(`${getDetailsDramaUrl(id)}`)
                            const data = await res.json()
                            return { ...data, genre_ids: data.genres?.map(g => g.id) || [] }
                        } catch { return null }
                    })
                )
                setFavoriteDramas(dramaDetails.filter(d => d !== null))
            } catch (error) { console.error(error.message) }
        }

        async function fetchRatings() {
            try {
                const ratingUser = await server('/api/me/ratings')
                const rawData = await Promise.all(
                    ratingUser.data.map(async (item) => {
                        try {
                            const resDramas = await fetch(`${getDetailsDramaUrl(item.dramaId)}`)
                            const resJson = await resDramas.json()
                            return { ...resJson, _rawDate: item.createdAt, createdAt: formatDate(item.createdAt), rating: item.rating, review: item.review, isEdited: item.isEdited }
                        } catch (error) {
                            console.error(`Gagal mengambil data TMDB untuk ID ${item.dramaId}`);
                            return null;
                        }
                    })
                )
                const cleanData = rawData.filter(item => item !== null)
                const sortedData = cleanData.sort((a, b) => new Date(b._rawDate) - new Date(a._rawDate)).slice(0, 10)
                setRecentRatings(sortedData)
            } catch (error) { console.error(error.message) }
        }

        async function fetchGenre() {
            try {
                const genreIdsRes = await server('/api/me/topgenres')
                const genreIds = genreIdsRes.data
                const genreNames = genreIds.map(id => getGenreName(id)).filter(name => name && name !== "Other")
                setTopGenres(genreNames)
            } catch (error) { console.error(error.message) }
        }

        async function fetchRecentSearches() {
            try {
                const res = await server('/api/recent-searches')
                setRecentSearches(res.data.slice(0, 6))
            } catch (error) { console.error(error.message) }
        }

        fetchRatings()
        fetchFavorites()
        fetchGenre()
        fetchRecentSearches()
    }, [isLoggedIn, getGenreName])

    const handleRemoveFavorite = async (dramaId) => {
        try {
            await server('/api/favorite', {
                method: 'POST',
                body: JSON.stringify({ dramaId, genreIds: [] }) // the backend toggle removes it
            });
            setFavoriteDramas(prev => prev.filter(d => d.id !== dramaId));
        } catch (error) {
            console.error("Gagal menghapus favorite:", error);
        }
    };

    const handleEditRating = (item) => {
        setSelectedEditRating(item);
        setIsEditRatingModalOpen(true);
    };

    const handleRatingSubmitSuccess = () => {
        // Re-fetch ratings to get the updated values
        const fetchRatings = async () => {
            try {
                const ratingUser = await server('/api/me/ratings')
                const rawData = await Promise.all(
                    ratingUser.data.map(async (item) => {
                        try {
                            const resDramas = await fetch(`${getDetailsDramaUrl(item.dramaId)}`)
                            const resJson = await resDramas.json()
                            return { ...resJson, _rawDate: item.createdAt, createdAt: formatDate(item.createdAt), rating: item.rating, review: item.review, isEdited: item.isEdited }
                        } catch (error) {
                            return null;
                        }
                    })
                )
                const cleanData = rawData.filter(item => item !== null)
                const sortedData = cleanData.sort((a, b) => new Date(b._rawDate) - new Date(a._rawDate)).slice(0, 10)
                setRecentRatings(sortedData)
            } catch (error) { console.error(error.message) }
        };
        fetchRatings();
    };

    if (!isMounted) {
        return <div className="min-h-screen flex items-center justify-center bg-transparent">Loading profile...</div>;
    }

    if (!isLoggedIn || !user) {
        return <div className="min-h-screen flex flex-col items-center justify-center">
            <p>Silakan login untuk melihat profil.</p>
        </div>;
    }

    return (
        <>
            <main className="max-w-6xl mx-auto px-4 pt-10 pb-16">

                {/* PROFILE HEADER - TWITTER STYLE */}
                <div className="bg-white/70 dark:bg-white/5 backdrop-blur-2xl rounded-3xl shadow-[0_8px_32px_rgba(194,43,120,0.05)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.3)] border border-pink-100/80 dark:border-white/10 mb-10 overflow-hidden">
                    {/* BANNER */}
                    <div className="h-32 md:h-48 w-full relative overflow-hidden bg-pink-100 dark:bg-[#1a1a24]">
                        <img 
                            src="/banner.jpg" 
                            alt="Profile Banner" 
                            className="w-full h-full object-cover opacity-90 dark:opacity-70"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"></div>
                    </div>

                    {/* PROFILE CONTENT */}
                    <div className="px-6 md:px-10 pb-8 relative">
                        {/* AVATAR & EDIT BUTTON ROW */}
                        <div className="flex justify-between items-end mb-4">
                            <div className="relative w-28 h-28 md:w-36 md:h-36 shrink-0 group -mt-14 md:-mt-16 z-10">
                                <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-pink-300 to-purple-300 p-1 shadow-xl">
                                    <div className="w-full h-full bg-white dark:bg-[#111118] rounded-full overflow-hidden border-4 border-white dark:border-[#111118] flex items-center justify-center">
                                        {avatar ? (
                                            <img src={avatar} alt="Profile Avatar" className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full bg-gradient-to-br from-primary to-pink-400 flex items-center justify-center text-white font-black text-4xl">
                                                {user?.name?.charAt(0)?.toUpperCase() || "U"}
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <input type="file" accept="image/*" id="upload-avatar" className="hidden" onChange={handleUploadAvatar} />
                                <label htmlFor="upload-avatar" className="absolute bottom-2 right-2 bg-primary text-white p-2 rounded-full cursor-pointer shadow-md hover:bg-primary/80 transition-transform hover:scale-105">
                                    <Edit2 size={14} />
                                </label>
                            </div>

                            <Button variant="outline" className="rounded-full border-pink-200 dark:border-white/10 text-pink-600 dark:text-gray-200 hover:bg-pink-50 dark:hover:bg-white/10 transition-all h-9 px-6 font-semibold shadow-sm" onClick={() => setIsEditModalOpen(true)}>
                                <Edit2 size={14} className="mr-2" /> Edit Profil
                            </Button>
                        </div>

                        {/* INFO SECTION */}
                        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                            <div className="flex-1">
                                <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 dark:text-gray-100 mb-1">
                                    Halo, {user?.name.split(' ')[0]}! Cari rekomendasi drama apa hari ini?
                                </h1>
                                <p className="text-sm text-pink-500 font-medium mb-4">{user?.email} • Bergabung sejak {formatDate(user?.joinAt) || "—"}</p>
                                
                                <p className="text-gray-600 dark:text-gray-300 text-sm md:text-base leading-relaxed max-w-3xl mb-5">
                                    {user?.bio || "Belum ada bio. Ceritakan sedikit tentang selera drama Anda!"}
                                </p>
                                
                                {/* GENRES */}
                                {topGenres.length > 0 && (
                                    <div className="flex flex-wrap items-center gap-2 mb-6">
                                        <span className="text-xs font-bold text-gray-400 uppercase tracking-wider mr-2">Top Genres:</span>
                                        {topGenres.map((genre, i) => (
                                            <Badge key={i} className="bg-pink-50 dark:bg-white/5 text-pink-600 dark:text-pink-300 border-pink-100 dark:border-white/10 px-3 py-1 font-semibold">{genre}</Badge>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* QUICK STATS */}
                            <div className="flex md:flex-col gap-3 shrink-0">
                                <div className="bg-pink-50/50 dark:bg-white/5 rounded-2xl p-4 flex-1 md:w-36 border border-pink-100/50 dark:border-white/5 text-center shadow-sm">
                                    <div className="text-3xl font-black text-primary mb-0.5">{favoriteDramas.length}</div>
                                    <div className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest">Favorit</div>
                                </div>
                                <div className="bg-pink-50/50 dark:bg-white/5 rounded-2xl p-4 flex-1 md:w-36 border border-pink-100/50 dark:border-white/5 text-center shadow-sm">
                                    <div className="text-3xl font-black text-primary mb-0.5">{recentRatings.length}</div>
                                    <div className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest">Ulasan</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <EditProfileModal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} currentName={user?.name} currentBio={user?.bio} />

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-10">
                        <section>
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">My Favorites</h2>
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 md:gap-6">
                                {favoriteDramas.length > 0 ? favoriteDramas.map((drama) => (
                                    <DramaCard 
                                      key={drama.id} 
                                      drama={drama} 
                                      showRemoveFavorite={true}
                                      onRemoveFavorite={handleRemoveFavorite}
                                    />
                                )) : <div className="text-sm text-muted-foreground">Belum ada drama yang difavoritkan.</div>}
                            </div>
                        </section>

                        <section>
                            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6">Recent Reviews</h2>
                            <div className="space-y-4">
                                {(() => {
                                    const withReviews = recentRatings.filter(item => item.review !== "")
                                    if (recentRatings.length === 0 || withReviews.length === 0) {
                                        return <div className="text-sm text-muted-foreground">Belum ada drama yang direview.</div>
                                    }
                                    return withReviews.map((item) => (
                                        <div key={item.id} className="bg-white/70 dark:bg-white/5 backdrop-blur-xl rounded-3xl p-6 shadow-sm hover:shadow-md border border-pink-50 dark:border-white/10 transition-all duration-300 relative group hover:-translate-y-1">
                                            <button 
                                                onClick={() => handleEditRating(item)}
                                                className="absolute top-5 right-5 text-gray-400 hover:text-primary transition-colors bg-white dark:bg-white/10 shadow-sm p-2 rounded-xl opacity-0 group-hover:opacity-100 scale-95 group-hover:scale-100 duration-200"
                                                title="Edit Ulasan"
                                            >
                                                <Edit2 size={14} />
                                            </button>
                                            <div className="flex justify-between items-center mb-4 pr-10">
                                                <h3 className="font-bold text-lg text-gray-800 dark:text-gray-100 group-hover:text-primary transition-colors">{item.name}</h3>
                                                <div className="flex flex-col items-end">
                                                    <div className="flex bg-primary/10 px-2 py-1 rounded-lg text-primary font-bold text-sm items-center gap-1.5">{item.rating} <Star size={14} className="fill-current" /></div>
                                                    {item.isEdited && <span className="text-[10px] text-gray-400 font-medium mt-1 italic">(Diubah)</span>}
                                                </div>
                                            </div>
                                            <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed italic">&quot;{item.review}&quot;</p>
                                        </div>
                                    ))
                                })()}
                            </div>
                        </section>
                    </div>

                    <div className="space-y-8">
                        <section className="bg-white/70 dark:bg-white/5 backdrop-blur-2xl rounded-3xl p-6 shadow-sm border border-pink-100 dark:border-white/10">
                            <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-6">Recent Ratings</h2>
                            <div className="space-y-5">
                                {recentRatings.length === 0 ? (
                                    <div className="text-sm text-muted-foreground">Kamu belum memberi rating</div>
                                ) : recentRatings.map((drama) => (
                                    <div key={drama.id} className="flex justify-between items-center border-b border-pink-100/50 dark:border-white/8 pb-3 last:border-0 last:pb-0 group relative">
                                        <div>
                                            <h4 className="font-bold text-sm text-gray-900 dark:text-gray-100 pr-8">{drama.name}</h4>
                                            <p className="text-xs text-gray-500 dark:text-gray-500 mt-0.5 flex items-center gap-1">
                                                {drama.createdAt} {drama.isEdited && <span className="italic text-[9px] text-gray-400 font-medium">(Diubah)</span>}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div className="flex items-center gap-1 font-bold text-pink-700 text-sm bg-pink-50 dark:bg-pink-900/20 px-2.5 py-1 rounded-lg">
                                                {drama.rating} <Star size={12} className="fill-current" />
                                            </div>
                                            <button 
                                                onClick={() => handleEditRating(drama)}
                                                className="text-gray-400 hover:text-primary transition-colors bg-pink-50/50 dark:bg-white/5 p-1.5 rounded-lg opacity-0 group-hover:opacity-100"
                                                title="Edit Rating"
                                            >
                                                <Edit2 size={13} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>

                        <section className="bg-white/70 dark:bg-white/5 backdrop-blur-2xl rounded-3xl p-6 shadow-sm border border-pink-100 dark:border-white/10">
                            <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-6">Recently Searched</h2>
                            <div className="flex flex-wrap gap-2">
                                {recentSearches.map((item, i) => (
                                    <span key={i} className="bg-white dark:bg-[#1a1a24] border border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-400 text-xs font-medium px-4 py-2 rounded-full shadow-sm">
                                        {item.searchQuery}
                                    </span>
                                ))}
                            </div>
                        </section>
                    </div>
                </div>
            </main>

            {isEditRatingModalOpen && selectedEditRating && (
                <RatingModal
                    isOpen={isEditRatingModalOpen}
                    onClose={() => {
                        setIsEditRatingModalOpen(false);
                        setSelectedEditRating(null);
                    }}
                    dramaId={selectedEditRating.id}
                    dramaGenres={selectedEditRating.genre_ids || []}
                    initialRating={selectedEditRating.rating}
                    initialReview={selectedEditRating.review}
                    onSubmitSuccess={handleRatingSubmitSuccess}
                />
            )}
        </>
    );
}
