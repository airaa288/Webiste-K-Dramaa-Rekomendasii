import React, { useState } from 'react';
import { X, Star } from 'lucide-react';
import { server } from '@/utils/api';
import Toast from './toast';

export default function RatingModal({ isOpen, onClose, dramaId, dramaGenres, onSubmitSuccess, initialRating = 0, initialReview = '' }) {
    const [rating, setRating] = useState(initialRating);
    const [review, setReview] = useState(initialReview);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [toast, setToast] = useState(null);

    const showToast = (message, type = "warning") => {
        setToast({ message, type, id: Date.now() })
        setTimeout(() => setToast(null), 3000)
    }

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (rating === 0) {
            showToast("Silakan berikan rating minimal 1.", "warning")
            return;
        }

        setIsSubmitting(true);
        try {
            const res = await server('/api/rating', {
                method: 'POST',
                body: JSON.stringify({
                    dramaId: dramaId,
                    genreIds: dramaGenres,
                    rating: rating,
                    review: review
                })
            });

            if (res.success) {
                onSubmitSuccess();
                onClose();
            }
        } catch (error) {
            console.error("Gagal mengirim rating:", error);
            showToast("Terjadi kesalahan. Silakan coba lagi.", "error")
        } finally {
            setIsSubmitting(false);
        }
    };

    // Hitung persentase untuk track fill
    const pct = (rating / 10) * 100

    return (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <Toast toast={toast} />

            <div className="bg-white dark:bg-[#111118] w-full max-w-md rounded-[2rem] shadow-xl p-8 relative animate-in fade-in zoom-in duration-200 border border-pink-100/60 dark:border-white/8">

                <button
                    onClick={onClose}
                    className="absolute top-5 right-5 w-8 h-8 rounded-xl bg-pink-50 dark:bg-white/8 flex items-center justify-center text-gray-400 hover:text-primary hover:bg-pink-100 dark:hover:bg-white/15 transition-all"
                >
                    <X size={16} />
                </button>

                {/* Header */}
                <div className="text-center mb-7">
                    <div className="w-14 h-14 bg-gradient-to-br from-primary/20 to-pink-400/20 rounded-2xl flex items-center justify-center text-primary mx-auto mb-4">
                        <Star size={28} className="fill-current" />
                    </div>
                    <h2 className="text-xl font-black text-gray-900 dark:text-gray-100">Beri Rating & Ulasan</h2>
                    <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Bagaimana pendapatmu tentang drama ini?</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Slider Rating */}
                    <div>
                        <div className="flex justify-between items-center mb-3">
                            <label className="text-xs font-black text-gray-500 dark:text-gray-400 tracking-[0.15em] uppercase">Skor Rating</label>
                            <div className="flex items-center gap-1 bg-primary/10 px-3 py-1 rounded-full">
                                <Star size={12} className="fill-primary text-primary" />
                                <span className="text-base font-black text-primary">{rating}</span>
                                <span className="text-xs text-gray-400">/10</span>
                            </div>
                        </div>

                        {/* Custom slider */}
                        <div className="relative px-0.5">
                            <div className="relative h-2 rounded-full bg-pink-100 dark:bg-white/10 overflow-hidden">
                                <div
                                    className="absolute left-0 top-0 h-full rounded-full bg-gradient-to-r from-primary to-pink-400 transition-all duration-200"
                                    style={{ width: `${pct}%` }}
                                />
                            </div>
                            <input
                                type="range"
                                min="0"
                                max="10"
                                step="1"
                                value={rating}
                                onChange={(e) => setRating(Number(e.target.value))}
                                className="absolute -top-3 left-0 w-full opacity-0 cursor-pointer h-8 z-10"
                                style={{ margin: 0 }}
                            />
                            <div
                                className="absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-white border-2 border-primary shadow-md shadow-primary/30 pointer-events-none transition-all duration-200"
                                style={{ left: `calc(${pct}% - 8px)` }}
                            />
                        </div>

                        <div className="flex justify-between text-[10px] text-gray-400 dark:text-gray-500 mt-3 font-bold px-0.5">
                            {[0,1,2,3,4,5,6,7,8,9,10].map(n => (
                                <span key={n} className={rating >= n && n > 0 ? 'text-primary' : ''}>{n}</span>
                            ))}
                        </div>
                    </div>

                    {/* Textarea Review */}
                    <div>
                        <label className="text-xs font-black text-gray-500 dark:text-gray-400 tracking-[0.15em] uppercase block mb-2">
                            Ulasan Singkat <span className="text-gray-400 font-normal normal-case tracking-normal">(Opsional)</span>
                        </label>
                        <textarea
                            rows="4"
                            placeholder="Tuliskan pendapat, kritik, atau pujianmu di sini..."
                            value={review}
                            onChange={(e) => setReview(e.target.value)}
                            className="w-full bg-pink-50/60 dark:bg-white/5 border border-pink-100 dark:border-white/8 rounded-xl p-3.5 text-sm text-gray-700 dark:text-gray-200 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/30 transition-all resize-none"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full bg-gradient-to-r from-primary to-pink-400 hover:from-primary/90 hover:to-pink-400/90 text-white font-bold py-3.5 rounded-xl transition-all active:scale-95 shadow-lg shadow-primary/25 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isSubmitting ? "Mengirim..." : "Kirim Penilaian"}
                    </button>
                </form>
            </div>
        </div>
    );
}
