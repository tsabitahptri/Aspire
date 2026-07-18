import React, { useState, useEffect } from "react";
import { User, DashboardStats } from "../types";
import { Alert, Loader, UserStatusBadge, Modal, AspireLogo } from "./UIComponents";
import { 
  Users, UserX, ShieldAlert, Key, RefreshCw, LogOut, LayoutDashboard, 
  UserCheck, CheckCircle, Smartphone, Mail, KeyRound, ShieldCheck, User as UserIcon
} from "lucide-react";

interface AdminDashboardProps {
  user: User;
  token: string;
  onLogout: () => void;
}

type ActiveTab = "dashboard" | "activation" | "users" | "profile";

export default function AdminDashboard({ user, token, onLogout }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<ActiveTab>("dashboard");
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Profile Edit State
  const [profileName, setProfileName] = useState(user.name);
  const [profileEmail, setProfileEmail] = useState(user.email);
  const [profilePhone, setProfilePhone] = useState(user.phoneNumber || "");
  const [profilePassword, setProfilePassword] = useState("");
  const [profileConfirmPassword, setProfileConfirmPassword] = useState("");

  // Password Reset Modal State
  const [resettingUser, setResettingUser] = useState<User | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");

  // Search filter for user directory
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("ALL");

  const fetchStats = async () => {
    try {
      const res = await fetch("/api/admin/stats", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error("Gagal mengambil statistik dashboard");
      const data = await res.json();
      setStats(data);
    } catch (err: any) {
      console.error(err);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/admin/users", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error("Gagal mengambil data pengguna");
      const data = await res.json();
      setAllUsers(data);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      await Promise.all([fetchStats(), fetchUsers()]);
    } catch (err: any) {
      setError("Terjadi kesalahan saat memuat data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const handleActivateUser = async (userId: string) => {
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch("/api/admin/users/activate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ userId })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Gagal mengaktifkan akun");

      setSuccess(data.message);
      // Reload stats and users
      await fetchStats();
      await fetchUsers();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resettingUser) return;
    setError(null);
    setSuccess(null);

    if (newPassword !== confirmNewPassword) {
      setError("Konfirmasi password baru tidak cocok");
      return;
    }

    try {
      const res = await fetch("/api/admin/users/reset-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ userId: resettingUser.id, newPassword })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Gagal mereset password");

      setSuccess(data.message);
      setResettingUser(null);
      setNewPassword("");
      setConfirmNewPassword("");
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (profilePassword && profilePassword !== profileConfirmPassword) {
      setError("Konfirmasi password baru tidak cocok");
      return;
    }

    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          name: profileName,
          email: profileEmail,
          phoneNumber: profilePhone,
          password: profilePassword || undefined
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Gagal memperbarui profil");

      setSuccess("Profil berhasil diperbarui!");
      setProfilePassword("");
      setProfileConfirmPassword("");
      
      // Update local storage values if needed by the parent component
      // We can reload the page or trigger a parent update
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } catch (err: any) {
      setError(err.message);
    }
  };

  // Filtered users lists
  const pendingUsers = allUsers.filter((u) => u.status === "PENDING");
  
  const filteredUsers = allUsers.filter((u) => {
    const matchesSearch = 
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesRole = roleFilter === "ALL" || u.role === roleFilter;

    return matchesSearch && matchesRole;
  });

  return (
    <div className="min-h-screen bg-white flex flex-col md:flex-row">
      
      {/* SIDEBAR (ADMIN DARK NAVY) */}
      <aside className="w-full md:w-64 bg-admin-sidebar text-slate-100 flex flex-col shrink-0 border-r border-white/10 shadow-lg font-sans">
        
        {/* Brand */}
        <div className="p-5 border-b border-white/10 flex flex-col gap-2">
          <div className="flex items-center gap-3">
            <AspireLogo className="w-9 h-9 shrink-0" strokeColor="#ffffff" fillColor="#D4A017" />
            <div>
              <h2 className="font-extrabold text-base tracking-tight text-white font-sans">ASPIRE</h2>
              <p className="text-[9px] text-admin-accent font-extrabold uppercase tracking-widest font-sans">PANEL ADMIN</p>
            </div>
          </div>
          {/* Tagline inside Dashboard Sidebar */}
          <p className="text-[9px] text-slate-300 font-semibold tracking-wider uppercase mt-1 text-center bg-black/20 py-1 rounded-md border border-white/5 font-sans">
            ✨ Connect Talent with Opportunity
          </p>
        </div>

        {/* User Info Capsule */}
        <div className="px-6 py-4 border-b border-white/10 bg-black/15">
          <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold font-sans">Masuk sebagai:</p>
          <p className="text-sm font-bold text-white truncate mt-0.5">{user.name}</p>
          <div className="inline-flex items-center gap-1 text-[10px] bg-admin-accent text-slate-950 px-2.5 py-0.5 rounded mt-1.5 font-bold shadow-2xs font-sans">
            <ShieldCheck className="w-3.5 h-3.5" />
            Super Administrator
          </div>
        </div>

        {/* Navigation Menus */}
        <nav className="flex-1 px-4 py-6 space-y-1">
          <button
            onClick={() => { setActiveTab("dashboard"); setError(null); setSuccess(null); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold tracking-wide transition-all cursor-pointer ${
              activeTab === "dashboard"
                ? "bg-white/10 text-white border-l-4 border-admin-accent shadow-md"
                : "text-slate-250 hover:bg-white/5 hover:text-white"
            }`}
          >
            <LayoutDashboard className="w-5 h-5 shrink-0" />
            <span>Dashboard</span>
          </button>

          <button
            onClick={() => { setActiveTab("activation"); setError(null); setSuccess(null); }}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold tracking-wide transition-all cursor-pointer ${
              activeTab === "activation"
                ? "bg-white/10 text-white border-l-4 border-admin-accent shadow-md"
                : "text-slate-250 hover:bg-white/5 hover:text-white"
            }`}
          >
            <div className="flex items-center gap-3">
              <UserCheck className="w-5 h-5 shrink-0" />
              <span>Aktivasi Pengguna</span>
            </div>
            {pendingUsers.length > 0 && (
              <span className="bg-rose-600 text-white text-[10px] font-bold px-2 py-0.5 rounded animate-pulse">
                {pendingUsers.length}
              </span>
            )}
          </button>

          <button
            onClick={() => { setActiveTab("users"); setError(null); setSuccess(null); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold tracking-wide transition-all cursor-pointer ${
              activeTab === "users"
                ? "bg-white/10 text-white border-l-4 border-admin-accent shadow-md"
                : "text-slate-250 hover:bg-white/5 hover:text-white"
            }`}
          >
            <Users className="w-5 h-5 shrink-0" />
            <span>Manajemen Pengguna</span>
          </button>

          <button
            onClick={() => { setActiveTab("profile"); setError(null); setSuccess(null); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold tracking-wide transition-all cursor-pointer ${
              activeTab === "profile"
                ? "bg-white/10 text-white border-l-4 border-admin-accent shadow-md"
                : "text-slate-250 hover:bg-white/5 hover:text-white"
            }`}
          >
            <UserIcon className="w-5 h-5 shrink-0" />
            <span>Profil Saya</span>
          </button>
        </nav>

        {/* Logout Section */}
        <div className="p-4 border-t border-white/10 mt-auto">
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold tracking-wide text-rose-300 hover:bg-white/5 hover:text-white transition-colors cursor-pointer"
          >
            <LogOut className="w-5 h-5 shrink-0" />
            <span>Keluar Sistem</span>
          </button>
        </div>
      </aside>

      {/* 2. MAIN CONTENT AREA */}
      <main className="flex-1 bg-white overflow-y-auto">
        
        {/* Topbar */}
        <header className="border-b border-gray-100 bg-white px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-gray-900 uppercase tracking-wide">
              {activeTab === "dashboard" && "Dashboard Administrator"}
              {activeTab === "activation" && "Persetujuan Aktivasi Akun"}
              {activeTab === "users" && "Direktori & Manajemen Pengguna"}
              {activeTab === "profile" && "Pengaturan Akun & Profil"}
            </h1>
            <p className="text-xs text-gray-500">
              {activeTab === "dashboard" && "Status ringkas rekrutmen asisten informatika UIN Jakarta"}
              {activeTab === "activation" && "Tinjau dan aktifkan akun pendaftar baru"}
              {activeTab === "users" && "Kelola peran, status, dan password pengguna terdaftar"}
              {activeTab === "profile" && "Perbarui detail login dan kata sandi Anda"}
            </p>
          </div>
          <button 
            onClick={loadData}
            className="p-2 hover:bg-gray-100 text-gray-500 hover:text-gray-900 rounded-full transition-colors flex items-center gap-1 text-xs font-semibold"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh
          </button>
        </header>

        {/* Content Wrapper */}
        <div className="p-6 md:p-8">
          
          {error && (
            <div className="mb-6">
              <Alert type="error" message={error} onClose={() => setError(null)} />
            </div>
          )}

          {success && (
            <div className="mb-6">
              <Alert type="success" message={success} onClose={() => setSuccess(null)} />
            </div>
          )}

          {loading ? (
            <Loader label="Sedang menyelaraskan data dengan server..." />
          ) : (
            <>
              {/* TAB 1: DASHBOARD STATS */}
              {activeTab === "dashboard" && stats && (
                <div className="space-y-8">
                  
                  {/* Grid Stats Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
                    
                    {/* Stat: Students */}
                    <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-xs flex items-center gap-4">
                      <div className="bg-blue-50 text-brand-blue p-3.5 rounded-xl">
                        <Users className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Total Mahasiswa</p>
                        <p className="text-2xl font-black text-gray-950 mt-0.5">{stats.totalStudents}</p>
                      </div>
                    </div>

                    {/* Stat: Lecturers */}
                    <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-xs flex items-center gap-4">
                      <div className="bg-amber-50 text-amber-600 p-3.5 rounded-xl">
                        <UserCheck className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Total Dosen</p>
                        <p className="text-2xl font-black text-gray-950 mt-0.5">{stats.totalLecturers}</p>
                      </div>
                    </div>

                    {/* Stat: Vacancies */}
                    <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-xs flex items-center gap-4">
                      <div className="bg-emerald-50 text-emerald-600 p-3.5 rounded-xl">
                        <CheckCircle className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Total Lowongan</p>
                        <p className="text-2xl font-black text-gray-950 mt-0.5">{stats.totalVacancies}</p>
                      </div>
                    </div>

                    {/* Stat: Applications */}
                    <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-xs flex items-center gap-4">
                      <div className="bg-purple-50 text-purple-600 p-3.5 rounded-xl">
                        <ShieldAlert className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Pendaftar</p>
                        <p className="text-2xl font-black text-gray-950 mt-0.5">{stats.totalApplications}</p>
                      </div>
                    </div>

                    {/* Stat: Pending Users */}
                    <div className={`border rounded-2xl p-5 shadow-xs flex items-center gap-4 transition-all ${
                      stats.pendingUsers > 0 
                        ? "bg-amber-500/5 border-amber-200 text-amber-900 animate-pulse" 
                        : "bg-white border-gray-100"
                    }`}>
                      <div className={`p-3.5 rounded-xl ${
                        stats.pendingUsers > 0 ? "bg-amber-500 text-white shadow-xs" : "bg-gray-100 text-gray-500"
                      }`}>
                        <UserX className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Butuh Aktivasi</p>
                        <p className="text-2xl font-black text-gray-950 mt-0.5">{stats.pendingUsers}</p>
                      </div>
                    </div>

                  </div>

                   {/* Informational Hero Card */}
                   <div className="bg-linear-to-r from-admin-sidebar to-brand-blue-dark rounded-2xl p-6 text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-md font-sans">
                     <div className="max-w-xl">
                       <h3 className="font-bold text-base text-admin-accent">Langkah Penting Administrator:</h3>
                       <p className="text-xs text-blue-100/90 mt-1.5 leading-relaxed">
                         Sebagai administrator, tugas utama Anda adalah memverifikasi kelayakan identitas mahasiswa (NIM) dan dosen (NIP) baru sebelum menyetujui akun mereka. Setelah diaktifkan, mereka dapat masuk dan menggunakan seluruh fitur ASPIRE.
                       </p>
                     </div>
                     {pendingUsers.length > 0 && (
                       <button
                         onClick={() => setActiveTab("activation")}
                         className="bg-admin-accent hover:bg-admin-accent/90 text-slate-950 font-extrabold text-xs py-3 px-5 rounded-xl transition-all shadow-sm shrink-0 uppercase tracking-wider cursor-pointer"
                       >
                         Tinjau {pendingUsers.length} Akun PENDING
                       </button>
                     )}
                   </div>

                  {/* Quick summary lists */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white border border-gray-100 rounded-2xl p-5">
                      <h4 className="text-sm font-bold text-gray-800 mb-4 flex items-center gap-1.5 border-b border-gray-50 pb-3">
                        <UserCheck className="w-4 h-4 text-brand-blue" />
                        Pendaftaran Terbaru Menunggu Aktivasi ({pendingUsers.length})
                      </h4>
                      {pendingUsers.length === 0 ? (
                        <div className="py-8 text-center">
                          <p className="text-xs text-gray-400 font-medium">Semua akun pendaftar telah aktif. Tidak ada antrean aktivasi.</p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {pendingUsers.slice(0, 4).map((u) => (
                            <div key={u.id} className="flex items-center justify-between p-3.5 bg-gray-50 rounded-xl border border-gray-100">
                              <div>
                                <h5 className="text-xs font-bold text-gray-800">{u.name}</h5>
                                <p className="text-[10px] text-gray-400 mt-0.5">
                                  {u.role === "STUDENT" ? `Mahasiswa (NIM: ${u.id})` : `Dosen (NIP: ${u.id})`}
                                </p>
                              </div>
                              <button
                                onClick={() => handleActivateUser(u.id)}
                                className="bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg transition-colors"
                              >
                                Setujui Aktivasi
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="bg-white border border-gray-100 rounded-2xl p-5">
                      <h4 className="text-sm font-bold text-gray-800 mb-4 flex items-center gap-1.5 border-b border-gray-50 pb-3">
                        <Users className="w-4 h-4 text-brand-blue" />
                        Ringkasan Sistem Informasi Akademik
                      </h4>
                      <div className="space-y-3.5 text-xs text-gray-600">
                        <div className="flex justify-between items-center py-1">
                          <span>Instansi</span>
                          <span className="font-semibold text-gray-900">UIN Syarif Hidayatullah Jakarta</span>
                        </div>
                        <div className="flex justify-between items-center py-1">
                          <span>Program Studi</span>
                          <span className="font-semibold text-gray-900">Teknik Informatika</span>
                        </div>
                        <div className="flex justify-between items-center py-1">
                          <span>Fakultas</span>
                          <span className="font-semibold text-gray-900">Fakultas Sains dan Teknologi</span>
                        </div>
                        <div className="flex justify-between items-center py-1">
                          <span>Sistem Version</span>
                          <span className="font-bold text-brand-blue">ASPIRE v1.0.0</span>
                        </div>
                      </div>
                    </div>
                  </div>

                </div>
              )}

              {/* TAB 2: USER ACTIVATION */}
              {activeTab === "activation" && (
                <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-xs">
                  <div className="p-5 border-b border-gray-50 bg-gray-50/50 flex justify-between items-center">
                    <h3 className="text-sm font-bold text-gray-800">
                      Antrean Persetujuan Aktivasi Akun ({pendingUsers.length})
                    </h3>
                  </div>

                  {pendingUsers.length === 0 ? (
                    <div className="py-16 text-center">
                      <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-100 text-emerald-600">
                        <CheckCircle className="w-8 h-8" />
                      </div>
                      <h4 className="text-sm font-bold text-gray-800">Semua Bersih!</h4>
                      <p className="text-xs text-gray-400 mt-1 max-w-sm mx-auto">
                        Tidak ada akun mahasiswa atau dosen baru yang memerlukan aktivasi saat ini.
                      </p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs text-gray-700">
                        <thead className="bg-gray-50 text-[10px] uppercase font-bold tracking-wider text-gray-400 border-b border-gray-100">
                          <tr>
                            <th className="px-6 py-4">NIM / NIP</th>
                            <th className="px-6 py-4">Nama Lengkap</th>
                            <th className="px-6 py-4">Alamat Email</th>
                            <th className="px-6 py-4">Peran Pengguna</th>
                            <th className="px-6 py-4 text-center">Aksi Persetujuan</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {pendingUsers.map((u) => (
                            <tr key={u.id} className="hover:bg-gray-50/80 transition-colors">
                              <td className="px-6 py-4 font-mono font-semibold text-gray-900">{u.id}</td>
                              <td className="px-6 py-4 font-bold text-gray-800">{u.name}</td>
                              <td className="px-6 py-4 text-gray-600">{u.email}</td>
                              <td className="px-6 py-4">
                                {u.role === "STUDENT" ? (
                                  <span className="bg-blue-50 text-blue-700 px-2.5 py-1 rounded-md text-[10px] font-bold border border-blue-100">
                                    Mahasiswa
                                  </span>
                                ) : (
                                  <span className="bg-purple-50 text-purple-700 px-2.5 py-1 rounded-md text-[10px] font-bold border border-purple-100">
                                    Dosen
                                  </span>
                                )}
                              </td>
                              <td className="px-6 py-4 text-center">
                                <button
                                  onClick={() => handleActivateUser(u.id)}
                                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2 px-4 rounded-xl shadow-xs transition-colors"
                                >
                                  Aktifkan Akun
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: USER DIRECTORY & MANAGEMENT */}
              {activeTab === "users" && (
                <div className="space-y-4">
                  
                  {/* Filters search row */}
                  <div className="bg-white border border-gray-100 p-4 rounded-2xl flex flex-col sm:flex-row gap-4 items-center justify-between shadow-xs">
                    <div className="w-full sm:max-w-md relative">
                      <input
                        type="text"
                        placeholder="Cari pengguna berdasarkan Nama, NIM/NIP, atau Email..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-4 pr-10 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs placeholder-gray-400 text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue"
                      />
                    </div>
                    
                    <div className="flex gap-2 shrink-0">
                      <select
                        value={roleFilter}
                        onChange={(e) => setRoleFilter(e.target.value)}
                        className="bg-gray-50 border border-gray-200 text-xs rounded-xl py-2 px-3 focus:outline-none text-gray-800"
                      >
                        <option value="ALL">Semua Peran</option>
                        <option value="ADMIN">Administrator</option>
                        <option value="LECTURER">Dosen</option>
                        <option value="STUDENT">Mahasiswa</option>
                      </select>
                    </div>
                  </div>

                  {/* Users directory table card */}
                  <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-xs">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs text-gray-700">
                        <thead className="bg-gray-50 text-[10px] uppercase font-bold tracking-wider text-gray-400 border-b border-gray-100">
                          <tr>
                            <th className="px-6 py-4">NIM / NIP / ID</th>
                            <th className="px-6 py-4">Nama Lengkap</th>
                            <th className="px-6 py-4">Email</th>
                            <th className="px-6 py-4">No. Telp</th>
                            <th className="px-6 py-4">Peran</th>
                            <th className="px-6 py-4">Status</th>
                            <th className="px-6 py-4 text-center">Aksi</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {filteredUsers.length === 0 ? (
                            <tr>
                              <td colSpan={7} className="py-12 text-center text-gray-400 text-xs">
                                Tidak ada pengguna yang cocok dengan kriteria pencarian Anda.
                              </td>
                            </tr>
                          ) : (
                            filteredUsers.map((u) => (
                              <tr key={u.id} className="hover:bg-gray-50/50 transition-colors">
                                <td className="px-6 py-4 font-mono font-semibold text-gray-900">{u.id}</td>
                                <td className="px-6 py-4 font-bold text-gray-800">{u.name}</td>
                                <td className="px-6 py-4 text-gray-600">{u.email}</td>
                                <td className="px-6 py-4 text-gray-500">{u.phoneNumber || "-"}</td>
                                <td className="px-6 py-4">
                                  {u.role === "ADMIN" && (
                                    <span className="bg-admin-accent/15 text-admin-accent px-2 py-0.5 rounded text-[10px] font-bold border border-admin-accent/30 font-sans">
                                      Admin
                                    </span>
                                  )}
                                  {u.role === "LECTURER" && (
                                    <span className="bg-purple-100 text-purple-800 px-2 py-0.5 rounded text-[10px] font-bold border border-purple-200">
                                      Dosen
                                    </span>
                                  )}
                                  {u.role === "STUDENT" && (
                                    <span className="bg-blue-100 text-blue-800 px-2 py-0.5 rounded text-[10px] font-bold border border-blue-200">
                                      Mahasiswa
                                    </span>
                                  )}
                                </td>
                                <td className="px-6 py-4">
                                  <UserStatusBadge status={u.status} />
                                </td>
                                <td className="px-6 py-4 text-center">
                                  <button
                                    onClick={() => {
                                      setResettingUser(u);
                                      setNewPassword("");
                                      setConfirmNewPassword("");
                                    }}
                                    className="inline-flex items-center gap-1 bg-gray-100 hover:bg-brand-blue/10 hover:text-brand-blue text-gray-700 text-[10px] font-bold py-1.5 px-2.5 rounded-lg border border-gray-200 transition-colors"
                                  >
                                    <Key className="w-3 h-3 shrink-0 text-gray-400" />
                                    Reset Password
                                  </button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                </div>
              )}

              {/* TAB 4: PROFILE */}
              {activeTab === "profile" && (
                <div className="max-w-2xl bg-white border border-gray-100 rounded-2xl shadow-xs overflow-hidden">
                  <div className="p-5 border-b border-gray-50 bg-gray-50/50">
                    <h3 className="text-sm font-bold text-gray-800">Ubah Detail Profil & Kata Sandi</h3>
                  </div>

                  <form onSubmit={handleUpdateProfile} className="p-6 space-y-5">
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                          Nama Administrator
                        </label>
                        <input
                          type="text"
                          required
                          value={profileName}
                          onChange={(e) => setProfileName(e.target.value)}
                          className="block w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                          Alamat Email
                        </label>
                        <input
                          type="email"
                          required
                          value={profileEmail}
                          onChange={(e) => setProfileEmail(e.target.value)}
                          className="block w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                        Nomor WhatsApp (Aktif)
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Smartphone className="w-4 h-4 text-gray-400" />
                        </div>
                        <input
                          type="text"
                          placeholder="Contoh: 081234567890"
                          value={profilePhone}
                          onChange={(e) => setProfilePhone(e.target.value)}
                          className="block w-full pl-9 pr-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue"
                        />
                      </div>
                      <p className="text-[10px] text-gray-400 mt-1">
                        *Akan digunakan sebagai kontak penerima untuk layanan "Lupa Password" pengguna.
                      </p>
                    </div>

                    <div className="pt-4 border-t border-gray-100">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-4 flex items-center gap-1.5">
                        <KeyRound className="w-4 h-4 text-brand-blue" />
                        Ganti Kata Sandi (Opsional)
                      </h4>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                            Password Baru
                          </label>
                          <input
                            type="password"
                            placeholder="Biarkan kosong jika tidak diganti"
                            value={profilePassword}
                            onChange={(e) => setProfilePassword(e.target.value)}
                            className="block w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                            Konfirmasi Password Baru
                          </label>
                          <input
                            type="password"
                            placeholder="Masukkan ulang password baru"
                            value={profileConfirmPassword}
                            onChange={(e) => setProfileConfirmPassword(e.target.value)}
                            className="block w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue"
                          />
                        </div>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="bg-brand-blue hover:bg-brand-blue/95 text-white py-2.5 px-5 rounded-xl text-xs font-semibold shadow-xs transition-colors"
                    >
                      Perbarui Profil
                    </button>

                  </form>
                </div>
              )}
            </>
          )}

        </div>
      </main>

      {/* Password Reset Modal */}
      {resettingUser && (
        <Modal
          isOpen={true}
          onClose={() => setResettingUser(null)}
          title={`Reset Password: ${resettingUser.name}`}
        >
          <form onSubmit={handleResetPasswordSubmit} className="space-y-4">
            <p className="text-xs text-gray-500 leading-relaxed">
              Anda akan merubah password pengguna dengan identitas <strong className="text-gray-800">{resettingUser.id}</strong> ({resettingUser.name}).
            </p>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                Password Baru
              </label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Masukkan minimal 6 karakter"
                className="block w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                Konfirmasi Password Baru
              </label>
              <input
                type="password"
                required
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                placeholder="Ulangi password baru"
                className="block w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue"
              />
            </div>

            <div className="flex gap-2 justify-end border-t border-gray-100 pt-3 mt-4">
              <button
                type="button"
                onClick={() => setResettingUser(null)}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold py-2 px-4 rounded-xl transition-colors"
              >
                Batal
              </button>
              <button
                type="submit"
                className="bg-brand-blue hover:bg-brand-blue/90 text-white text-xs font-bold py-2 px-4 rounded-xl transition-colors"
              >
                Reset Password
              </button>
            </div>
          </form>
        </Modal>
      )}

    </div>
  );
}
