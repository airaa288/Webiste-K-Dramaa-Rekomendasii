import { create } from 'zustand';
import { fetchGenre } from './api'

export const useGenreStore = create((set, get) => ({
    genres: [],
    isLoaded: false,
    isLoading: false,

    fetchGenres: async () => {
        if (get().isLoaded || get().isLoading) return;

        set({ isLoading: true });
        try {
            const response = await fetch(`${fetchGenre()}`);
            const data = await response.json();

            const excludedGenres = ["Soap", "Talk", "Western", "News"];

            set({
                genres: data.genres.filter(genre => !excludedGenres.includes(genre.name)),
                isLoaded: true
            });
        } catch (error) {
            console.error("Gagal load genre:", error);
        } finally {
            set({ isLoading: false });
        }
    },

    getGenreName: (id) => {
        const found = get().genres.find(g => g.id === id);
        return found ? found.name : "Other";
    }
}));