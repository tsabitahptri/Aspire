import React, { useState, useEffect } from "react";
import { User, Vacancy, Application } from "../types";
import { Alert, Loader, VacancyStatusBadge, StatusBadge, Modal, AspireLogo } from "./UIComponents";
import { 
  GraduationCap, FileSpreadsheet, History, User as UserIcon, LogOut, 
  Search, Eye, Upload, FileText, Check, AlertCircle, Sparkles, X, Award, MapPin, Calendar, CheckCircle
} from "lucide-react";

interface StudentDashboardProps {
  user: User;
  token: string;
  onLogout: () => void;
}

type ActiveTab = "dashboard" | "vacancies" | "history" | "profile";

export default function StudentDashboard({ user, token, onLogout }: StudentDashboardProps) {
  const [activeTab, setActiveTab] = useState<ActiveTab>("dashboard");
  const [vacancies, setVacancies] = useState<Vacancy[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  // Vacancy Detail Modal State
  const [selectedVacancy, setSelectedVacancy] = useState<Vacancy | null>(null);
  
  // Application Form Modal State
  const [isApplying, setIsApplying] = useState(false);
  const [gpa, setGpa] = useState("");
  
  // Drag and Drop Files State
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [transcriptFile, setTranscriptFile] = useState<File | null>(null);
  const [certificateFile, setCertificateFile] = useState<File | null>(null);

  const [cvDragOver, setCvDragOver] = useState(false);
  const [transDragOver, setTransDragOver] = useState(false);
  const [certDragOver, setCertDragOver] = useState(false);

  // Profile Edit State
  const [profileName, setProfileName] = useState(user.name);
  const [profileEmail, setProfileEmail] = useState(user.email);
  const [profilePhone, setProfilePhone] = useState(user.phoneNumber || "");
  const [profilePassword, setProfilePassword] = useState("");
  const [profileConfirmPassword, setProfileConfirmPassword] = useState("");

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      // Get vacancies
      const vRes = await fetch("/api/vacancies", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!vRes.ok) throw new Error("Gagal mengambil daftar lowongan");
      const vData = await vRes.json();
      setVacancies(vData);

      // Get student applications
      const aRes = await fetch("/api/applications", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!aRes.ok) throw new Error("Gagal mengambil riwayat pendaftaran");
      const aData = await aRes.json();
      setApplications(aData);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [activeTab]);

  // Convert files to mock base64 placeholders or read them if desired
  const submitApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const parsedGpa = parseFloat(gpa);
    if (isNaN(parsedGpa) || parsedGpa < 0 || parsedGpa > 4.0) {
      setError("Indeks Prestasi Kumulatif (IPK) harus antara 0.00 dan 4.00");
      return;
    }

    if (!cvFile || !transcriptFile) {
      setError("Dokumen Curriculum Vitae (CV) dan Transkrip Nilai wajib diunggah.");
      return;
    }

    setLoading(true);

    try {
      // Build application request body
      const payload = {
        vacancyId: selectedVacancy?.id,
        studentGpa: parsedGpa,
        cvFileName: cvFile.name,
        cvData: "CV Base64 simulation payload for file: " + cvFile.name,
        transcriptFileName: transcriptFile.name,
        transcriptData: "Transcript Base64 simulation payload for file: " + transcriptFile.name,
        certificateFileName: certificateFile ? certificateFile.name : "",
        certificateData: certificateFile ? "Certificate Base64 simulation for file: " + certificateFile.name : ""
      };

      const res = await fetch("/api/applications", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Gagal mengirimkan pendaftaran");

      setSuccess("Pendaftaran berhasil dikirim! Silakan pantau status di menu Riwayat.");
      setIsApplying(false);
      setSelectedVacancy(null);
      // Reset files
      setCvFile(null);
      setTranscriptFile(null);
      setCertificateFile(null);
      setGpa("");
      
      loadData();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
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
      
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } catch (err: any) {
      setError(err.message);
    }
  };

  // Drag and Drop handlers
  const handleDragOver = (e: React.DragEvent, setDragOver: (b: boolean) => void) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent, setDragOver: (b: boolean) => void) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent, setFile: (f: File | null) => void, setDragOver: (b: boolean) => void) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  // Helper filters
  const filteredVacancies = vacancies.filter((v) => {
    const matchesSearch = 
      v.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.courseCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.lecturerName.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === "ALL" || v.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getApplicationForVacancy = (vacId: string) => {
    return applications.find((a) => a.vacancyId === vacId);
  };

  // Category stats for Student
  const pendingCount = applications.filter((a) => a.status === "PENDING").length;
  const acceptedCount = applications.filter((a) => a.status === "ACCEPTED").length;
  const rejectedCount = applications.filter((a) => a.status === "REJECTED").length;

  return (
    <div className="min-h-screen bg-white flex flex-col md:flex-row font-sans">
      
      {/* SIDEBAR (BLUE DOMINANT) */}
      <aside className="w-full md:w-64 bg-brand-blue text-slate-100 flex flex-col shrink-0 shadow-lg border-r border-brand-blue-dark/40 font-sans">
        
        {/* Brand */}
        <div className="p-5 border-b border-brand-blue-dark/40 flex flex-col gap-2">
          <div className="flex items-center gap-3">
            <AspireLogo className="w-9 h-9 shrink-0" strokeColor="#ffffff" fillColor="#FFD700" />
            <div>
              <h2 className="font-extrabold text-base tracking-tight text-white">ASPIRE</h2>
              <p className="text-[9px] text-brand-yellow font-extrabold uppercase tracking-widest font-sans">PANEL MAHASISWA</p>
            </div>
          </div>
          {/* Tagline inside Dashboard Sidebar */}
          <p className="text-[9px] text-brand-yellow font-semibold tracking-wider uppercase mt-1 text-center bg-black/15 py-1 rounded-md border border-brand-blue-dark/30">
            ✨ Connect Talent with Opportunity
          </p>
        </div>

        {/* User Info Capsule */}
        <div className="px-6 py-4 border-b border-brand-blue-dark/40 bg-black/10">
          <p className="text-[10px] text-slate-300 uppercase tracking-widest font-bold">Mahasiswa:</p>
          <p className="text-sm font-bold text-white truncate mt-0.5">{user.name}</p>
          <div className="inline-flex items-center gap-1 text-[10px] bg-brand-yellow text-brand-blue-dark px-2 py-0.5 rounded mt-1.5 font-extrabold shadow-2xs">
            NIM: {user.nim}
          </div>
        </div>

        {/* Navigation Menus */}
        <nav className="flex-1 px-4 py-6 space-y-1">
          <button
            onClick={() => { setActiveTab("dashboard"); setError(null); setSuccess(null); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold tracking-wide transition-all cursor-pointer ${
              activeTab === "dashboard"
                ? "bg-brand-blue-dark text-white border-l-4 border-brand-yellow shadow-md"
                : "text-slate-150 hover:bg-white/10 hover:text-white"
            }`}
          >
            <GraduationCap className="w-5 h-5 shrink-0" />
            <span>Dashboard</span>
          </button>

          <button
            onClick={() => { setActiveTab("vacancies"); setError(null); setSuccess(null); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold tracking-wide transition-all cursor-pointer ${
              activeTab === "vacancies"
                ? "bg-brand-blue-dark text-white border-l-4 border-brand-yellow shadow-md"
                : "text-slate-150 hover:bg-white/10 hover:text-white"
            }`}
          >
            <FileSpreadsheet className="w-5 h-5 shrink-0" />
            <span>Cari Lowongan</span>
          </button>

          <button
            onClick={() => { setActiveTab("history"); setError(null); setSuccess(null); }}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold tracking-wide transition-all cursor-pointer ${
              activeTab === "history"
                ? "bg-brand-blue-dark text-white border-l-4 border-brand-yellow shadow-md"
                : "text-slate-150 hover:bg-white/10 hover:text-white"
            }`}
          >
            <div className="flex items-center gap-3">
              <History className="w-5 h-5 shrink-0" />
              <span>Riwayat Daftar</span>
            </div>
            {applications.length > 0 && (
              <span className="bg-brand-yellow text-brand-blue-dark text-[10px] font-extrabold px-2 py-0.5 rounded shadow-2xs">
                {applications.length}
              </span>
            )}
          </button>

          <button
            onClick={() => { setActiveTab("profile"); setError(null); setSuccess(null); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold tracking-wide transition-all cursor-pointer ${
              activeTab === "profile"
                ? "bg-brand-blue-dark text-white border-l-4 border-brand-yellow shadow-md"
                : "text-slate-150 hover:bg-white/10 hover:text-white"
            }`}
          >
            <UserIcon className="w-5 h-5 shrink-0" />
            <span>Profil Saya</span>
          </button>
        </nav>

        {/* Logout Section */}
        <div className="p-4 border-t border-brand-blue-dark/40 mt-auto">
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold tracking-wide text-rose-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
          >
            <LogOut className="w-5 h-5 shrink-0" />
            <span>Keluar Sistem</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 bg-white overflow-y-auto">
        
        {/* Topbar */}
        <header className="border-b border-gray-100 bg-white px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-gray-900">
              {activeTab === "dashboard" && "Dashboard Pendaftaran"}
              {activeTab === "vacancies" && "Browse Lowongan Asisten Akademik"}
              {activeTab === "history" && "Riwayat & Hasil Seleksi Dokumen"}
              {activeTab === "profile" && "Edit Profil Mahasiswa"}
            </h1>
            <p className="text-xs text-gray-500">
              {activeTab === "dashboard" && "Program rekrutmen asisten laboratorium Teknik Informatika UIN Jakarta"}
              {activeTab === "vacancies" && "Lihat persyaratan, kuota, dan kirimkan berkas lamaran Anda langsung"}
              {activeTab === "history" && "Lihat kelulusan seleksi administrasi dan catatan umpan balik dari Dosen"}
              {activeTab === "profile" && "Mutakhirkan nomor kontak WhatsApp dan rincian data mahasiswa"}
            </p>
          </div>
          <button 
            onClick={loadData}
            className="text-xs font-bold text-brand-blue hover:underline"
          >
            Muat Ulang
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
            <Loader label="Sinkronisasi data dengan server ASPIRE..." />
          ) : (
            <>
              {/* TAB 1: STUDENT DASHBOARD */}
              {activeTab === "dashboard" && (
                <div className="space-y-8">
                  
                  {/* Hero Greetings */}
                  <div className="bg-slate-900 text-white rounded-xl p-8 relative overflow-hidden border border-slate-800 shadow-xl">
                    <div className="absolute top-0 right-0 w-48 h-48 bg-brand-blue/20 rounded-full blur-3xl opacity-60"></div>
                    <div className="relative z-10 max-w-2xl">
                      <div className="inline-flex items-center gap-1.5 bg-brand-blue/20 text-brand-blue-light text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full mb-4 border border-brand-blue/20">
                        <Sparkles className="w-3.5 h-3.5" />
                        Pendaftaran Dibuka
                      </div>
                      <h2 className="text-3xl font-extrabold tracking-tight text-white">Halo, {user.name}!</h2>
                      <p className="text-xs text-slate-400 mt-2 leading-relaxed max-w-lg">
                        Selamat datang di ASPIRE (Assistant Recruitment Information System). Silakan lengkapi berkas CV, Transkrip Nilai IPK, serta sertifikat pendukung Anda untuk mendaftar sebagai asisten praktikum mata kuliah Teknik Informatika.
                      </p>
                      <button
                        onClick={() => setActiveTab("vacancies")}
                        className="bg-brand-blue hover:bg-brand-blue-light text-white font-bold text-xs py-3 px-6 rounded-lg mt-6 transition-all shadow-lg shadow-brand-blue/25 cursor-pointer"
                      >
                        Cari & Lamar Lowongan
                      </button>
                    </div>
                  </div>

                  {/* Status Ringkasan */}
                  <div>
                    <h3 className="text-xs font-bold text-slate-400 mb-4 uppercase tracking-widest">Status Lamaran Anda</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      
                      {/* Stat: Pending */}
                      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex items-center gap-4">
                        <div className="bg-amber-50 text-amber-600 p-3 rounded-lg border border-amber-150">
                          <History className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Menunggu Review</p>
                          <p className="text-2xl font-extrabold text-slate-900 mt-0.5">{pendingCount}</p>
                        </div>
                      </div>

                      {/* Stat: Accepted */}
                      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex items-center gap-4">
                        <div className="bg-emerald-50 text-emerald-600 p-3 rounded-lg border border-emerald-150">
                          <CheckCircle className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Lolos Administrasi</p>
                          <p className="text-2xl font-extrabold text-slate-900 mt-0.5">{acceptedCount}</p>
                        </div>
                      </div>

                      {/* Stat: Rejected */}
                      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex items-center gap-4">
                        <div className="bg-rose-50 text-rose-600 p-3 rounded-lg border border-rose-150">
                          <X className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Ditolak</p>
                          <p className="text-2xl font-extrabold text-slate-900 mt-0.5">{rejectedCount}</p>
                        </div>
                      </div>

                    </div>
                  </div>

                  {/* Guidelines card */}
                  <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
                    <h4 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-1.5 border-b border-slate-100 pb-3">
                      <GraduationCap className="w-5 h-5 text-brand-blue" />
                      Panduan & Alur Rekrutmen Asisten Akademik
                    </h4>
                    <div className="space-y-4 text-xs text-slate-600 leading-relaxed">
                      <p>
                        Ikuti petunjuk pendaftaran di bawah ini untuk kelancaran proses verifikasi berkas:
                      </p>
                      <ol className="list-decimal pl-5 space-y-2 text-slate-600">
                        <li>
                          <strong>Cari Mata Kuliah:</strong> Buka tab <span className="font-semibold text-brand-blue">Cari Lowongan</span> untuk menelusuri praktikum yang membutuhkan asisten pengampu.
                        </li>
                        <li>
                          <strong>Lengkapi Berkas:</strong> Siapkan file PDF Curriculum Vitae (CV) terbaru dan Transkrip Nilai Akademik (IPK) yang divalidasi.
                        </li>
                        <li>
                          <strong>Pendaftaran:</strong> Klik 'Lamar' pada lowongan mata kuliah, masukkan IPK Anda, lalu seret dan lepaskan (drag and drop) dokumen Anda ke dalam area unggah yang disediakan.
                        </li>
                        <li>
                          <strong>Pantau Riwayat:</strong> Dosen pengampu akan menguji berkas dokumen secara berkala. Status pendaftaran Anda akan terupdate otomatis di menu <span className="font-semibold text-brand-blue">Riwayat</span>.
                        </li>
                      </ol>
                    </div>
                  </div>

                </div>
              )}

              {/* TAB 2: VACANCIES SEARCH */}
              {activeTab === "vacancies" && (
                <div className="space-y-6">
                  
                  {/* Search and filter bar */}
                  <div className="bg-white border border-gray-100 p-4 rounded-2xl flex flex-col sm:flex-row gap-4 items-center justify-between shadow-xs">
                    <div className="w-full sm:max-w-md relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <Search className="h-4 w-4 text-gray-400" />
                      </div>
                      <input
                        type="text"
                        placeholder="Cari mata kuliah, kode MK, atau nama Dosen pengampu..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs placeholder-gray-400 text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue transition-all"
                      />
                    </div>

                    <div className="flex gap-2 shrink-0">
                      <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="bg-gray-50 border border-gray-200 text-xs rounded-xl py-2 px-3 focus:outline-none text-gray-800"
                      >
                        <option value="ALL">Semua Status Lowongan</option>
                        <option value="OPEN">Hanya Lowongan Buka</option>
                        <option value="CLOSED">Hanya Lowongan Tutup</option>
                      </select>
                    </div>
                  </div>

                  {/* Vacancies layout list */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {filteredVacancies.length === 0 ? (
                      <div className="col-span-full bg-white border border-gray-150 rounded-2xl py-12 text-center">
                        <FileSpreadsheet className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                        <h4 className="text-xs font-bold text-gray-800">Tidak Menemukan Lowongan</h4>
                        <p className="text-[11px] text-gray-400 mt-1">Coba gunakan kata kunci pencarian yang berbeda.</p>
                      </div>
                    ) : (
                      filteredVacancies.map((vac) => {
                        const myApp = getApplicationForVacancy(vac.id);
                        return (
                          <div 
                            key={vac.id} 
                            className="bg-white border border-gray-100 rounded-2xl p-5 hover:border-brand-blue hover:shadow-xs transition-all flex flex-col justify-between"
                          >
                            <div className="space-y-3">
                              <div className="flex justify-between items-start gap-2">
                                <span className="font-mono text-[11px] font-bold bg-blue-50 text-brand-blue px-2.5 py-0.5 rounded border border-blue-100">
                                  {vac.courseCode}
                                </span>
                                <VacancyStatusBadge status={vac.status} />
                              </div>

                              <h4 className="text-sm font-bold text-gray-900 leading-snug line-clamp-2">{vac.title}</h4>
                              
                              <div className="space-y-1 text-[11px] text-gray-500">
                                <p className="flex items-center gap-1.5">
                                  <span className="font-bold text-gray-400">Dosen Pengampu:</span> 
                                  <span className="font-medium text-gray-800">{vac.lecturerName}</span>
                                </p>
                                {vac.quota && (
                                  <p className="flex items-center gap-1.5">
                                    <span className="font-bold text-gray-400">Kuota Rekrut:</span> 
                                    <span className="font-semibold text-gray-800">{vac.quota} asisten</span>
                                  </p>
                                )}
                              </div>

                              <p className="text-xs text-gray-600 line-clamp-3 leading-relaxed mt-1">
                                {vac.description}
                              </p>
                            </div>

                            {/* Card Footer Actions */}
                            <div className="pt-4 mt-4 border-t border-gray-50 flex items-center justify-between gap-3">
                              <div className="shrink-0">
                                {myApp ? (
                                  <div className="flex items-center gap-1 text-[10px] font-bold text-brand-blue bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                                    Terdaftar: <StatusBadge status={myApp.status} />
                                  </div>
                                ) : (
                                  <span className="text-[10px] text-gray-400 font-medium">Belum mendaftar</span>
                                )}
                              </div>

                              <button
                                onClick={() => {
                                  setSelectedVacancy(vac);
                                  setError(null);
                                }}
                                className="bg-gray-100 hover:bg-brand-blue hover:text-white text-gray-700 text-xs font-bold py-1.5 px-3 rounded-lg flex items-center gap-1 transition-all"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                Detail & Lamar
                              </button>
                            </div>

                          </div>
                        );
                      })
                    )}
                  </div>

                </div>
              )}

              {/* TAB 3: APPLICATION HISTORY */}
              {activeTab === "history" && (
                <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-xs">
                  <div className="p-5 border-b border-gray-50 bg-gray-50/50">
                    <h3 className="text-sm font-bold text-gray-800">
                      Riwayat Pendaftaran & Keputusan Dosen ({applications.length})
                    </h3>
                  </div>

                  {applications.length === 0 ? (
                    <div className="py-16 text-center">
                      <History className="w-12 h-12 text-gray-300 mx-auto mb-3 animate-pulse" />
                      <h4 className="text-xs font-bold text-gray-800">Riwayat Pendaftaran Kosong</h4>
                      <p className="text-[11px] text-gray-400 mt-1">Anda belum mendaftar pada lowongan asisten manapun.</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs text-gray-700">
                        <thead className="bg-gray-50 text-[10px] uppercase font-bold tracking-wider text-gray-400 border-b border-gray-100">
                          <tr>
                            <th className="px-6 py-4">Mata Kuliah Praktikum</th>
                            <th className="px-6 py-4">GPA Terlampir</th>
                            <th className="px-6 py-4">Tanggal Mendaftar</th>
                            <th className="px-6 py-4">Nama File CV</th>
                            <th className="px-6 py-4">Status Hasil</th>
                            <th className="px-6 py-4">Umpan Balik Dosen</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {applications.map((app) => (
                            <tr key={app.id} className="hover:bg-gray-50/50 transition-colors">
                              <td className="px-6 py-4">
                                <div className="font-bold text-gray-900">{app.vacancyTitle}</div>
                              </td>
                              <td className="px-6 py-4 font-bold text-gray-800">{app.studentGpa.toFixed(2)}</td>
                              <td className="px-6 py-4 text-gray-500">
                                {new Date(app.appliedAt).toLocaleDateString("id-ID", {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric"
                                })}
                              </td>
                              <td className="px-6 py-4 text-gray-500 truncate max-w-[160px]">
                                {app.cvFileName}
                              </td>
                              <td className="px-6 py-4">
                                <StatusBadge status={app.status} />
                              </td>
                              <td className="px-6 py-4 text-gray-600 max-w-xs">
                                {app.notes ? (
                                  <div className="p-2.5 rounded-lg bg-gray-50 border border-gray-150 text-[11px] leading-relaxed">
                                    {app.notes}
                                  </div>
                                ) : (
                                  <span className="text-gray-400 italic">Belum ada catatan dari Dosen</span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: PROFILE */}
              {activeTab === "profile" && (
                <div className="max-w-2xl bg-white border border-gray-100 rounded-2xl shadow-xs overflow-hidden">
                  <div className="p-5 border-b border-gray-50 bg-gray-50/50">
                    <h3 className="text-sm font-bold text-gray-800">Detail Akun & Kontak Mahasiswa</h3>
                  </div>

                  <form onSubmit={handleUpdateProfile} className="p-6 space-y-5">
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                          Nama Lengkap Mahasiswa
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
                          Nomor Induk Mahasiswa (NIM)
                        </label>
                        <input
                          type="text"
                          disabled
                          value={user.nim || ""}
                          className="block w-full px-3.5 py-2.5 bg-gray-100 border border-gray-200 rounded-xl text-xs text-gray-550 cursor-not-allowed"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                          Alamat Email Student UIN
                        </label>
                        <input
                          type="email"
                          required
                          value={profileEmail}
                          onChange={(e) => setProfileEmail(e.target.value)}
                          className="block w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                          Nomor WhatsApp (Aktif)
                        </label>
                        <input
                          type="text"
                          placeholder="Contoh: 085711223344"
                          value={profilePhone}
                          onChange={(e) => setProfilePhone(e.target.value)}
                          className="block w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue"
                        />
                      </div>
                    </div>

                    <div className="pt-4 border-t border-gray-100">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-4 flex items-center gap-1.5">
                        Ganti Kata Sandi (Opsional)
                      </h4>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                            Password Baru
                          </label>
                          <input
                            type="password"
                            placeholder="Isi jika ingin merubah password"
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
                            placeholder="Ulangi password baru"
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
                      Simpan Perubahan
                    </button>

                  </form>
                </div>
              )}
            </>
          )}

        </div>
      </main>

      {/* Vacancy Details Modal */}
      {selectedVacancy && (
        <Modal
          isOpen={true}
          onClose={() => {
            setSelectedVacancy(null);
            setIsApplying(false);
          }}
          title={isApplying ? `Pendaftaran: ${selectedVacancy.title}` : `Detail Lowongan: ${selectedVacancy.title}`}
        >
          {!isApplying ? (
            /* DETAILS VIEW */
            <div className="space-y-4">
              
              <div className="bg-gray-50 p-4 border border-gray-150 rounded-2xl space-y-1.5 text-xs text-gray-600">
                <div className="flex justify-between">
                  <span>Mata Kuliah</span>
                  <strong className="text-gray-900">{selectedVacancy.title}</strong>
                </div>
                <div className="flex justify-between">
                  <span>Kode MK</span>
                  <strong className="text-gray-900 font-mono">{selectedVacancy.courseCode}</strong>
                </div>
                <div className="flex justify-between">
                  <span>Dosen Pengampu</span>
                  <strong className="text-gray-900">{selectedVacancy.lecturerName}</strong>
                </div>
                {selectedVacancy.quota && (
                  <div className="flex justify-between">
                    <span>Kuota Asisten</span>
                    <strong className="text-gray-900">{selectedVacancy.quota} asisten</strong>
                  </div>
                )}
                <div className="flex justify-between items-center">
                  <span>Status Lowongan</span>
                  <VacancyStatusBadge status={selectedVacancy.status} />
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Deskripsi & Peran Asisten:</h4>
                <p className="text-xs text-gray-600 leading-relaxed bg-white border border-gray-100 p-3 rounded-xl">
                  {selectedVacancy.description}
                </p>
              </div>

              <div>
                <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">Persyaratan & Kualifikasi Khusus:</h4>
                <ul className="list-disc pl-5 space-y-1 bg-white border border-gray-100 p-3.5 rounded-xl">
                  {selectedVacancy.requirements.map((req, i) => (
                    <li key={i} className="text-xs text-gray-600 leading-relaxed">{req}</li>
                  ))}
                </ul>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 justify-end border-t border-gray-100 pt-3 mt-4">
                <button
                  type="button"
                  onClick={() => setSelectedVacancy(null)}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold py-2.5 px-4 rounded-xl transition-all"
                >
                  Tutup
                </button>

                {getApplicationForVacancy(selectedVacancy.id) ? (
                  <div className="bg-blue-50 text-brand-blue border border-blue-100 text-xs font-bold py-2.5 px-4 rounded-xl flex items-center gap-1.5">
                    <Check className="w-4 h-4" />
                    Sudah Mendaftar
                  </div>
                ) : selectedVacancy.status === "CLOSED" ? (
                  <div className="bg-gray-100 text-gray-500 border border-gray-200 text-xs font-bold py-2.5 px-4 rounded-xl">
                    Lowongan Ditutup
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setIsApplying(true);
                      setError(null);
                    }}
                    className="bg-brand-blue hover:bg-brand-blue/95 text-white text-xs font-bold py-2.5 px-5 rounded-xl transition-all shadow-xs flex items-center gap-1.5"
                  >
                    Daftar Sekarang
                  </button>
                )}
              </div>
            </div>
          ) : (
            /* APPLICATION FORM VIEW WITH DRAG & DROP */
            <form onSubmit={submitApplication} className="space-y-4">
              
              {/* Info banner */}
              <div className="flex gap-2 p-3 bg-blue-50 rounded-xl text-blue-800 border border-blue-150 text-[11px] leading-relaxed">
                <AlertCircle className="w-4 h-4 text-brand-blue shrink-0 mt-0.5" />
                <p>
                  Pastikan dokumen yang Anda unggah benar dan valid. Dosen pengampu akan melakukan penilaian kualifikasi administrasi berdasarkan lampiran ini.
                </p>
              </div>

              {/* GPA/IPK Input */}
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                  Indeks Prestasi Kumulatif (IPK Saat Ini)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="4"
                  required
                  placeholder="Contoh: 3.75"
                  value={gpa}
                  onChange={(e) => setGpa(e.target.value)}
                  className="block w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue"
                />
              </div>

              {/* File Upload 1: Curriculum Vitae (CV) - REQUIRED */}
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5 flex justify-between">
                  <span>Curriculum Vitae (CV) *</span>
                  <span className="text-[10px] text-rose-500 lowercase">Wajib PDF</span>
                </label>
                
                <div
                  onDragOver={(e) => handleDragOver(e, setCvDragOver)}
                  onDragLeave={(e) => handleDragLeave(e, setCvDragOver)}
                  onDrop={(e) => handleDrop(e, setCvFile, setCvDragOver)}
                  className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all ${
                    cvDragOver ? "border-brand-blue bg-blue-50/50" : "border-gray-200 hover:border-brand-blue"
                  } ${cvFile ? "bg-emerald-50/20 border-emerald-300" : ""}`}
                >
                  <input
                    type="file"
                    id="cvInput"
                    accept=".pdf,.doc,.docx"
                    className="hidden"
                    onChange={(e) => e.target.files && setCvFile(e.target.files[0])}
                  />
                  <label htmlFor="cvInput" className="cursor-pointer block">
                    {cvFile ? (
                      <div className="flex items-center justify-center gap-2 text-emerald-700">
                        <FileText className="w-5 h-5" />
                        <span className="text-xs font-semibold truncate max-w-[240px]">{cvFile.name}</span>
                        <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      </div>
                    ) : (
                      <div className="text-gray-400 space-y-1">
                        <Upload className="w-5 h-5 mx-auto" />
                        <p className="text-xs font-medium text-gray-600">Seret file CV ke sini, atau <span className="text-brand-blue font-bold">pilih berkas</span></p>
                        <p className="text-[10px]">PDF, DOCX maks. 5MB</p>
                      </div>
                    )}
                  </label>
                </div>
              </div>

              {/* File Upload 2: Transkrip Nilai - REQUIRED */}
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5 flex justify-between">
                  <span>Transkrip Nilai Akademik *</span>
                  <span className="text-[10px] text-rose-500 lowercase">Wajib PDF</span>
                </label>
                
                <div
                  onDragOver={(e) => handleDragOver(e, setTransDragOver)}
                  onDragLeave={(e) => handleDragLeave(e, setTransDragOver)}
                  onDrop={(e) => handleDrop(e, setTranscriptFile, setTransDragOver)}
                  className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all ${
                    transDragOver ? "border-brand-blue bg-blue-50/50" : "border-gray-200 hover:border-brand-blue"
                  } ${transcriptFile ? "bg-emerald-50/20 border-emerald-300" : ""}`}
                >
                  <input
                    type="file"
                    id="transInput"
                    accept=".pdf,.jpg,.jpeg,.png"
                    className="hidden"
                    onChange={(e) => e.target.files && setTranscriptFile(e.target.files[0])}
                  />
                  <label htmlFor="transInput" className="cursor-pointer block">
                    {transcriptFile ? (
                      <div className="flex items-center justify-center gap-2 text-emerald-700">
                        <FileText className="w-5 h-5" />
                        <span className="text-xs font-semibold truncate max-w-[240px]">{transcriptFile.name}</span>
                        <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      </div>
                    ) : (
                      <div className="text-gray-400 space-y-1">
                        <Upload className="w-5 h-5 mx-auto" />
                        <p className="text-xs font-medium text-gray-600">Seret file Transkrip ke sini, atau <span className="text-brand-blue font-bold">pilih berkas</span></p>
                        <p className="text-[10px]">PDF, Gambar maks. 5MB</p>
                      </div>
                    )}
                  </label>
                </div>
              </div>

              {/* File Upload 3: Sertifikat Pendukung - OPTIONAL */}
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5 flex justify-between">
                  <span>Sertifikat Pendukung (Opsional)</span>
                  <span className="text-[10px] text-gray-400 lowercase">Opsional</span>
                </label>
                
                <div
                  onDragOver={(e) => handleDragOver(e, setCertDragOver)}
                  onDragLeave={(e) => handleDragLeave(e, setCertDragOver)}
                  onDrop={(e) => handleDrop(e, setCertificateFile, setCertDragOver)}
                  className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all ${
                    certDragOver ? "border-brand-blue bg-blue-50/50" : "border-gray-200 hover:border-brand-blue"
                  } ${certificateFile ? "bg-emerald-50/20 border-emerald-300" : ""}`}
                >
                  <input
                    type="file"
                    id="certInput"
                    accept=".pdf,.jpg,.jpeg,.png,.zip"
                    className="hidden"
                    onChange={(e) => e.target.files && setCertificateFile(e.target.files[0])}
                  />
                  <label htmlFor="certInput" className="cursor-pointer block">
                    {certificateFile ? (
                      <div className="flex items-center justify-center gap-2 text-emerald-700">
                        <Award className="w-5 h-5 text-amber-500" />
                        <span className="text-xs font-semibold truncate max-w-[240px]">{certificateFile.name}</span>
                        <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      </div>
                    ) : (
                      <div className="text-gray-400 space-y-1">
                        <Upload className="w-5 h-5 mx-auto" />
                        <p className="text-xs font-medium text-gray-600">Seret file Sertifikat ke sini, atau <span className="text-brand-blue font-bold">pilih berkas</span></p>
                        <p className="text-[10px]">PDF, Gambar, ZIP maks. 5MB</p>
                      </div>
                    )}
                  </label>
                </div>
              </div>

              {/* Application Submit Actions */}
              <div className="flex gap-2 justify-end border-t border-gray-100 pt-3 mt-4">
                <button
                  type="button"
                  onClick={() => setIsApplying(false)}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold py-2.5 px-4 rounded-xl transition-all"
                >
                  Kembali
                </button>
                <button
                  type="submit"
                  className="bg-brand-blue hover:bg-brand-blue/95 text-white text-xs font-bold py-2.5 px-5 rounded-xl transition-all shadow-xs flex items-center gap-1.5"
                >
                  Kirim Lamaran Anda
                </button>
              </div>

            </form>
          )}
        </Modal>
      )}

    </div>
  );
}
