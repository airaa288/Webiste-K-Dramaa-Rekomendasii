'use client'

import DramaCard from "@/components/drama-card";
import { getBaseUrl, getEndpointDrama, server } from "@/utils/api";
import { useAuthStore } from "@/utils/auth";
import { useGenreStore } from "@/utils/genre";
import { Compass, Popcorn } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function MyPikns() {
    const [isLoading, setIsLoading] = useState(true)
    const [myGenres, setMyGenres] = useState([])
    const [allFilteredDramas, setAllFilteredDramas] = useState([]);
    const [visibleCount, setVisibleCount] = useState(10);
    const [tmdbPage, setTmdbPage] = useState(1);
    const [searchProfile, setSearchProfile] = useState(null);
    const [isLoadingMore, setIsLoadingMore] = useState(false);

    const { getGenreName } = useGenreStore()
    const { isLoggedIn } = useAuthStore()
    const router = useRouter()

    useEffect(() => {
        // Bug 12: redirect ke login kalau belum login
        if (!isLoggedIn) {
            router.replace('/login')
            return
        }

        async function fetchInitialData() {
            try {
                const dbData = await server('/api/recommendations')
                const profile = dbData.profile
                setSearchProfile(profile)
                setMyGenres(profile.topGenres)

                const filteredDramas = await fetchTmdbDramas(1, profile)

                setAllFilteredDramas(filteredDramas)
                setVisibleCount(10)
                setTmdbPage(1)
            }
            catch (error) {
                console.error("Gagal load My Recommendations:", error);
            } finally {
                setIsLoading(false)
            }
        }

        fetchInitialData()
    }, [isLoggedIn, router])

    const fetchTmdbDramas = async (pageToFetch, profileData) => {
        const { topGenres, excludedIds } = profileData;

        let url = `${getBaseUrl()}${getEndpointDrama()}&page=${pageToFetch}`;

        if (topGenres && topGenres.length > 0) {
            url += `&with_genres=${topGenres.join("|")}&sort_by=popularity.desc&vote_count.gte=20`;

            const tmdbRes = await fetch(url);
            const tmdbData = await tmdbRes.json();

            let results = tmdbData.results.filter(drama => !excludedIds.includes(drama.id));
            
            // Acak (shuffle) urutan drama agar bervariasi setiap kali dimuat
            results = results.sort(() => Math.random() - 0.5);

            return results;
        } else {
            return []
        }
    };

    const handleLoadMore = async () => {
        if (visibleCount + 10 <= allFilteredDramas.length) {
            setVisibleCount(prev => prev + 10);
            return;
        }

        setIsLoadingMore(true);
        try {
            const nextPage = tmdbPage + 1;
            const newFilteredDramas = await fetchTmdbDramas(nextPage, searchProfile);

            setAllFilteredDramas(prev => {
                const existingIds = new Set(prev.map(d => d.id));
                const uniqueNewDramas = newFilteredDramas.filter(d => !existingIds.has(d.id));
                return [...prev, ...uniqueNewDramas];
            });

            setTmdbPage(nextPage);
            setVisibleCount(prev => prev + 10);
        } catch (error) {
            console.error("Gagal mengambil data tambahan dari TMDB", error);
        } finally {
            setIsLoadingMore(false);
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p className="text-primary font-bold text-xl">Sedang memuat data...</p>
            </div>
        );
    }

    return (
        <>
            <main className="relative z-10 container mx-auto px-4 md:px-8 py-10 min-h-[calc(100vh-80px)]">
                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-10">
                    <div className="flex flex-col gap-4">
                        <h1 className="text-4xl md:text-5xl font-extrabold text-[#a63070] dark:text-pink-400 tracking-tight drop-shadow-sm">
                            K-Drama For You
                        </h1>
                        <p className="text-muted-foreground text-lg font-normal">
                            Rekomendasi drama berdasarkan preferensimu.
                        </p>
                    </div>

                    <div className="flex w-full lg:w-fit lg:flex-col lg:items-start items-center justify-between gap-4">
                        <div>
                            <h3 className="text-primary font-bold text-lg">{myGenres.length > 0 ? "My Top 3 Genres:" : ""}</h3>
                            <div className="flex items-center justify-between gap-2">
                                {myGenres && (myGenres.map((genre, i) => (
                                    <div
                                        key={i}
                                        className="bg-primary text-white font-semibold tracking-wide px-3 py-1 text-xs rounded-full shadow-sm"
                                    >
                                        {`${getGenreName(genre)}`}
                                    </div>
                                )))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* --- GRID CARDS SECTION --- */}
                {allFilteredDramas.length === 0 ? (
                    <div className="flex-1 flex flex-col items-center justify-center w-full py-10">
                        <div className="bg-white/70 dark:bg-white/5 backdrop-blur-2xl rounded-[2.5rem] p-10 md:p-16 text-center max-w-2xl w-full mx-auto shadow-xl shadow-primary/5 dark:shadow-none border border-pink-100 dark:border-white/10 flex flex-col items-center animate-in fade-in zoom-in duration-500">
                            <div className="w-28 h-28 bg-pink-50 dark:bg-primary/20 rounded-full flex items-center justify-center mb-8 shadow-inner border-4 border-white dark:border-[#1a1a24]">
                                <Popcorn size={56} className="text-[#ff66a3] dark:text-pink-300 opacity-80 drop-shadow-sm" />
                            </div>
                            <h2 className="text-3xl font-extrabold text-gray-800 dark:text-gray-100 mb-4 tracking-tight">
                                Daftar Recommendations Masih Kosong
                            </h2>
                            <p className="text-gray-500 dark:text-gray-400 mb-10 max-w-md mx-auto leading-relaxed">
                                Kamu belum melakukan aktivitas apapun. Yuk, mulai jelajahi dunia K-Drama dan berikan favorit, rating, dan eksplorasi agar dapat menampilkan rekomendasi drama yang cocok untukmu!
                            </p>
                            <Link
                                href="/"
                                className="flex items-center gap-3 bg-gradient-to-r from-[#d9468f] to-[#e85a9f] hover:from-[#c23b7e] hover:to-[#d9468f] text-white px-10 py-4 rounded-full font-bold shadow-lg shadow-primary/30 transition-all active:scale-95 text-lg"
                            >
                                <Compass size={22} />
                                Mulai Eksplorasi
                            </Link>

                        </div>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                        {allFilteredDramas.slice(0, visibleCount).map((drama) => (
                            <DramaCard
                                key={drama.id}
                                drama={drama} />
                        ))}
                    </div>
                )}

                {allFilteredDramas.length > 0 && (
                    <div className="flex justify-center mt-12">
                        <button
                            onClick={handleLoadMore}
                            disabled={isLoadingMore}
                            className="bg-secondary text-primary font-bold px-8 py-3 rounded-full hover:bg-primary hover:text-white transition-all disabled:opacity-50"
                        >
                            {isLoadingMore ? "Memuat Data..." : "Load More"}
                        </button>
                    </div>
                )}
            </main>
        </>
    )
}