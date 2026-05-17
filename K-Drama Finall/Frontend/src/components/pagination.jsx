import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({ currentPage, totalPages, onPageChange }) {
    if (totalPages <= 1) return null

    // Bug 24: windowed pagination — tampilkan current ±2 + first/last
    const getPages = () => {
        const pages = []
        const delta = 2
        const left = Math.max(2, currentPage - delta)
        const right = Math.min(totalPages - 1, currentPage + delta)

        pages.push(1)
        if (left > 2) pages.push('...')
        for (let i = left; i <= right; i++) pages.push(i)
        if (right < totalPages - 1) pages.push('...')
        if (totalPages > 1) pages.push(totalPages)

        return pages
    }

    return (
        <div className="flex justify-center items-center gap-2 mt-12">
            <button
                className="w-10 h-10 flex items-center justify-center rounded-full text-muted-foreground hover:bg-white hover:text-primary transition-colors disabled:opacity-40"
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage === 1}
            >
                <ChevronLeft size={18} />
            </button>

            {getPages().map((page, i) =>
                page === '...' ? (
                    <span key={`ellipsis-${i}`} className="w-10 h-10 flex items-center justify-center text-muted-foreground text-sm">
                        …
                    </span>
                ) : (
                    <button
                        key={page}
                        onClick={() => onPageChange(page)}
                        className={`w-10 h-10 flex items-center justify-center rounded-full text-sm ${
                            currentPage === page
                                ? "bg-white text-primary font-bold shadow-sm border border-border"
                                : "text-muted-foreground hover:bg-white hover:text-primary font-medium transition-colors"
                        }`}
                    >
                        {page}
                    </button>
                )
            )}

            <button
                className="w-10 h-10 flex items-center justify-center rounded-full text-muted-foreground hover:bg-white hover:text-primary transition-colors disabled:opacity-40"
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
            >
                <ChevronRight size={18} />
            </button>
        </div>
    )
}
