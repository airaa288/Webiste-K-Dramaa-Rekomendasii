import { Globe, Share2 } from "lucide-react";
import Link from "next/link";

export default function Footer() {
    return (
        <div className="mt-12 py-8 bg-background/50">
            <div className="container mx-auto px-8 flex flex-col md:flex-row justify-between items-center gap-4">
                <div>
                    <div className="text-primary font-bold text-xl mb-1">K-Drama Explorer</div>
                    <p className="text-sm text-muted-foreground">© 2026 K-Drama Explorer. All rights reserved.</p>
                </div>

                {/* Bug 34: pakai Link bukan <a> untuk client-side navigation */}
                <div className="flex gap-6 text-sm font-medium text-foreground/80">
                    <Link href="/" className="hover:text-primary transition-colors">Beranda</Link>
                    <Link href="/myrecommendations" className="hover:text-primary transition-colors">Rekomendasi</Link>
                    <Link href="/feedback" className="hover:text-primary transition-colors">Saran & Kritik</Link>
                </div>

                <div className="flex gap-3 text-primary">
                    <button className="w-9 h-9 rounded-xl bg-secondary/80 flex items-center justify-center hover:bg-primary hover:text-white transition-all duration-200 active:scale-95">
                        <Share2 size={16} />
                    </button>
                    <button className="w-9 h-9 rounded-xl bg-secondary/80 flex items-center justify-center hover:bg-primary hover:text-white transition-all duration-200 active:scale-95">
                        <Globe size={16} />
                    </button>
                </div>
            </div>
        </div>
    )
}
