'use client'

import { Star, X } from "lucide-react";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import Link from "next/link";
import { getImageBaseUrl, server } from "@/utils/api";
import { useGenreStore } from "@/utils/genre";
import { useEffect, useState } from "react";

export default function DramaCard({ drama, appliedUserRating, showRemoveFavorite = false, onRemoveFavorite }) {
  const { getGenreName } = useGenreStore();
  const [rating, setRating] = useState(0);

  const isBelowUserFilter =
    appliedUserRating > 0 &&
    rating &&
    Number(rating) < appliedUserRating;

  const isNoUserScore =
    appliedUserRating > 0 &&
    (!rating || rating == 0);

  useEffect(() => {
    const calculateRating = async () => {
      try {
        const res = await server(
          `/api/details/${drama.id}/${drama.vote_average}`
        );
        setRating(res.data.combinedScore.toFixed(1));
      } catch (error) {
        console.error(error.message);
      }
    };
    calculateRating();
  }, [drama.id, drama.vote_average]);

  return (
    <div className="dramaCard-root group">
      <Link href={`/details/${drama.id}`} className={`dramaCard-card relative ${isBelowUserFilter ? "opacity-60" : ""}`}>

        {/* MEDIA */}
        <div className="dramaCard-media">
          {showRemoveFavorite && (
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (onRemoveFavorite) onRemoveFavorite(drama.id);
              }}
              className="absolute top-10 right-2 w-7 h-7 bg-black/60 hover:bg-primary text-white rounded-full flex items-center justify-center z-20 backdrop-blur-md transition-all shadow-md"
              title="Hapus dari Favorite"
            >
              <X size={14} />
            </button>
          )}
          <div className="absolute top-2 px-2 w-full flex items-center justify-between z-10">

            {/* TMDB */}
            <div className="flex items-center text-xs font-semibold gap-1 bg-white/90 dark:bg-[#1a1a24]/90 rounded-full px-2 py-0.5 shadow-sm">
              TMDB:
              <Star size={11} className="fill-primary text-primary" />
              {drama.vote_average.toFixed(1)}
            </div>

            {/* USER SCORE */}
            <div className="flex items-center gap-1 bg-pink-50/90 dark:bg-pink-900/30 backdrop-blur-md rounded-full px-2 py-0.5 shadow-sm border border-pink-200 dark:border-pink-800">
              <span className="text-[10px] font-medium text-black dark:text-gray-200 tracking-wide">
                User
              </span>
              <div className="flex items-center gap-0.5">
                <Star size={11} className="fill-pink-500 text-pink-500" />
                <span className="text-xs font-semibold text-pink-600 dark:text-pink-400">
                  {rating || "-"}
                </span>
              </div>
            </div>

          </div>

          <img
            src={`${getImageBaseUrl()}${drama.poster_path}`}
            alt={drama.name}
            className="dramaCard-img group-hover:scale-105 transition-transform duration-700 ease-out"
          />
        </div>

        {/* BODY */}
        <div className="dramaCard-body">

          {/* STATUS - UPGRADED PINK STYLE */}
          {isBelowUserFilter && (
            <span className="text-xs bg-pink-100 dark:bg-pink-500/20 text-pink-600 dark:text-pink-400 px-2 py-0.5 rounded-full inline-block font-medium">
              Tidak sesuai filter
            </span>
          )}

          {isNoUserScore && (
            <span className="text-xs bg-pink-200 dark:bg-pink-600/20 text-pink-700 dark:text-pink-300 px-2 py-0.5 rounded-full inline-block font-medium">
              Tanpa rating user
            </span>
          )}

          {/* TITLE */}
          <h3 className="dramaCard-title truncate">
            {drama.name}
          </h3>

          {/* OVERVIEW */}
          <p className="text-xs text-muted-foreground line-clamp-2">
            {drama.overview}
          </p>

          {/* GENRE */}
          <div className="flex flex-col gap-1 items-center mt-auto pt-2">

            <div className="flex items-center gap-1 flex-wrap justify-center">
              {drama.genre_ids.slice(0, 2).map((id) => (
                <Badge
                  key={id}
                  className="text-primary font-semibold text-[10px] px-2 py-0.5"
                  variant="secondary"
                >
                  {getGenreName(id)}
                </Badge>
              ))}
            </div>

            <Button variant="ghost" className="h-7 px-3 text-xs mt-1 bg-pink-50/50 hover:bg-pink-100 dark:bg-white/5 dark:hover:bg-white/10 group-hover:bg-pink-100 dark:group-hover:bg-white/10 transition-colors pointer-events-none">
              <span className="text-primary dark:text-pink-300 font-semibold">
                View Details
              </span>
            </Button>

          </div>

        </div>
      </Link>
    </div>
  );
}