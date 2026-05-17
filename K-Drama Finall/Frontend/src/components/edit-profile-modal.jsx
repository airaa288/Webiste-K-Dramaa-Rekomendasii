import { server } from '@/utils/api';
import { useAuthStore } from '@/utils/auth';
import React, { useState, useEffect } from 'react';

export default function EditProfileModal({
    isOpen,
    onClose,
    currentName,
    currentBio
}) {
    const [name, setName] = useState('');
    const [bio, setBio] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const updateUser = useAuthStore((state) => state.updateUser)

    useEffect(() => {
        if (isOpen) {
            setName(currentName || '');
            setBio(currentBio || '');
        }
    }, [isOpen, currentName, currentBio]);

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!name.trim()) {
            alert("Nama tidak boleh kosong.");
            return;
        }

        setIsSubmitting(true);

        try {
            const res = await server('/api/me/edit', {
                method: 'PUT',
                body: JSON.stringify({ name, bio })
            });

            if (res.success) {
                updateUser({
                    name: res.data.name,
                    bio: res.data.bio
                })
                onClose();
            }

        } catch (error) {
            console.error("Gagal mengupdate profil", error);
            alert("Terjadi kesalahan saat menyimpan data.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white dark:bg-[#111118] w-full max-w-md rounded-[2rem] shadow-xl overflow-hidden relative animate-in fade-in zoom-in duration-200 border border-pink-100/60 dark:border-white/8">
                <div className="bg-secondary/30 dark:bg-pink-900/20 p-6 border-b border-secondary dark:border-pink-900/50 flex justify-between items-center">
                    <h3 className="font-extrabold text-xl text-gray-900 dark:text-gray-100">Edit Profil</h3>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-5">
                    <div>
                        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                            Nama Lengkap <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Masukkan nama Anda"
                            className="w-full bg-gray-50 dark:bg-[#1a1a24] text-gray-900 dark:text-gray-100 border border-gray-200 dark:border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                            Bio Singkat
                        </label>
                        <textarea
                            rows="4"
                            value={bio}
                            onChange={(e) => setBio(e.target.value)}
                            placeholder="Ceritakan sedikit tentang selera drama Anda..."
                            className="w-full bg-gray-50 dark:bg-[#1a1a24] text-gray-900 dark:text-gray-100 border border-gray-200 dark:border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none custom-scrollbar"
                        ></textarea>
                        <p className="text-[10px] text-gray-400 mt-1 text-right">
                            {bio.length}/150 karakter
                        </p>
                    </div>
                    <div className="flex gap-3 pt-4 border-t border-gray-100 dark:border-white/10">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 px-4 py-3 rounded-xl font-bold text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 transition-colors"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="flex-1 px-4 py-3 rounded-xl font-bold text-white bg-primary hover:bg-primary/90 transition-colors shadow-md disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            {isSubmitting ? "Menyimpan..." : "Simpan Perubahan"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}