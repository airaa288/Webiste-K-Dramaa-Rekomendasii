'use client'

import { Star } from 'lucide-react';

export default function RatingFilter({ value = 0, onChange }) {
    // Hitung persentase untuk track fill
    const pct = (value / 10) * 100

    return (
        <div>
            {/* Slider track custom */}
            <div className="relative px-0.5">
                {/* Track background */}
                <div className="relative h-2 rounded-full bg-pink-100 dark:bg-white/10 overflow-hidden">
                    {/* Fill pink sesuai nilai */}
                    <div
                        className="absolute left-0 top-0 h-full rounded-full bg-gradient-to-r from-primary to-pink-400 transition-all duration-200"
                        style={{ width: `${pct}%` }}
                    />
                </div>

                {/* Input range di atas track */}
                <input
                    type="range"
                    min="0"
                    max="10"
                    step="1"
                    value={value}
                    onChange={(e) => onChange(Number(e.target.value))}
                    className="absolute -top-3 left-0 w-full opacity-0 cursor-pointer h-8 z-10"
                    style={{ margin: 0 }}
                />

                {/* Thumb custom — ukuran awal */}
                <div
                    className="absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-white border-2 border-primary shadow-md shadow-primary/30 transition-all duration-200 pointer-events-none"
                    style={{ left: `calc(${pct}% - 8px)` }}
                />
            </div>

            {/* Tick marks */}
            <div className="flex justify-between mt-2.5 px-0.5">
                {[0, 2, 4, 6, 8, 10].map(n => (
                    <span
                        key={n}
                        className={`text-[10px] font-bold transition-colors ${
                            value > 0 && n <= value
                                ? 'text-primary'
                                : 'text-gray-400 dark:text-gray-500'
                        }`}
                    >
                        {n}
                    </span>
                ))}
            </div>
        </div>
    );
}
