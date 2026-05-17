'use client'
import { server } from "@/utils/api";
import { useAuthStore } from "@/utils/auth";
import { Eye, EyeOff, Lock, Mail, User2, UserPlus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function LoginPage() {
    const [isLoginView, setIsLoginView] = useState(true);
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false)
    const [errorLog, setErrorLog] = useState(null)

    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [username, setUsername] = useState("")

    const router = useRouter()
    const { login, isLoggedIn } = useAuthStore()

    // Bug 37: redirect kalau sudah login
    useEffect(() => {
        if (isLoggedIn) router.replace('/')
    }, [isLoggedIn, router])

    const handleLogin = async (e) => {
        e.preventDefault();

        setErrorLog('')

        if (isLoading) return;

        // validasi simple
        if (isLoginView) {
            if (!email.trim() || !password) {
                setErrorLog("Email dan password tidak boleh kosong");
                return;
            }
        } else {
            if (!username.trim() || !email.trim() || !password) {
                setErrorLog("Nama, email, dan password tidak boleh kosong");
                return;
            }
            if (password.length < 6) {
                setErrorLog("Password minimal 6 karakter ya");
                return;
            }
        }

        setIsLoading(true);

        try {
            if (isLoginView) {
                const resJson = await server(`/api/auth/login`, {
                    method: "POST",
                    body: JSON.stringify({
                        email: email.trim(),
                        password,
                    }),
                });

                login({ token: resJson.token, ...resJson.user })
                router.push('/')
            } else {
                const resJson = await server(`/api/auth/register`, {
                    method: "POST",
                    body: JSON.stringify({
                        name: username.trim(),
                        email: email.trim(),
                        password: password,
                    }),
                });

                login({ token: resJson.token, ...resJson.user })
                router.push('/');
            }
        } catch (e2) {
            console.log(e2.message || "Terjadi kesalahan")
            setErrorLog(e2?.message || "Terjadi kesalahan");
        } finally {
            setIsLoading(false);
        }
    }

    const resetForm = () => {
        setEmail("")
        setPassword("")
        setUsername("")
        setErrorLog('')
    }

    return (
        <>
            <main className="min-h-[calc(100vh-80px)] flex items-center justify-center p-4 py-20 z-10 relative">
                <div className="bg-white/95 dark:bg-[#111118] backdrop-blur-sm w-full max-w-[460px] rounded-[2.5rem] p-8 md:p-10 shadow-2xl shadow-primary/10 border border-white/50 dark:border-white/8">
                    {/* Header Card & Toggle */}
                    <div className="flex justify-between items-start mb-8">
                        <div>
                            <h1 className="text-3xl font-normal mb-2 text-primary">
                                {isLoginView ? "Masuk" : "Daftar"}
                            </h1>
                            <p className="text-sm text-muted-foreground max-w-[200px] leading-relaxed">
                                {isLoginView
                                    ? "Sudah punya akun? Login untuk favorite, rating, dan review."
                                    : "Buat akun baru untuk mulai menjelajahi dunia K-Drama."}
                            </p>
                        </div>

                        {/* Toggle Switch Masuk/Daftar */}
                        <div className="flex bg-secondary/40 rounded-full p-1 border border-secondary/50">
                            <button
                                onClick={() => {
                                    setIsLoginView(true)
                                    resetForm()
                                }}
                                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${isLoginView ? "bg-white dark:bg-[#1a1a24] text-primary shadow-sm" : "text-gray-400 hover:text-gray-600"
                                    }`}
                            >
                                Masuk
                            </button>
                            <button
                                onClick={() => {
                                    setIsLoginView(false)
                                    resetForm()
                                }}
                                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${!isLoginView ? "bg-white dark:bg-[#1a1a24] text-primary shadow-sm" : "text-gray-400 hover:text-gray-600"
                                    }`}
                            >
                                Daftar
                            </button>
                        </div>
                    </div>

                    {/* Form */}
                    <form className="space-y-6" onSubmit={handleLogin}>

                        {/* Input Username */}
                        {!isLoginView ? <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-muted-foreground tracking-wider uppercase">Username</label>
                            <div className="relative">
                                <User2 className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                                <input
                                    type="text"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    placeholder="username"
                                    className="w-full pl-12 pr-4 py-3.5 bg-white dark:bg-[#1a1a24] border border-muted-foreground/50 dark:border-white/10 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all placeholder:text-muted"
                                />
                            </div>
                        </div> : null}

                        {/* Input Email */}
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-muted-foreground tracking-wider uppercase">Email Address</label>
                            <div className="relative">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="nama@email.com"
                                    className="w-full pl-12 pr-4 py-3.5 bg-white dark:bg-[#1a1a24] border border-muted-foreground/50 dark:border-white/10 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all placeholder:text-muted"
                                />
                            </div>
                        </div>

                        {/* Input Password */}
                        <div className="space-y-1.5">
                            <div className="flex justify-between items-center">
                                <label className="text-[10px] font-bold text-muted-foreground tracking-wider uppercase">Password</label>
                                {isLoginView && (
                                    <Link href="#" className="text-[10px] font-bold text-primary hover:underline">
                                        Lupa password?
                                    </Link>
                                )}
                            </div>
                            <div className="relative">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                                <input
                                    type={showPassword ? "text" : "password"}
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full pl-12 pr-12 py-3.5 bg-white dark:bg-[#1a1a24] border border-muted-foreground/50 dark:border-white/10 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all placeholder:text-muted"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none"
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        {/* Submit Button */}
                        <button type="submit" className="w-full mt-4 bg-gradient-to-r from-[#d9468f] to-[#e85a9f] hover:from-[#c23b7e] hover:to-[#d9468f] text-white py-4 rounded-full font-bold shadow-lg shadow-primary/30 transition-all active:scale-[0.98]" disabled={isLoading}>
                            {isLoading ? "Memproses..." : isLoginView ? "Masuk" : "Daftar Sekarang"}
                        </button>

                        {errorLog && (
                            <div className="text-center animate-in fade-in slide-in-from-top-2 duration-300">
                                <p className="text-red-600 text-sm font-normal py-2 px-4 rounded-lg inline-block">
                                    {errorLog}
                                </p>
                            </div>
                        )}
                    </form>
                    <div className="mt-8 pt-4 border-t border-gray-100 dark:border-white/8 flex items-center justify-center gap-2 text-xs text-gray-500 dark:text-gray-500">
                        <UserPlus size={14} className="text-gray-400" />
                        <span>Belum punya akun?</span>
                        <button onClick={() => {
                            setIsLoginView(false)
                            resetForm()
                        }} className="font-bold text-primary hover:underline">
                            Buat akun baru
                        </button>
                    </div>
                </div>
            </main>
        </>
    )
}