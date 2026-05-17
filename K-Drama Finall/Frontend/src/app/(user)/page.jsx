'use client'

import DramaCard from "@/components/drama-card";
import Pagination from "@/components/pagination";
import RatingFilter from "@/components/rating-filter";
import SearchBox from "@/components/search-box";
import TrailerModal from "@/components/trailer-modal";
import { Button } from "@/components/ui/button";
import { getBaseUrl, getDetailsDramaUrl, getEndpointDrama, getImageBaseUrl, searchDramaByTitle, server } from "@/utils/api";
import { useAuthStore } from "@/utils/auth";
import { useGenreStore } from "@/utils/genre";
import Toast from "@/components/toast";
import { Star } from "lucide-react";
import { useEffect, useState } from "react";

export default function Homepage() {
  const { isLoggedIn } = useAuthStore()
  const { genres } = useGenreStore()
  const [dramas, setDramas] = useState([])
  const [showAllGenres, setShowAllGenres] = useState(false)
  const [filterMode, setFilterMode] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedGenres, setSelectedGenres] = useState([])
  const [selectedRating, setSelectedRating] = useState(0)
  const [userRating, setUserRating] = useState(0)
  const [appliedUserRating, setAppliedUserRating] = useState(0)
  const [bannerDrama, setBannerDrama] = useState(null)
  const [trailerKey, setTrailerKey] = useState(null)
  const [isTrailerOpen, setIsTrailerOpen] = useState(false)
  const [toast, setToast] = useState(null)

  const showToast = (message, type = "warning") => {
    setToast({ message, type, id: Date.now() })
    setTimeout(() => setToast(null), 3000)
  }

  const displayedGenres = showAllGenres ? genres : genres.slice(0, 5)

  const itemPerPage = 6

  // dramas sudah difilter di handleApplyFilters (termasuk user score)
  // filteredDramas hanya untuk pagination — tidak perlu filter lagi
  const filteredDramas = dramas
  const totalPages = Math.ceil(filteredDramas.length / itemPerPage)
  const startIndex = (currentPage - 1) * itemPerPage
  const currentDramas = filteredDramas.slice(startIndex, startIndex + itemPerPage)

  const loadDramaList = async () => {
    try {
      const res = await fetch(`${getBaseUrl()}${getEndpointDrama()}`, {
        method: "GET",
        headers: { Accept: "application/json" },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(`Gagal load drama (${res.status})`);
      setDramas(data.results);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    const fetchBannerData = async () => {
      try {
        const trendRes = await fetch(
          `${getBaseUrl()}${getEndpointDrama()}&sort_by=popularity.desc&page=1`
        );
        const trendData = await trendRes.json();
        const topDrama = trendData.results[1];
        if (topDrama) {
          const detailRes = await fetch(`${getDetailsDramaUrl(topDrama.id)}`);
          const detailData = await detailRes.json();
          setBannerDrama(detailData);
          const officialTrailer = detailData.videos?.results?.find(
            (vid) => vid.site === "YouTube" && (vid.type === "Trailer" || vid.type === "Teaser")
          );
          if (officialTrailer) setTrailerKey(officialTrailer.key);
        }
      } catch (error) {
        console.error("Gagal mengambil data banner:", error);
      }
    };

    loadDramaList();
    fetchBannerData();
  }, []);

  const handleToggleGenre = (genreId) => {
    setSelectedGenres((prev) => {
      if (prev.includes(genreId)) {
        return prev.filter(id => id !== genreId)
      }
      else {
        return [...prev, genreId]
      }
    })
  }

  const handleApplyFilters = async () => {
    // Validasi: genre atau TMDB rating wajib diisi
    if (selectedGenres.length === 0 && selectedRating === 0) {
      showToast("Pilih minimal satu Genre atau TMDB Rating terlebih dahulu.", "warning")
      return
    }

    // Simpan user rating yang akan diterapkan
    const appliedUser = userRating
    setAppliedUserRating(appliedUser)

    if (isLoggedIn) {
      server('/api/activity', {
        method: 'POST',
        body: JSON.stringify({
          actionType: 'filter',
          selectedGenres: selectedGenres,
          selectedRating: selectedRating
        })
      }).catch(() => {})
    }

    let filteredUrl = getBaseUrl() + getEndpointDrama()

    if (selectedGenres.length > 0) {
      filteredUrl += `&with_genres=${selectedGenres.join("|")}`
    }

    if (selectedRating) {
      filteredUrl += `&vote_average.gte=${selectedRating}`
      filteredUrl += `&vote_count.gte=20`
    }

    try {
      const res = await fetch(filteredUrl)
      const data = await res.json()

      if (res.ok) {
        // Terapkan user score filter langsung di sini pakai nilai lokal
        const results = appliedUser > 0
          ? data.results.filter(d => d.vote_average >= appliedUser)
          : data.results

        setDramas(results)
        setFilterMode(true)
        setCurrentPage(1)
      } else {
        console.error("Gagal fetch: ", data)
      }
    }
    catch (error) {
      console.error("Error: ", error)
    }
  }

  const handleResetFilters = async () => {
    setSelectedGenres([])
    setSelectedRating(0)
    setUserRating(0)
    setAppliedUserRating(0)
    setFilterMode(false)
    setCurrentPage(1)
    await loadDramaList()
  }

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage)
  }

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      await loadDramaList()
      return
    }

    try {
      const res = await fetch(`${searchDramaByTitle(searchQuery)}`)
      const data = await res.json()

      const koreanDramas = (data.results || []).filter(drama => drama.original_language === "ko")
      setDramas(koreanDramas)
      setCurrentPage(1)
      setFilterMode(false) // Bug 14: reset filterMode saat search

      const isEmptyResult = koreanDramas.length === 0

      if (isLoggedIn) {
        const topResults = koreanDramas.slice(0, 3)
        const extraxtedGenres = topResults.flatMap(drama => drama.genre_ids)
        const uniqueGenres = [...new Set(extraxtedGenres)]

        server('/api/activity', {
          method: 'POST',
          body: JSON.stringify({
            actionType: 'search',
            searchQuery: searchQuery,
            selectedGenres: uniqueGenres,
            isEmptyResult: isEmptyResult
          })
        }).catch(() => {}) // fire-and-forget
      }
    }
    catch (error) {
      console.error("Error searching dramas:", error)
    }
  }

  if (!bannerDrama) return <div className="w-full h-[60vh] bg-pink-50 animate-pulse"></div>;

  const releaseYear = bannerDrama.first_air_date ? bannerDrama.first_air_date.substring(0, 4) : "N/A";

  const backdropUrl = `${getImageBaseUrl()}${bannerDrama.backdrop_path}`;

  return (
    <div className="relative">
      <Toast toast={toast} />
      {/* ===== SOFT CINEMATIC HERO BANNER ===== */}
      {bannerDrama ? (
        <div className="relative w-full h-[600px] overflow-hidden">

          {/* Full backdrop */}
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${backdropUrl})` }}
          />

          {/* Overlay rose gradient dari kiri — bukan hitam */}
          <div className="absolute inset-0 bg-gradient-to-r from-primary/80 via-primary/40 to-transparent" />
          {/* Overlay tipis atas-bawah untuk depth */}
          <div className="absolute inset-0 bg-gradient-to-b from-primary/20 via-transparent to-[#fdf5f7] dark:hidden" />
          <div className="absolute inset-0 bg-gradient-to-b from-primary/20 via-transparent to-[#0a0a0f] hidden dark:block" />

          {/* Decorative blur circles */}
          <div className="absolute -top-20 -left-20 w-80 h-80 bg-pink-300/20 rounded-full blur-[80px] pointer-events-none" />
          <div className="absolute bottom-0 left-1/3 w-60 h-60 bg-primary/15 rounded-full blur-[60px] pointer-events-none" />

          {/* Konten */}
          <div className="relative z-10 h-full container mx-auto px-8 flex items-center">
            <div className="max-w-[580px]">

              {/* Label */}
              <div className="flex items-center gap-2 mb-5">
                <div className="flex gap-1">
                  <span className="w-2 h-2 rounded-full bg-white/90" />
                  <span className="w-2 h-2 rounded-full bg-white/50" />
                  <span className="w-2 h-2 rounded-full bg-white/25" />
                </div>
                <span className="text-white/90 text-[10px] font-black tracking-[0.3em] uppercase">
                  Trending Sekarang
                </span>
              </div>

              {/* Judul */}
              <h1
                className="font-black text-white leading-[1.05] tracking-tight mb-4"
                style={{ fontSize: 'clamp(2.8rem, 5.5vw, 5rem)' }}
              >
                {bannerDrama.name}
              </h1>

              {/* Metadata */}
              <div className="flex items-center gap-2 mb-4 flex-wrap">
                <div className="flex items-center gap-1 bg-white/20 backdrop-blur-sm px-2.5 py-1 rounded-full">
                  <Star size={11} className="fill-yellow-300 text-yellow-300" />
                  <span className="text-white text-xs font-bold">{bannerDrama.vote_average.toFixed(1)}</span>
                </div>
                <span className="text-white/50 text-xs">•</span>
                <span className="text-white/80 text-xs font-medium">{releaseYear}</span>
                {bannerDrama.number_of_episodes && (
                  <>
                    <span className="text-white/50 text-xs">•</span>
                    <span className="text-white/80 text-xs font-medium">{bannerDrama.number_of_episodes} Eps</span>
                  </>
                )}
                <span className="text-white/50 text-xs">•</span>
                <div className="flex gap-1.5">
                  {bannerDrama.genres?.slice(0, 3).map((genre) => (
                    <span key={genre.id} className="text-white/80 text-xs font-medium bg-white/15 px-2 py-0.5 rounded-full">
                      {genre.name}
                    </span>
                  ))}
                </div>
              </div>

              {/* Synopsis */}
              <p className="text-white/75 text-sm leading-relaxed line-clamp-2 mb-8 max-w-[460px]">
                {bannerDrama.overview}
              </p>

              {/* Tombol */}
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setIsTrailerOpen(true)}
                  disabled={!trailerKey}
                  className={`flex items-center gap-2 px-7 py-3.5 rounded-full text-sm font-bold transition-all duration-200 active:scale-95 ${
                    trailerKey
                      ? 'bg-white text-primary hover:bg-white/90 shadow-xl shadow-primary/20 cursor-pointer'
                      : 'bg-white/20 text-white/40 cursor-not-allowed'
                  }`}
                >
                  <svg width="11" height="13" viewBox="0 0 11 13" fill="currentColor">
                    <path d="M1 1l9 5.5L1 12V1z"/>
                  </svg>
                  {trailerKey ? 'Tonton Trailer' : 'Trailer Tidak Tersedia'}
                </button>

                <button
                  onClick={() => document.getElementById('drama-list')?.scrollIntoView({ behavior: 'smooth' })}
                  className="px-7 py-3.5 rounded-full text-sm font-bold text-white bg-white/15 hover:bg-white/25 backdrop-blur-sm border border-white/30 transition-all duration-200 active:scale-95"
                >
                  Eksplor Drama
                </button>
              </div>

            </div>
          </div>

        </div>
      ) : (
        <div className="w-full h-[600px] bg-gradient-to-r from-primary/60 to-secondary animate-pulse" />
      )}

      <TrailerModal
        isOpen={isTrailerOpen}
        onClose={() => setIsTrailerOpen(false)}
        trailerKey={trailerKey}
      />

      {/* MAIN CONTENT */}
      <div id="drama-list" className="relative z-10 pt-8">
        <div className="container mx-auto px-8 py-12 flex gap-12">
          {/* SIDEBAR */}
          <div className="md:w-64 shrink-0 z-20 relative">
            <div className="bg-white/95 dark:bg-[#111118]/95 backdrop-blur-xl rounded-2xl border border-pink-100/80 dark:border-pink-900/30 shadow-xl shadow-pink-900/5 overflow-hidden">

              {/* Header sidebar */}
              <div className="px-6 py-5 border-b border-pink-50 dark:border-white/8">
                <h2 className="text-base font-black text-primary tracking-wide">Filter Drama</h2>
                <p className="text-xs text-muted-foreground mt-0.5">Sesuaikan pencarian kamu</p>
              </div>

              <div className="px-6 py-5 space-y-6">

                {/* Genre Filter */}
                <div>
                  <h3 className="text-[11px] font-black text-primary/70 tracking-[0.2em] uppercase mb-3">Genre</h3>
                  <div className="flex flex-col gap-2.5">
                    {displayedGenres.map((genre) => (
                      <label key={genre.id} className="flex items-center gap-3 cursor-pointer group">
                        <div className={`w-4 h-4 rounded-md border-2 flex items-center justify-center transition-all duration-150 shrink-0 ${
                          selectedGenres.includes(genre.id)
                            ? 'bg-primary border-primary'
                            : 'border-pink-200 dark:border-pink-800 group-hover:border-primary/50'
                        }`}>
                          {selectedGenres.includes(genre.id) && (
                            <svg width="8" height="6" viewBox="0 0 8 6" fill="none">
                              <path d="M1 3l2 2 4-4" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                          )}
                        </div>
                        <input
                          type="checkbox"
                          onChange={() => handleToggleGenre(genre.id)}
                          className="hidden"
                          checked={selectedGenres.includes(genre.id)}
                          readOnly
                        />
                        <span className={`text-sm font-medium transition-colors ${
                          selectedGenres.includes(genre.id) ? 'text-primary' : 'text-gray-600 dark:text-gray-400 group-hover:text-primary'
                        }`}>
                          {genre.name}
                        </span>
                      </label>
                    ))}
                    {genres.length > 5 && (
                      <button
                        className="text-left text-xs text-primary/70 font-bold mt-1 hover:text-primary transition-colors"
                        onClick={() => setShowAllGenres(!showAllGenres)}
                      >
                        {showAllGenres ? "↑ Lebih sedikit" : "↓ Lebih banyak"}
                      </button>
                    )}
                  </div>
                </div>

                {/* Divider */}
                <div className="h-px bg-pink-50 dark:bg-white/8" />

                {/* TMDB Rating */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-[11px] font-black text-primary/70 tracking-[0.2em] uppercase">TMDB Rating</h3>
                    <span className="flex items-center gap-1 text-[11px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                      {selectedRating === 0 ? 'Semua' : (
                        <>
                          <Star size={9} className="fill-primary text-primary" />
                          {selectedRating}+
                        </>
                      )}
                    </span>
                  </div>
                  <RatingFilter value={selectedRating} onChange={(newValue) => setSelectedRating(newValue)} />
                </div>

                {/* Divider */}
                <div className="h-px bg-pink-50 dark:bg-white/8" />

                {/* User Score */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-[11px] font-black text-primary/70 tracking-[0.2em] uppercase">User Score</h3>
                    <span className="flex items-center gap-1 text-[11px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                      {userRating === 0 ? 'Semua' : (
                        <>
                          <Star size={9} className="fill-primary text-primary" />
                          {userRating}+
                        </>
                      )}
                    </span>
                  </div>

                  {/* Lingkaran SVG + slider — versi original */}
                  <div className="flex items-center gap-4">
                    <div className="relative w-14 h-14 shrink-0">
                      <svg className="w-14 h-14 -rotate-90" viewBox="0 0 64 64">
                        <circle cx="32" cy="32" r="28" strokeWidth="5" fill="none" className="stroke-pink-100 dark:stroke-white/10" />
                        <circle
                          cx="32" cy="32" r="28" strokeWidth="5" fill="none"
                          strokeLinecap="round"
                          style={{
                            stroke: 'hsl(326, 65%, 41%)',
                            strokeDasharray: 2 * Math.PI * 28,
                            strokeDashoffset: 2 * Math.PI * 28 * (1 - (userRating * 10) / 100),
                            transition: 'stroke-dashoffset 0.3s ease'
                          }}
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-xs font-black text-primary">
                          {userRating * 10}<span className="text-[7px] align-top">%</span>
                        </span>
                      </div>
                    </div>
                    <div className="flex-1">
                      <div className="relative h-2 rounded-full bg-pink-100 dark:bg-white/10 overflow-hidden">
                        <div
                          className="absolute left-0 top-0 h-full rounded-full bg-gradient-to-r from-primary to-pink-400 transition-all duration-200"
                          style={{ width: `${(userRating / 10) * 100}%` }}
                        />
                      </div>
                      <div className="relative -mt-4">
                        <input
                          type="range"
                          min="0"
                          max="10"
                          value={userRating}
                          onChange={(e) => setUserRating(Number(e.target.value))}
                          className="w-full opacity-0 cursor-pointer h-8 absolute -top-1 left-0 z-10"
                        />
                        <div
                          className="absolute top-0 -translate-y-1/2 w-4 h-4 rounded-full bg-white border-2 border-primary shadow-md shadow-primary/30 pointer-events-none transition-all duration-200"
                          style={{ left: `calc(${(userRating / 10) * 100}% - 8px)` }}
                        />
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-primary/60 mt-1.5 font-medium">Min: {userRating}</p>
                </div>

              </div>

              {/* Tombol */}
              <div className="px-6 pb-6 space-y-2.5">
                <button
                  className="w-full bg-primary text-white py-3 rounded-xl text-sm font-bold hover:bg-primary/90 transition-all duration-200 active:scale-95 shadow-md shadow-primary/20"
                  onClick={handleApplyFilters}
                >
                  Terapkan Filter
                </button>
                <button
                  className="w-full bg-transparent border border-pink-200 dark:border-pink-800/50 text-primary/70 dark:text-primary/60 py-3 rounded-xl text-sm font-semibold hover:bg-pink-50 dark:hover:bg-pink-900/20 hover:text-primary transition-all duration-200 active:scale-95"
                  onClick={handleResetFilters}
                >
                  Reset
                </button>
              </div>

            </div>
          </div>
          {/* DRAMA LIST */}
          <div className="flex-1">
            {filterMode ? (
              <div className="md:flex items-center justify-between mb-8">
                <h2 className="text-3xl font-bold text-primary mb-2">Hasil Filter</h2>
                <SearchBox
                  onChange={(text) => setSearchQuery(text)}
                  value={searchQuery}
                  onSubmit={handleSearch}
                />
              </div>
            ) : <div className="mb-8">
              <h2 className="text-3xl font-bold text-primary mb-2">Eksplor K-Drama</h2>
              <p className="text-muted-foreground">Temukan kisah cinta, aksi, dan petualangan terbaik dari dunia drama Korea. Kurasi khusus untuk pengalaman menonton yang magis.</p>
            </div>}

            {/* Tabs & Search */}
            {!filterMode && (
              <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4 mb-8">
                {/*<div className="flex flex-wrap gap-2">
                  <button
                    className="px-6 py-2 bg-muted text-muted-foreground rounded-full text-sm hover:bg-secondary hover:text-primary">Untuk Kamu</button>
                  <button className="px-6 py-2 bg-muted text-muted-foreground  hover:bg-secondary hover:text-primary font-medium rounded-full text-sm transition-colors">Baru Rilis</button>
                  <button className="px-6 py-2 bg-muted text-muted-foreground hover:bg-secondary hover:text-primary font-medium rounded-full text-sm transition-colors">Terakhir Ditonton</button>
                  <button className="px-6 py-2 bg-muted text-muted-foreground hover:bg-secondary hover:text-primary font-medium rounded-full text-sm transition-colors">Trending</button>
                </div>*/}
                <div className="relative w-full xl:w-64">
                  <SearchBox
                    onChange={(text) => setSearchQuery(text)}
                    value={searchQuery}
                    onSubmit={handleSearch}
                  />
                </div>
              </div>
            )}

            {/* Drama Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {currentDramas.length > 0 ? currentDramas.map((drama) => (
                <DramaCard key={drama.id} drama={drama} appliedUserRating={appliedUserRating} />
              )) :
                <div className="min-h-screen flex flex-col items-center justify-center w-full col-span-full">
                  <p className="text-primary font-bold text-xl">Tidak ada drama yang sesuai</p>
                  <p className="text-primary/80 font-normal text-sm">Silakan pilih filter lain untuk menemukan drama lainnya</p>
                </div>}
            </div>
          </div>
        </div>

        <Pagination
          totalPages={totalPages}
          currentPage={currentPage}
          onPageChange={handlePageChange}
        />
      </div>
    </div >
  )
 }
