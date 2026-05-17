'use client'
import { useGenreStore } from "@/utils/genre"
import { useEffect } from "react"

export default function Background() {
    const fetchGenres = useGenreStore(state => state.fetchGenres)
    useEffect(() => {
        fetchGenres()
    }, [fetchGenres])

    return (
        <>
            <div className="fixed top-20 -left-40 bg-primary/20 w-125 h-125 rounded-full blur-[120px] pointer-events-none z-0" />
            <div className="fixed bottom-0 -right-40 bg-primary/20 w-125 h-125 rounded-full blur-[120px] pointer-events-none z-0" />
        </>
    )
}
