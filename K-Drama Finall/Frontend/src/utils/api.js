import { useAuthStore } from "./auth";

export function fetchGenre() {
    return `${getBaseUrl()}/genre/tv/list?api_key=${apiKey()}&language=en-US`;
}

export function getUrlDramas() {
    return `${getBaseUrl()}${getEndpointDrama()}`;
}

export function getDetailsDramaUrl(id) {
    return `${getBaseUrl()}/tv/${id}?api_key=${apiKey()}&append_to_response=videos`;
}

export function getReviewsDramaUrl(id) {
    return `${getBaseUrl()}/tv/${id}/reviews/?api_key=${apiKey()}`;
}

export function getBaseUrl() {
    return "https://api.themoviedb.org/3";
}

export function getImageBaseUrl() {
    return "https://image.tmdb.org/t/p/original";
}

export function getEndpointDrama() {
    return `/discover/tv?api_key=${apiKey()}&with_original_language=ko`;
}

export function searchDramaByTitle(title) {
    return `${getBaseUrl()}/search/tv?api_key=${apiKey()}&query=${title}&with_original_language=ko&with_origin_country=KR`
}

function apiKey() {
    return "79e8a4e283d6475078ebb5252fa6d39c"
}

export async function server(path, options = {}) {
    const state = useAuthStore.getState()
    const token = state.user?.token

    const headers = {
        "Content-Type": "application/json",
        ...options.headers
    }

    if (token) {
        headers["Authorization"] = `Bearer ${token}`
    }

    // ✅ FIX: hapus spasi di akhir path
    const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}${path}`, {
        headers: headers,
        credentials: 'include',
        ...options,
    });

    if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "API Error");
    }

    return res.json()
}