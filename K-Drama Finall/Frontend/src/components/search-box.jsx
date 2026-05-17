import { Search } from "lucide-react";

export default function SearchBox({ value = "", placeholder = "Cari drama...", onChange, onSubmit }) {
    return (
        <form
            className="relative max-w-md w-full"
            onSubmit={(e) => {
                e.preventDefault()
                if (onSubmit) onSubmit()
            }}
        >
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
            <input
                type="text"
                placeholder={placeholder}
                className="w-full max-w-md pl-10 pr-4 py-2 rounded-full bg-white focus:outline-none focus:ring-2 focus:ring-primary/50 shadow-sm"
                value={value || ""}
                onChange={(e) => onChange(e.target.value)}
            />
            <button type="submit" className="hidden">Search</button>
        </form>
    )
}