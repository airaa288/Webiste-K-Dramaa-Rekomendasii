'use client'

import { server } from "@/utils/api";
import { useAuthStore } from "@/utils/auth";
import Toast from "@/components/toast";
import { Lock, Smile } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function FeedbackPage() {
    const { isLoggedIn, user } = useAuthStore()
    const [subject, setSubject] = useState("")
    const [message, setMessage] = useState("")
    const router = useRouter()

    // === TOAST STATE ===
    const [toast, setToast] = useState(null)

    const showToast = (message, type) => {
        setToast({ message, type, id: Date.now() })
        setTimeout(() => setToast(null), 3000)
    }

    const handleSubmit = async (e) => {
        if (e) e.preventDefault()
        if (!isLoggedIn) {
            showToast("Silakan login untuk kirim feedback", "warning")
            router.push("/login")
            return
        }


        // === VALIDASI FORM ===
        if (!subject.trim()) {
            showToast("Subjek belum diisi", "warning")
            return
        }
        if (!message.trim()) {
            showToast("Pesan masih kosong", "warning")
            return
        }

        try {
            const res = await server('/api/feedback', {
                method: 'POST',
                body: JSON.stringify({ subject, message })
            })
            showToast("Feedback berhasil dikirim 💖", "success")
            setSubject("")
            setMessage("")
        } catch (error) {
            showToast("Gagal mengirim feedback, coba lagi ya", "error")
        }
    }

    return (
        <>
            <Toast toast={toast} />

            <main className="relative z-10 min-h-[calc(100vh-80px)] flex flex-col items-center justify-center px-4 py-12 overflow-hidden">

                {/* ── HIASAN DEKORATIF — pakai primary color, works di light & dark ── */}

                {/* Blur glow kiri atas */}
                <div className="absolute -top-20 -left-20 w-72 h-72 bg-primary/30 rounded-full blur-[100px] pointer-events-none" />
                {/* Blur glow kanan bawah */}
                <div className="absolute -bottom-10 -right-10 w-64 h-64 bg-pink-400/25 rounded-full blur-[80px] pointer-events-none" />

                {/* Lingkaran outline besar — kanan atas */}
                <div className="absolute top-8 right-8 w-40 h-40 rounded-full border-2 border-primary/30 pointer-events-none hidden md:block" />
                <div className="absolute top-16 right-16 w-24 h-24 rounded-full border border-primary/20 pointer-events-none hidden md:block" />

                {/* Garis vertikal — kiri */}
                <div className="absolute left-12 top-1/3 w-px h-32 bg-gradient-to-b from-transparent via-primary/40 to-transparent pointer-events-none hidden lg:block" />
                <div className="absolute left-20 top-1/3 w-px h-20 bg-gradient-to-b from-transparent via-primary/25 to-transparent pointer-events-none hidden lg:block" />

                {/* Dot grid — pojok kiri bawah */}
                <div className="absolute bottom-16 left-8 grid grid-cols-4 gap-3 pointer-events-none hidden md:grid">
                    {[...Array(12)].map((_, i) => (
                        <div key={i} className="w-1.5 h-1.5 rounded-full bg-primary/35" />
                    ))}
                </div>

                {/* Dot grid — pojok kanan atas */}
                <div className="absolute top-12 right-32 grid grid-cols-3 gap-3 pointer-events-none hidden lg:grid">
                    {[...Array(9)].map((_, i) => (
                        <div key={i} className="w-1.5 h-1.5 rounded-full bg-primary/30" />
                    ))}
                </div>

                {/* Garis horizontal tipis — bawah */}
                <div className="absolute bottom-24 left-1/2 -translate-x-1/2 w-64 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent pointer-events-none" />
                <div className="w-full max-w-3xl relative">

                    {/* Header */}
                    <div className="text-center mb-10 px-4 relative z-10">
                        <h1 className="text-4xl md:text-5xl font-extrabold text-primary mb-4 tracking-tight">
                            Kritik & Saran
                        </h1>
                        <p className="text-primary/70 font-medium text-sm md:text-base max-w-lg mx-auto leading-relaxed">
                            Setiap masukan darimu adalah langkah kecil yang membantu saya membuat Website ini jadi lebih baik.
                        </p>
                    </div>

                    {/* Prompt login untuk non-login */}
                    {!isLoggedIn ? (
                        <div className="bg-white dark:bg-[#111118] rounded-[2rem] p-10 text-center shadow-xl border border-pink-100/60 dark:border-white/6 mb-8 relative z-10">
                            <p className="text-gray-600 dark:text-gray-400 mb-6">Silakan login terlebih dahulu untuk mengirim feedback.</p>
                            <a href="/login" className="inline-flex items-center gap-2 bg-gradient-to-r from-primary to-pink-400 text-white px-8 py-3 rounded-full font-bold shadow-lg shadow-primary/25 transition-all active:scale-95 hover:opacity-90">
                                Masuk Sekarang
                            </a>
                        </div>
                    ) : (
                        <div className="bg-white dark:bg-[#111118] rounded-[2rem] p-8 md:p-10 shadow-xl shadow-primary/8 border border-pink-100/60 dark:border-white/6 mb-8 relative z-10">
                        <form onSubmit={handleSubmit}>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                                {/* Input Nama */}
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 mb-2 ml-1 tracking-wide uppercase">Nama</label>
                                    <input
                                        type="text"
                                        value={user?.name || ""}
                                        readOnly
                                        disabled={isLoggedIn}
                                        placeholder="Masukkan username"
                                        className={`w-full bg-pink-50/60 dark:bg-white/5 border border-pink-100 dark:border-white/8 rounded-xl p-3.5 text-sm text-gray-600 dark:text-gray-300 placeholder:text-gray-400 focus:outline-none transition-all ${isLoggedIn ? "cursor-not-allowed opacity-70" : ""}`}
                                    />
                                </div>

                                {/* Input Email */}
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 mb-2 ml-1 tracking-wide uppercase">Email</label>
                                    <input
                                        type="email"
                                        value={user?.email || ""}
                                        readOnly
                                        disabled={isLoggedIn}
                                        placeholder="nama@email.com"
                                        className={`w-full bg-pink-50/60 dark:bg-white/5 border border-pink-100 dark:border-white/8 rounded-xl p-3.5 text-sm text-gray-600 dark:text-gray-300 placeholder:text-gray-400 focus:outline-none transition-all ${isLoggedIn ? "cursor-not-allowed opacity-70" : ""}`}
                                    />
                                </div>
                            </div>

                            {/* Input Subjek */}
                            <div className="mb-5">
                                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 mb-2 ml-1 tracking-wide uppercase">Subjek</label>
                                <input
                                    type="text"
                                    placeholder="Topik pesan Anda"
                                    className="w-full bg-pink-50/60 dark:bg-white/5 border border-pink-100 dark:border-white/8 rounded-xl p-3.5 text-sm text-gray-700 dark:text-gray-200 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 transition-all"
                                    onChange={(e) => setSubject(e.target.value)}
                                    value={subject}
                                />
                            </div>

                            {/* Input Pesan */}
                            <div className="mb-8">
                                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 mb-2 ml-1 tracking-wide uppercase">Pesan</label>
                                <textarea
                                    placeholder="Tuliskan kritik atau saran Anda di sini..."
                                    rows="5"
                                    className="w-full bg-pink-50/60 dark:bg-white/5 border border-pink-100 dark:border-white/8 rounded-xl p-3.5 text-sm text-gray-700 dark:text-gray-200 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 transition-all resize-none"
                                    onChange={(e) => setMessage(e.target.value)}
                                    value={message}
                                ></textarea>
                            </div>

                            {/* Tombol Kirim */}
                            <div className="flex flex-wrap gap-4">
                                <button
                                    type="submit"
                                    className="bg-gradient-to-r from-primary to-pink-400 hover:from-primary/90 hover:to-pink-400/90 text-white px-10 py-3.5 rounded-full font-bold shadow-lg shadow-primary/25 transition-all active:scale-95"
                                >
                                    Kirim Feedback
                                </button>
                            </div>
                        </form>
                        </div>
                    )}

                    {/* Footer Info */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 relative z-10">
                        <div className="bg-gradient-to-br from-[#da6da5] to-[#c6528c] rounded-[2rem] p-6 flex items-center gap-5 text-white shadow-lg shadow-primary/10 border border-white/10 cursor-default">
                            <div className="w-12 h-12 rounded-full border border-white/30 flex items-center justify-center shrink-0 bg-white/5 backdrop-blur-sm">
                                <Smile size={20} className="text-white/90" />
                            </div>
                            <div>
                                <h3 className="font-bold text-base leading-tight mb-1 drop-shadow-sm">Respon Cepat</h3>
                                <p className="text-xs text-white/80">Kami meninjau masukan dalam 24 jam.</p>
                            </div>
                        </div>
                        <div className="bg-gradient-to-br from-[#da6da5] to-[#c6528c] rounded-[2rem] p-6 flex items-center gap-5 text-white shadow-lg shadow-primary/10 border border-white/10 cursor-default">
                            <div className="w-12 h-12 rounded-full border border-white/30 flex items-center justify-center shrink-0 bg-white/5 backdrop-blur-sm">
                                <Lock size={20} className="text-white/90" />
                            </div>
                            <div>
                                <h3 className="font-bold text-base leading-tight mb-1 drop-shadow-sm">Privasi Terjaga</h3>
                                <p className="text-xs text-white/80">Data Anda aman bersama curator kami.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </>
    )
}