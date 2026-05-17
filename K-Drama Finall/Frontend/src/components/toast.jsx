'use client'

import { AlertCircle, CheckCircle2, Info } from "lucide-react"

const icons = {
    success: <CheckCircle2 size={16} className="shrink-0" />,
    error: <AlertCircle size={16} className="shrink-0" />,
    warning: <Info size={16} className="shrink-0" />,
}

const styles = {
    success: "bg-white dark:bg-[#111118] border-primary/30 text-primary shadow-lg shadow-primary/10",
    error:   "bg-white dark:bg-[#111118] border-red-300/50 text-red-500 shadow-lg shadow-red-500/10",
    warning: "bg-white dark:bg-[#111118] border-yellow-300/50 text-yellow-600 dark:text-yellow-400 shadow-lg shadow-yellow-500/10",
}

export default function Toast({ toast }) {
    if (!toast) return null

    return (
        <div
            key={toast.id}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-[9999] animate-in fade-in slide-in-from-top-4 duration-300"
        >
            <div className={`flex items-center gap-3 px-5 py-3.5 rounded-2xl border backdrop-blur-xl font-semibold text-sm ${styles[toast.type] || styles.success}`}>
                {icons[toast.type] || icons.success}
                <span>{toast.message}</span>
            </div>
        </div>
    )
}
