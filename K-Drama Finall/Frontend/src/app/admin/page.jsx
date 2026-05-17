'use client'
import { server } from "@/utils/api";
import { useAuthStore } from "@/utils/auth";
import { Eye, EyeOff, Lock, Mail, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function AdminLoginPage() {
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false)
    const [errorLog, setErrorLog] = useState(null)
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")

    const router = useRouter()
    const { login } = useAuthStore()

    const handleLogin = async (e) => {
        e.preventDefault()
        if (isLoading) return

        if (!email.trim() || !password) {
            setErrorLog("Email dan password tidak boleh kosong")
            return
        }

        setIsLoading(true)
        setErrorLog(null)

        try {
            const resJson = await server(`/api/admin/auth/login`, {
                method: "POST",
                body: JSON.stringify({ email: email.trim(), password }),
            })

            // Pastikan yang login memang admin
            if (resJson.user?.role !== 'admin') {
                setErrorLog("Akun ini bukan admin.")
                setIsLoading(false)
                return
            }

            login({ token: resJson.token, ...resJson.user })
            router.push('/admin/overview')
        } catch (err) {
            setErrorLog(err?.message || "Email atau password salah")
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">

            {/* ── HIASAN DEKORATIF LOGIN ── */}
            <div className="absolute -top-20 -left-20 w-72 h-72 bg-primary/20 dark:bg-primary/10 rounded-full blur-[100px] pointer-events-none" />
            <div className="absolute -bottom-10 -right-10 w-64 h-64 bg-pink-400/15 dark:bg-pink-500/10 rounded-full blur-[80px] pointer-events-none" />
            <div className="absolute top-8 right-8 w-32 h-32 rounded-full border-2 border-primary/20 dark:border-white/5 pointer-events-none hidden md:block" />
            <div className="absolute top-16 right-16 w-16 h-16 rounded-full border border-primary/15 dark:border-white/5 pointer-events-none hidden md:block" />
            <div className="absolute bottom-12 left-8 grid grid-cols-3 gap-3 pointer-events-none hidden md:grid">
                {[...Array(9)].map((_, i) => <div key={i} className="w-1.5 h-1.5 rounded-full bg-primary/25 dark:bg-white/10" />)}
            </div>
            <div className="absolute top-1/3 left-8 w-px h-24 bg-gradient-to-b from-transparent via-primary/30 dark:via-white/10 to-transparent pointer-events-none hidden lg:block" />
            <div className="w-full max-w-[420px] relative z-10">

                {/* Header */}
                <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-gradient-to-br from-primary to-pink-400 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-primary/30">
                        <ShieldCheck size={30} className="text-white" />
                    </div>
                    <h1 className="text-3xl font-black text-gray-900 dark:text-gray-100">Admin Panel</h1>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">Masuk dengan akun admin kamu</p>
                </div>

                {/* Form Card */}
                <div className="bg-white/70 dark:bg-white/5 backdrop-blur-2xl rounded-[2rem] p-8 shadow-2xl shadow-primary/10 dark:shadow-none border border-pink-100 dark:border-white/10 relative overflow-hidden">
                    <div className="absolute -top-10 -right-10 w-40 h-40 bg-pink-300/20 dark:bg-primary/10 rounded-full blur-3xl pointer-events-none" />
                    
                    <form onSubmit={handleLogin} className="space-y-5 relative z-10">

                        {/* Email */}
                        <div>
                            <label className="text-[10px] font-black text-gray-500 dark:text-gray-400 tracking-[0.2em] uppercase block mb-2 pl-1">Email</label>
                            <div className="relative group">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors" size={18} />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="admin@email.com"
                                    className="w-full pl-12 pr-4 py-3.5 bg-pink-50/50 dark:bg-white/5 border border-pink-100 dark:border-white/10 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all text-gray-700 dark:text-gray-200 placeholder:text-gray-400"
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div>
                            <label className="text-[10px] font-black text-gray-500 dark:text-gray-400 tracking-[0.2em] uppercase block mb-2 pl-1">Password</label>
                            <div className="relative group">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors" size={18} />
                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full pl-12 pr-12 py-3.5 bg-pink-50/50 dark:bg-white/5 border border-pink-100 dark:border-white/10 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all text-gray-700 dark:text-gray-200 placeholder:text-gray-400"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-primary transition-colors"
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        {/* Error */}
                        {errorLog && (
                            <div className="bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-xl px-4 py-3">
                                <p className="text-red-600 dark:text-red-400 text-sm font-medium">{errorLog}</p>
                            </div>
                        )}

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-gradient-to-r from-primary to-pink-400 hover:from-primary/90 hover:to-pink-400/90 text-white py-4 rounded-2xl font-bold shadow-lg shadow-primary/25 transition-all active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed mt-4"
                        >
                            {isLoading ? "Memproses..." : "Masuk ke Dashboard"}
                        </button>
                    </form>
                </div>

                <p className="text-center text-xs text-gray-400 dark:text-gray-600 mt-6">
                    Hanya admin yang berwenang dapat mengakses panel ini.
                </p>
            </div>
        </div>
    )
}
