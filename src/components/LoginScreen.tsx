import React, { useState } from "react";
import { Alert, UserStatusBadge, AspireLogo } from "./UIComponents";
import { Lock, Mail, User, Phone, CheckCircle, GraduationCap, Building2, UserCheck, Eye, EyeOff, Sparkles, ArrowRight, ShieldCheck } from "lucide-react";
import { User as UserType } from "../types";

interface LoginScreenProps {
  onLoginSuccess: (user: UserType, token: string) => void;
}

export default function LoginScreen({ onLoginSuccess }: LoginScreenProps) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [identifier, setIdentifier] = useState(""); // NIM / NIP / Email
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  
  // Registration form state
  const [regIdentifier, setRegIdentifier] = useState("");
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirmPassword, setRegConfirmPassword] = useState("");
  const [showRegPassword, setShowRegPassword] = useState(false);

  // Status state
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Login gagal");
      }

      setSuccess("Login berhasil! Mengalihkan ke dashboard...");
      setTimeout(() => {
        onLoginSuccess(data.user, data.token);
      }, 800);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (regPassword !== regConfirmPassword) {
      setError("Konfirmasi password tidak cocok");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: regIdentifier,
          name: regName,
          email: regEmail,
          password: regPassword,
          confirmPassword: regConfirmPassword
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Pendaftaran gagal");
      }

      setSuccess(data.message || "Pendaftaran berhasil! Akun Anda sedang menunggu aktivasi.");
      // Clear registration form
      setRegIdentifier("");
      setRegName("");
      setRegEmail("");
      setRegPassword("");
      setRegConfirmPassword("");
      
      // Auto switch back to login after some delay
      setTimeout(() => {
        setIsRegistering(false);
        setSuccess(null);
      }, 5000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Pre-fill helper for easy evaluation
  const quickLogin = (id: string, pass: string) => {
    setIdentifier(id);
    setPassword(pass);
    setError(null);
  };

  // WhatsApp Admin URL builder for Forgot Password
  const getWhatsAppAdminUrl = () => {
    const waNumber = "6281234567890"; // Mock Admin WhatsApp Number
    const text = encodeURIComponent(
      "Halo Admin ASPIRE,\n\nSaya lupa password akun saya di ASPIRE Recruitment System.\nMohon bantuannya untuk mereset password akun saya.\n\nDetail Akun:\nNIM/NIP/Email: " + (identifier || "[Tulis NIM/NIP Anda di sini]")
    );
    return `https://wa.me/${waNumber}?text=${text}`;
  };

  return (
    <div className="min-h-screen bg-white flex flex-col justify-center items-center p-4 sm:p-6 md:p-10 font-sans">
      
      {/* Brand Header & Logo */}
      <div className="mb-6 text-center flex flex-col items-center">
        {/* Beautiful vector logo matching the image */}
        <div className="mb-3">
          <AspireLogo className="w-24 h-24 drop-shadow-md hover:scale-105 transition-all duration-300" />
        </div>
        
        <h1 className="text-2xl font-black tracking-wider text-slate-900 font-sans uppercase">
          ASPIRE
        </h1>
        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest max-w-xs mt-1">
          Assistant Recruitment Information System
        </p>

        {/* Dynamic Tagline with Amber/Gold Horizontal Accents */}
        <div className="flex items-center gap-3 mt-3 mb-4">
          <div className="h-[2px] w-8 bg-brand-yellow"></div>
          <span className="text-[10px] font-extrabold text-brand-blue tracking-wider uppercase font-sans">
            Connect Talent with Opportunity
          </span>
          <div className="h-[2px] w-8 bg-brand-yellow"></div>
        </div>
        
        <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
          Program Studi Teknik Informatika &bull; UIN Syarif Hidayatullah Jakarta
        </p>
      </div>

      {/* Main Single Card Container - Beautifully Minimalist & Spaced */}
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-200/60 overflow-hidden transition-all duration-300">
        
        {/* Subtle Decorative Top Accent */}
        <div className="h-1 bg-gradient-to-r from-brand-blue/40 via-brand-blue to-brand-blue/40"></div>

        <div className="p-6 sm:p-8">
          
          {/* Informative Intro Message */}
          <div className="mb-6 pb-5 border-b border-slate-100 text-center sm:text-left">
            <p className="text-xs text-slate-600 leading-relaxed">
              {isRegistering 
                ? "Daftarkan NIM/NIP Anda untuk berpartisipasi dalam program rekrutmen asisten praktikum mata kuliah." 
                : "Masuk untuk mengelola lowongan praktikum, mengunggah berkas pendaftaran, atau meninjau status kelulusan seleksi."
              }
            </p>
          </div>

          {/* Tab Selector */}
          <div className="flex bg-slate-100 p-1 rounded-xl w-full mb-6">
            <button
              type="button"
              onClick={() => {
                setIsRegistering(false);
                setError(null);
                setSuccess(null);
              }}
              className={`flex-1 py-2.5 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                !isRegistering
                  ? "bg-white text-slate-900 shadow-xs border border-slate-200/50"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Masuk ke Sistem
            </button>
            <button
              type="button"
              onClick={() => {
                setIsRegistering(true);
                setError(null);
                setSuccess(null);
              }}
              className={`flex-1 py-2.5 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                isRegistering
                  ? "bg-white text-slate-900 shadow-xs border border-slate-200/50"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Daftar Akun Baru
            </button>
          </div>

          {error && (
            <div className="mb-5">
              <Alert type="error" message={error} onClose={() => setError(null)} />
            </div>
          )}

          {success && (
            <div className="mb-5">
              <Alert type="success" message={success} onClose={() => setSuccess(null)} />
            </div>
          )}

          {!isRegistering ? (
            /* LOGIN FORM */
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-widest mb-1.5">
                  NIM / NIP / Email Admin
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <User className="h-4 w-4 text-slate-400" />
                  </div>
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="Contoh: 11220910000045"
                    className="block w-full pl-10 pr-3 py-2.5 bg-slate-50 hover:bg-slate-50/50 border border-slate-200 rounded-xl text-xs placeholder-slate-400 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-blue/15 focus:border-brand-blue transition-all"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-widest">
                    Password
                  </label>
                  <a
                    href={getWhatsAppAdminUrl()}
                    target="_blank"
                    referrerPolicy="no-referrer"
                    className="text-[10px] text-brand-blue hover:text-brand-blue-light font-bold"
                  >
                    Lupa Password?
                  </a>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Lock className="h-4 w-4 text-slate-400" />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan password Anda"
                    className="block w-full pl-10 pr-10 py-2.5 bg-slate-50 hover:bg-slate-50/50 border border-slate-200 rounded-xl text-xs placeholder-slate-400 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-blue/15 focus:border-brand-blue transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-brand-blue hover:bg-brand-yellow hover:text-dark-text text-white py-2.5 px-4 rounded-xl text-xs font-bold tracking-widest uppercase shadow-md transition-all flex items-center justify-center gap-2 disabled:bg-slate-300 cursor-pointer pt-3 pb-3"
              >
                {loading ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    <span>Memproses Masuk...</span>
                  </>
                ) : (
                  <>
                    <span>Masuk ke Sistem</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  </>
                )}
              </button>
            </form>
          ) : (
            /* REGISTRATION FORM */
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-widest mb-1.5">
                  NIM (Mahasiswa) / NIP (Dosen)
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <UserCheck className="h-4 w-4 text-slate-400" />
                  </div>
                  <input
                    type="text"
                    required
                    value={regIdentifier}
                    onChange={(e) => setRegIdentifier(e.target.value)}
                    placeholder="Contoh: 11220910000102"
                    className="block w-full pl-10 pr-3 py-2.5 bg-slate-50 hover:bg-slate-50/50 border border-slate-200 rounded-xl text-xs placeholder-slate-400 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-blue/15 focus:border-brand-blue transition-all"
                  />
                </div>
                <p className="text-[9px] text-slate-400 mt-1 leading-normal">
                  *Format NIM atau NIP dideteksi otomatis untuk menentukan peran Anda.
                </p>
              </div>

              <div>
                <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-widest mb-1.5">
                  Nama Lengkap (Sesuai KTP/SIA)
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <User className="h-4 w-4 text-slate-400" />
                  </div>
                  <input
                    type="text"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Nama Lengkap & gelar akademik"
                    className="block w-full pl-10 pr-3 py-2.5 bg-slate-50 hover:bg-slate-50/50 border border-slate-200 rounded-xl text-xs placeholder-slate-400 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-blue/15 focus:border-brand-blue transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-widest mb-1.5">
                  Alamat Email
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Mail className="h-4 w-4 text-slate-400" />
                  </div>
                  <input
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="Contoh: nama@student.uinjkt.ac.id"
                    className="block w-full pl-10 pr-3 py-2.5 bg-slate-50 hover:bg-slate-50/50 border border-slate-200 rounded-xl text-xs placeholder-slate-400 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-blue/15 focus:border-brand-blue transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-widest mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-3.5 w-3.5 text-slate-400" />
                    </div>
                    <input
                      type={showRegPassword ? "text" : "password"}
                      required
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="Password"
                      className="block w-full pl-8 pr-8 py-2 bg-slate-50 hover:bg-slate-50/50 border border-slate-200 rounded-xl text-xs placeholder-slate-400 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-blue/15 focus:border-brand-blue transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegPassword(!showRegPassword)}
                      className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showRegPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-widest mb-1.5">
                    Konfirmasi Password
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-3.5 w-3.5 text-slate-400" />
                    </div>
                    <input
                      type={showRegPassword ? "text" : "password"}
                      required
                      value={regConfirmPassword}
                      onChange={(e) => setRegConfirmPassword(e.target.value)}
                      placeholder="Konfirmasi"
                      className="block w-full pl-8 pr-3 py-2 bg-slate-50 hover:bg-slate-50/50 border border-slate-200 rounded-xl text-xs placeholder-slate-400 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-blue/15 focus:border-brand-blue transition-all"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-brand-blue hover:bg-brand-blue-light text-white py-2.5 px-4 rounded-xl text-xs font-bold tracking-widest uppercase shadow-md transition-all flex items-center justify-center gap-2 disabled:bg-slate-300 cursor-pointer mt-4"
              >
                {loading ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    <span>Mendaftarkan...</span>
                  </>
                ) : (
                  <span>Daftar Akun Baru</span>
                )}
              </button>
            </form>
          )}



        </div>
      </div>

      {/* Footer copyright */}
      <div className="mt-8 text-center text-[9px] text-slate-400 font-bold uppercase tracking-widest">
        &copy; 2026 ASPIRE &bull; TEKNIK INFORMATIKA UIN JAKARTA
      </div>
    </div>
  );
}
