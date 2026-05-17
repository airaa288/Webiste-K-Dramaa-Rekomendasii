import React from 'react';
import { X } from 'lucide-react';

export default function TrailerModal({ isOpen, onClose, trailerKey }) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 md:p-8">
            <div className="relative w-full max-w-5xl aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-300">
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 z-10 w-10 h-10 bg-black/50 hover:bg-primary text-white rounded-full flex items-center justify-center transition-colors"
                >
                    <X size={24} />
                </button>

                {trailerKey ? (
                    <iframe
                        className="w-full h-full"
                        src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1&rel=0`}
                        title="Trailer Video"
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                    ></iframe>
                ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-white">
                        <p className="text-xl font-bold mb-2">Maaf, Trailer Tidak Tersedia</p>
                        <p className="text-gray-400">TMDB belum memiliki data trailer untuk drama ini.</p>
                    </div>
                )}
            </div>
        </div>
    );
}