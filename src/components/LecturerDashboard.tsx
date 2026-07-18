import React, { useState, useEffect } from "react";
import { User, Vacancy, Application } from "../types";
import { Alert, Loader, VacancyStatusBadge, StatusBadge, Modal, AspireLogo } from "./UIComponents";
import { 
  Plus, Edit, Eye, ToggleLeft, ToggleRight, LayoutDashboard, FileText, 
  UserCheck, LogOut, CheckCircle, XCircle, FileSpreadsheet, GraduationCap, 
  Trash2, Calendar, BookOpen, Layers, Award, ClipboardCheck
} from "lucide-react";

interface LecturerDashboardProps {
  user: User;
  token: string;
  onLogout: () => void;
}

type ActiveTab = "dashboard" | "vacancies" | "profile";

export default function LecturerDashboard({ user, token, onLogout }: LecturerDashboardProps) {
  const [activeTab, setActiveTab] = useState<ActiveTab>("dashboard");
  const [vacancies, setVacancies] = useState<Vacancy[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Vacancy Form Modal State
  const [isVacancyModalOpen, setIsVacancyModalOpen] = useState(false);
  const [editingVacancy, setEditingVacancy] = useState<Vacancy | null>(null);
  
  // Vacancy Form Fields
  const [vTitle, setVTitle] = useState("");
  const [vCourseCode, setVCourseCode] = useState("");
  const [vDescription, setVDescription] = useState("");
  const [vRequirements, setVRequirements] = useState<string[]>([""]);
  const [vQuota, setVQuota] = useState<number | "">("");

  // Applicant Review Modal State
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);
  const [selectionNotes, setSelectionNotes] = useState("");

  // Document Preview Modal State
  const [previewDoc, setPreviewDoc] = useState<{ name: string; type: string; content: string } | null>(null);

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
      // Get all vacancies
      const vRes = await fetch("/api/vacancies", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!vRes.ok) throw new Error("Gagal memuat lowongan");
      const vData = await vRes.json();
      
      // Filter vacancies created by this lecturer
      const myVacancies = vData.filter((v: Vacancy) => v.lecturerId === user.id);
      setVacancies(myVacancies);

      // Get applications
      const aRes = await fetch("/api/applications", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!aRes.ok) throw new Error("Gagal memuat pendaftaran");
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

  // Requirement array helpers
  const handleAddRequirement = () => {
    setVRequirements([...vRequirements, ""]);
  };

  const handleRemoveRequirement = (index: number) => {
    const nextReqs = [...vRequirements];
    nextReqs.splice(index, 1);
    setVRequirements(nextReqs.length ? nextReqs : [""]);
  };

  const handleRequirementChange = (index: number, value: string) => {
    const nextReqs = [...vRequirements];
    nextReqs[index] = value;
    setVRequirements(nextReqs);
  };

  // Open modal to create vacancy
  const handleOpenCreateModal = () => {
    setEditingVacancy(null);
    setVTitle("");
    setVCourseCode("");
    setVDescription("");
    setVRequirements([""]);
    setVQuota("");
    setError(null);
    setIsVacancyModalOpen(true);
  };

  // Open modal to edit vacancy
  const handleOpenEditModal = (vac: Vacancy) => {
    setEditingVacancy(vac);
    setVTitle(vac.title);
    setVCourseCode(vac.courseCode);
    setVDescription(vac.description);
    setVRequirements(vac.requirements.length ? vac.requirements : [""]);
    setVQuota(vac.quota || "");
    setError(null);
    setIsVacancyModalOpen(true);
  };

  // Submit vacancy creation / update
  const handleVacancySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const payload = {
      title: vTitle,
      courseCode: vCourseCode,
      description: vDescription,
      requirements: vRequirements.filter((r) => r.trim() !== ""),
      quota: vQuota || undefined
    };

    try {
      const url = editingVacancy ? `/api/vacancies/${editingVacancy.id}` : "/api/vacancies";
      const method = editingVacancy ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Gagal menyimpan lowongan");

      setSuccess(data.message);
      setIsVacancyModalOpen(false);
      loadData();
    } catch (err: any) {
      setError(err.message);
    }
  };

  // Toggle vacancy status (OPEN/CLOSED)
  const handleToggleStatus = async (vac: Vacancy) => {
    setError(null);
    setSuccess(null);
    const newStatus = vac.status === "OPEN" ? "CLOSED" : "OPEN";
    try {
      const res = await fetch(`/api/vacancies/${vac.id}/status`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Gagal merubah status lowongan");

      setSuccess(data.message);
      loadData();
    } catch (err: any) {
      setError(err.message);
    }
  };

  // Handle Selection (ACCEPTED or REJECTED)
  const handleSelectionSubmit = async (status: "ACCEPTED" | "REJECTED") => {
    if (!selectedApplication) return;
    setError(null);
    setSuccess(null);

    try {
      const res = await fetch(`/api/applications/${selectedApplication.id}/select`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status, notes: selectionNotes })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Gagal melakukan seleksi");

      setSuccess(data.message);
      setSelectedApplication(null);
      setSelectionNotes("");
      loadData();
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
      
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } catch (err: any) {
      setError(err.message);
    }
  };

  // Helper mock document viewer contents
  const triggerDocumentPreview = (fileName: string, type: string) => {
    let mockContent = "";
    if (type === "CV") {
      mockContent = `--- DOKUMEN CURRICULUM VITAE ---\nNama: ${selectedApplication?.studentName}\nNIM: ${selectedApplication?.studentNim}\nEmail: ${selectedApplication?.studentId}@student.uinjkt.ac.id\n\nPendidikan:\n- Teknik Informatika, UIN Syarif Hidayatullah Jakarta (Semester 4)\n- IPK Saat Ini: ${selectedApplication?.studentGpa}\n\nKeahlian Teknik:\n- HTML5, CSS3, Tailwind CSS\n- JavaScript, TypeScript, React.js, Node.js, Express.js\n- Git, MySQL, REST APIs\n\nOrganisasi & Pengalaman:\n- Anggota Divisi Keilmuan HMPS Teknik Informatika\n- Peserta sertifikasi pengembangan web dasar\n- Menyelesaikan proyek web full-stack portofolio pribadi`;
    } else if (type === "TRANSCRIPT") {
      mockContent = `--- DOKUMEN TRANSKRIP AKADEMIK SEMENTARA ---\nKEMENTERIAN AGAMA RI\nUIN SYARIF HIDAYATULLAH JAKARTA\nFAKULTAS SAINS DAN TEKNOLOGI\n\nNama Mahasiswa : ${selectedApplication?.studentName}\nNIM : ${selectedApplication?.studentNim}\nProgram Studi  : Teknik Informatika\n\nNo  | Kode    | Mata Kuliah               | SKS | Nilai\n--------------------------------------------------------\n1   | INF-101 | Dasar Pemrograman         | 3   | A\n2   | INF-104 | Struktur Data            | 3   | A-\n3   | INF-201 | Basis Data               | 3   | A\n4   | INF-203 | Pemrograman Web          | 4   | A\n5   | INF-205 | Matematika Diskrit       | 3   | B+\n6   | INF-208 | Aljabar Linier           | 3   | A-\n--------------------------------------------------------\nINDEKS PRESTASI KUMULATIF (IPK): ${selectedApplication?.studentGpa}`;
    } else if (type === "CERTIFICATE") {
      mockContent = `--- SERTIFIKAT PRESTASI & KOMPETENSI ---\n\nDiberikan kepada:\n${selectedApplication?.studentName.toUpperCase()}\n\nAtas partisipasi dan kelulusan dalam:\n"PENGEMBANGAN TEKNOLOGI WEB MODERN DAN REKAYASA PERANGKAT LUNAK"\n\nDiselenggarakan oleh Laboratorium Informatika UIN Syarif Hidayatullah Jakarta.\nPredikat: Sangat Memuaskan\nTanggal Terbit: 2026-02-12\n\nSertifikasi ini memvalidasi kemampuan teknis dalam merancang arsitektur aplikasi berbasis modul reaktif.`;
    }

    setPreviewDoc({
      name: fileName,
      type,
      content: mockContent
    });
  };

  // Filter lists for quick stats
  const pendingApps = applications.filter((a) => a.status === "PENDING");
  const acceptedApps = applications.filter((a) => a.status === "ACCEPTED");

  return (
    <div className="min-h-screen bg-white flex flex-col md:flex-row">
      
      {/* SIDEBAR (BLUE DOMINANT) */}
      <aside className="w-full md:w-64 bg-brand-blue text-slate-100 flex flex-col shrink-0 border-r border-brand-blue-dark/40 shadow-lg font-sans">
        
        {/* Brand */}
        <div className="p-5 border-b border-brand-blue-dark/40 flex flex-col gap-2">
          <div className="flex items-center gap-3">
            <AspireLogo className="w-9 h-9 shrink-0" strokeColor="#ffffff" fillColor="#FFD700" />
            <div>
              <h2 className="font-extrabold text-base tracking-tight text-white">ASPIRE</h2>
              <p className="text-[9px] text-brand-yellow font-extrabold uppercase tracking-widest">PANEL DOSEN</p>
            </div>
          </div>
          {/* Tagline inside Dashboard Sidebar */}
          <p className="text-[9px] text-brand-yellow font-semibold tracking-wider uppercase mt-1 text-center bg-black/15 py-1 rounded-md border border-brand-blue-dark/30">
            ✨ Connect Talent with Opportunity
          </p>
        </div>

        {/* User Info Capsule */}
        <div className="px-6 py-4 border-b border-brand-blue-dark/40 bg-black/10">
          <p className="text-[10px] text-slate-300 uppercase tracking-widest font-bold">Selamat datang,</p>
          <p className="text-sm font-bold text-white truncate mt-0.5">{user.name}</p>
          <div className="inline-flex items-center gap-1 text-[10px] bg-brand-yellow text-brand-blue-dark px-2 py-0.5 rounded mt-1.5 font-extrabold shadow-2xs">
            NIP: {user.nip}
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
            <LayoutDashboard className="w-5 h-5 shrink-0" />
            <span>Dashboard Dosen</span>
          </button>

          <button
            onClick={() => { setActiveTab("vacancies"); setError(null); setSuccess(null); }}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold tracking-wide transition-all cursor-pointer ${
              activeTab === "vacancies"
                ? "bg-brand-blue-dark text-white border-l-4 border-brand-yellow shadow-md"
                : "text-slate-150 hover:bg-white/10 hover:text-white"
            }`}
          >
            <div className="flex items-center gap-3">
              <FileSpreadsheet className="w-5 h-5 shrink-0" />
              <span>Kelola Lowongan</span>
            </div>
            {vacancies.length > 0 && (
              <span className="bg-brand-yellow text-brand-blue-dark text-[10px] font-extrabold px-2 py-0.5 rounded shadow-2xs">
                {vacancies.length}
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
            <BookOpen className="w-5 h-5 shrink-0" />
            <span>Profil Dosen</span>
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

      {/* MAIN CONTENT */}
      <main className="flex-1 bg-white overflow-y-auto">
        
        {/* Topbar */}
        <header className="border-b border-gray-100 bg-white px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-gray-900">
              {activeTab === "dashboard" && "Dashboard Seleksi Asisten"}
              {activeTab === "vacancies" && "Daftar Lowongan Asisten Anda"}
              {activeTab === "profile" && "Edit Profil Dosen"}
            </h1>
            <p className="text-xs text-gray-500">
              {activeTab === "dashboard" && "Tinjau lamaran mahasiswa, lakukan seleksi administrasi berkas"}
              {activeTab === "vacancies" && "Pasang baru atau perbarui detail kualifikasi asisten asuhan praktikum"}
              {activeTab === "profile" && "Kelola rincian data diri dosen pengampu mata kuliah"}
            </p>
          </div>
          <button 
            onClick={loadData}
            className="text-xs font-bold text-brand-blue flex items-center gap-1 hover:underline"
          >
            Muat Ulang Data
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
            <Loader label="Mengambil data pendaftaran & lowongan..." />
          ) : (
            <>
              {/* TAB 1: LECTURER DASHBOARD */}
              {activeTab === "dashboard" && (
                <div className="space-y-8">
                  
                  {/* Stats Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                    <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-xs flex items-center gap-4">
                      <div className="bg-blue-50 text-brand-blue p-3.5 rounded-xl">
                        <FileSpreadsheet className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Lowongan Terbit</p>
                        <p className="text-2xl font-black text-gray-950 mt-0.5">{vacancies.length}</p>
                      </div>
                    </div>

                    <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-xs flex items-center gap-4">
                      <div className="bg-amber-50 text-amber-600 p-3.5 rounded-xl">
                        <UserCheck className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Perlu Ditinjau</p>
                        <p className="text-2xl font-black text-gray-950 mt-0.5">{pendingApps.length}</p>
                      </div>
                    </div>

                    <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-xs flex items-center gap-4">
                      <div className="bg-emerald-50 text-emerald-600 p-3.5 rounded-xl">
                        <CheckCircle className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Lolos Administrasi</p>
                        <p className="text-2xl font-black text-gray-950 mt-0.5">{acceptedApps.length}</p>
                      </div>
                    </div>
                  </div>

                  {/* Applicants Table card */}
                  <div className="bg-white border border-gray-100 rounded-2xl shadow-xs overflow-hidden">
                    <div className="p-5 border-b border-gray-50 flex items-center justify-between bg-gray-50/50">
                      <h3 className="text-sm font-bold text-gray-800">
                        Antrean Seleksi Administrasi Mahasiswa ({applications.length})
                      </h3>
                      <p className="text-[11px] text-gray-400 font-medium">Klik aksi review untuk membuka berkas dokumen</p>
                    </div>

                    {applications.length === 0 ? (
                      <div className="py-16 text-center">
                        <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-3 border border-blue-100 text-brand-blue">
                          <ClipboardCheck className="w-8 h-8" />
                        </div>
                        <h4 className="text-sm font-bold text-gray-800">Tidak Ada Lamaran Masuk</h4>
                        <p className="text-xs text-gray-400 mt-1 max-w-sm mx-auto">
                          Belum ada mahasiswa yang mendaftar pada mata kuliah asuhan Anda. Lowongan Anda yang berstatus Buka akan tampil di panel mahasiswa.
                        </p>
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs text-gray-700">
                          <thead className="bg-gray-50 text-[10px] uppercase font-bold tracking-wider text-gray-400 border-b border-gray-100">
                            <tr>
                              <th className="px-6 py-4">Mata Kuliah Lowongan</th>
                              <th className="px-6 py-4">NIM</th>
                              <th className="px-6 py-4">Nama Pendaftar</th>
                              <th className="px-6 py-4 text-center">IPK / GPA</th>
                              <th className="px-6 py-4">Tanggal Daftar</th>
                              <th className="px-6 py-4 text-center">Status</th>
                              <th className="px-6 py-4 text-right">Aksi</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100">
                            {applications.map((app) => (
                              <tr key={app.id} className="hover:bg-gray-50/50 transition-colors">
                                <td className="px-6 py-4">
                                  <div className="font-bold text-gray-900">{app.vacancyTitle}</div>
                                </td>
                                <td className="px-6 py-4 font-mono text-gray-500">{app.studentNim}</td>
                                <td className="px-6 py-4 font-semibold text-gray-800">{app.studentName}</td>
                                <td className="px-6 py-4 text-center">
                                  <span className={`font-bold px-2 py-0.5 rounded text-xs ${
                                    app.studentGpa >= 3.5 ? "text-emerald-700 bg-emerald-50" : "text-gray-700 bg-gray-50"
                                  }`}>
                                    {app.studentGpa.toFixed(2)}
                                  </span>
                                </td>
                                <td className="px-6 py-4 text-gray-500">
                                  {new Date(app.appliedAt).toLocaleDateString("id-ID", {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric"
                                  })}
                                </td>
                                <td className="px-6 py-4 text-center">
                                  <StatusBadge status={app.status} />
                                </td>
                                <td className="px-6 py-4 text-right">
                                  <button
                                    onClick={() => {
                                      setSelectedApplication(app);
                                      setSelectionNotes(app.notes || "");
                                    }}
                                    className="inline-flex items-center gap-1 bg-brand-blue text-white text-[11px] font-semibold py-1.5 px-3 rounded-lg hover:bg-brand-blue/90 shadow-xs transition-colors"
                                  >
                                    <Eye className="w-3.5 h-3.5" />
                                    Tinjau Berkas
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                </div>
              )}

              {/* TAB 2: VACANCIES MANAGEMENT */}
              {activeTab === "vacancies" && (
                <div className="space-y-6">
                  
                  {/* Publisher Banner */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-gray-50 p-4 border border-gray-150 rounded-2xl gap-4">
                    <div>
                      <h3 className="font-bold text-sm text-gray-800">Pasang Lowongan Asisten Akademik</h3>
                      <p className="text-xs text-gray-500 mt-0.5">Tulis kriteria kualifikasi asisten secara detail untuk mendapatkan asisten terbaik.</p>
                    </div>
                    <button
                      onClick={handleOpenCreateModal}
                      className="bg-brand-blue hover:bg-brand-blue/95 text-white font-bold text-xs py-2.5 px-4 rounded-xl flex items-center gap-2 shadow-sm transition-all shrink-0"
                    >
                      <Plus className="w-4 h-4" />
                      Tambah Lowongan Baru
                    </button>
                  </div>

                  {/* Vacancy table / cards */}
                  <div className="grid grid-cols-1 gap-4">
                    {vacancies.length === 0 ? (
                      <div className="bg-white border border-gray-100 rounded-2xl py-12 text-center shadow-xs">
                        <FileSpreadsheet className="w-12 h-12 text-gray-350 mx-auto mb-3" />
                        <h4 className="text-xs font-bold text-gray-800">Belum Ada Lowongan</h4>
                        <p className="text-[11px] text-gray-400 mt-1">Anda belum membuat lowongan asisten praktikum saat ini.</p>
                      </div>
                    ) : (
                      vacancies.map((vac) => (
                        <div key={vac.id} className="bg-white border border-gray-100 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row justify-between gap-6 hover:border-gray-200 transition-all">
                          
                          <div className="space-y-2.5 flex-1">
                            <div className="flex flex-wrap items-center gap-2.5">
                              <span className="font-mono text-xs font-bold bg-blue-50 text-brand-blue px-2.5 py-0.5 rounded border border-blue-100">
                                {vac.courseCode}
                              </span>
                              <VacancyStatusBadge status={vac.status} />
                              {vac.quota && (
                                <span className="text-xs text-gray-500 font-medium">
                                  Kuota: {vac.quota} asisten
                                </span>
                              )}
                            </div>
                            
                            <h4 className="text-base font-bold text-gray-900">{vac.title}</h4>
                            <p className="text-xs text-gray-600 leading-relaxed max-w-3xl">{vac.description}</p>
                            
                            <div className="pt-2">
                              <h5 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">Persyaratan Kualifikasi:</h5>
                              <ul className="list-disc pl-5 space-y-1">
                                {vac.requirements.map((req, i) => (
                                  <li key={i} className="text-xs text-gray-500">{req}</li>
                                ))}
                              </ul>
                            </div>
                          </div>

                          {/* Vacancy Actions */}
                          <div className="flex md:flex-col gap-2 justify-end shrink-0 md:border-l md:border-gray-50 md:pl-6 min-w-[160px]">
                            <button
                              onClick={() => handleToggleStatus(vac)}
                              className={`text-xs font-bold py-2 px-3 rounded-xl border flex items-center justify-center gap-1.5 transition-all ${
                                vac.status === "OPEN"
                                  ? "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100"
                                  : "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                              }`}
                            >
                              {vac.status === "OPEN" ? (
                                <>
                                  <ToggleRight className="w-4 h-4 text-amber-600" />
                                  Tutup Lowongan
                                </>
                              ) : (
                                <>
                                  <ToggleLeft className="w-4 h-4 text-emerald-650" />
                                  Buka Lowongan
                                </>
                              )}
                            </button>

                            <button
                              onClick={() => handleOpenEditModal(vac)}
                              className="bg-gray-50 hover:bg-gray-100 text-gray-700 font-bold text-xs py-2 px-3 rounded-xl border border-gray-200 flex items-center justify-center gap-1.5 transition-all"
                            >
                              <Edit className="w-4 h-4 text-gray-500" />
                              Edit Kualifikasi
                            </button>
                          </div>

                        </div>
                      ))
                    )}
                  </div>

                </div>
              )}

              {/* TAB 3: PROFILE */}
              {activeTab === "profile" && (
                <div className="max-w-2xl bg-white border border-gray-100 rounded-2xl shadow-xs overflow-hidden">
                  <div className="p-5 border-b border-gray-50 bg-gray-50/50">
                    <h3 className="text-sm font-bold text-gray-800">Detail Akun Dosen Pengampu</h3>
                  </div>

                  <form onSubmit={handleUpdateProfile} className="p-6 space-y-5">
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                          Nama Dosen Lengkap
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
                          Nomor Induk Pegawai (NIP)
                        </label>
                        <input
                          type="text"
                          disabled
                          value={user.nip || ""}
                          className="block w-full px-3.5 py-2.5 bg-gray-100 border border-gray-200 rounded-xl text-xs text-gray-500 cursor-not-allowed"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                          Alamat Email UIN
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
                          Nomor Telepon / WA (Aktif)
                        </label>
                        <input
                          type="text"
                          placeholder="Contoh: 081234567890"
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

      {/* Vacancy Modal (Create / Edit) */}
      {isVacancyModalOpen && (
        <Modal
          isOpen={true}
          onClose={() => setIsVacancyModalOpen(false)}
          title={editingVacancy ? "Edit Detail Lowongan" : "Terbitkan Lowongan Baru"}
        >
          <form onSubmit={handleVacancySubmit} className="space-y-4">
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                  Mata Kuliah Praktikum
                </label>
                <input
                  type="text"
                  required
                  value={vTitle}
                  onChange={(e) => setVTitle(e.target.value)}
                  placeholder="Contoh: Pemrograman Berbasis Web"
                  className="block w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                  Kode MK
                </label>
                <input
                  type="text"
                  required
                  value={vCourseCode}
                  onChange={(e) => setVCourseCode(e.target.value)}
                  placeholder="Contoh: INF-203"
                  className="block w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-1">
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                  Kuota Asisten (Orang)
                </label>
                <input
                  type="number"
                  min="1"
                  value={vQuota}
                  onChange={(e) => setVQuota(e.target.value === "" ? "" : Number(e.target.value))}
                  placeholder="Contoh: 3"
                  className="block w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue"
                />
              </div>
              <div className="sm:col-span-2">
                <p className="text-[10px] text-gray-400 mt-6">
                  *Tentukan estimasi jumlah asisten yang dibutuhkan untuk melayani beban kerja modul kelas.
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                Deskripsi Tugas / Cakupan Materi
              </label>
              <textarea
                required
                rows={3}
                value={vDescription}
                onChange={(e) => setVDescription(e.target.value)}
                placeholder="Tulis cakupan tugas asisten, jadwal praktikum umum, atau gambaran modul..."
                className="block w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                  Kriteria & Persyaratan Khusus
                </label>
                <button
                  type="button"
                  onClick={handleAddRequirement}
                  className="text-xs text-brand-blue hover:underline font-bold flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Tambah Kriteria
                </button>
              </div>

              <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
                {vRequirements.map((req, index) => (
                  <div key={index} className="flex gap-2 items-center">
                    <input
                      type="text"
                      required
                      value={req}
                      onChange={(e) => handleRequirementChange(index, e.target.value)}
                      placeholder={`Persyaratan ke-${index + 1}`}
                      className="flex-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveRequirement(index)}
                      className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-2 justify-end border-t border-gray-100 pt-3 mt-4">
              <button
                type="button"
                onClick={() => setIsVacancyModalOpen(false)}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold py-2 px-4 rounded-xl transition-colors"
              >
                Batal
              </button>
              <button
                type="submit"
                className="bg-brand-blue hover:bg-brand-blue/95 text-white text-xs font-bold py-2 px-4 rounded-xl transition-colors"
              >
                {editingVacancy ? "Simpan Perubahan" : "Terbitkan Lowongan"}
              </button>
            </div>

          </form>
        </Modal>
      )}

      {/* Applicant Selection & Document review Modal */}
      {selectedApplication && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedApplication(null)}
          title={`Review Pendaftar: ${selectedApplication.studentName}`}
        >
          <div className="space-y-4">
            
            {/* Student Profile Capsule */}
            <div className="bg-gray-50 p-4 border border-gray-150 rounded-2xl">
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-[10px] uppercase font-bold text-gray-400">Nama Pendaftar</span>
                  <p className="font-bold text-gray-800 mt-0.5">{selectedApplication.studentName}</p>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-gray-400">NIM / Student ID</span>
                  <p className="font-mono text-gray-700 mt-0.5">{selectedApplication.studentNim}</p>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-gray-400">IPK Saat Ini (GPA)</span>
                  <p className="font-bold text-brand-blue text-sm mt-0.5">{selectedApplication.studentGpa.toFixed(2)}</p>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-gray-400">Status Seleksi</span>
                  <div className="mt-0.5">
                    <StatusBadge status={selectedApplication.status} />
                  </div>
                </div>
              </div>
            </div>

            {/* Document list */}
            <div>
              <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Berkas Dokumen Lampiran:</h4>
              <div className="space-y-2">
                
                {/* CV row */}
                <div className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-xl hover:border-brand-blue transition-colors">
                  <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-red-500" />
                    <div>
                      <p className="text-xs font-bold text-gray-800">Curriculum Vitae (CV)</p>
                      <p className="text-[10px] text-gray-400 truncate max-w-[200px]">{selectedApplication.cvFileName}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => triggerDocumentPreview(selectedApplication.cvFileName, "CV")}
                    className="text-xs font-bold text-brand-blue hover:underline"
                  >
                    Buka Dokumen
                  </button>
                </div>

                {/* Transcript row */}
                <div className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-xl hover:border-brand-blue transition-colors">
                  <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-blue-500" />
                    <div>
                      <p className="text-xs font-bold text-gray-800">Transkrip Nilai Semester</p>
                      <p className="text-[10px] text-gray-400 truncate max-w-[200px]">{selectedApplication.transcriptFileName}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => triggerDocumentPreview(selectedApplication.transcriptFileName, "TRANSCRIPT")}
                    className="text-xs font-bold text-brand-blue hover:underline"
                  >
                    Buka Dokumen
                  </button>
                </div>

                {/* Certificate row (Optional) */}
                {selectedApplication.certificateFileName ? (
                  <div className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-xl hover:border-brand-blue transition-colors">
                    <div className="flex items-center gap-2">
                      <Award className="w-5 h-5 text-amber-500" />
                      <div>
                        <p className="text-xs font-bold text-gray-800">Sertifikat Pendukung</p>
                        <p className="text-[10px] text-gray-400 truncate max-w-[200px]">{selectedApplication.certificateFileName}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => triggerDocumentPreview(selectedApplication.certificateFileName, "CERTIFICATE")}
                      className="text-xs font-bold text-brand-blue hover:underline"
                    >
                      Buka Dokumen
                    </button>
                  </div>
                ) : (
                  <p className="text-[10px] text-gray-400 italic">Sertifikat pendukung tidak dilampirkan oleh mahasiswa.</p>
                )}

              </div>
            </div>

            {/* Decision Notes inputs */}
            <div className="pt-4 border-t border-gray-150">
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                Catatan Seleksi Administrasi (Ditampilkan ke Mahasiswa)
              </label>
              <textarea
                rows={2}
                value={selectionNotes}
                onChange={(e) => setSelectionNotes(e.target.value)}
                placeholder="Tulis alasan kelulusan atau alasan penolakan berkas..."
                className="block w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue"
              />
            </div>

            {/* Selection actions buttons */}
            <div className="flex justify-between items-center pt-4 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setSelectedApplication(null)}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold py-2.5 px-4 rounded-xl transition-colors"
              >
                Tutup
              </button>
              
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleSelectionSubmit("REJECTED")}
                  className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold py-2.5 px-4 rounded-xl transition-all flex items-center gap-1"
                >
                  <XCircle className="w-4 h-4" />
                  Tolak Berkas
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectionSubmit("ACCEPTED")}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2.5 px-4 rounded-xl shadow-xs transition-all flex items-center gap-1"
                >
                  <CheckCircle className="w-4 h-4" />
                  Lolos Seleksi
                </button>
              </div>
            </div>

          </div>
        </Modal>
      )}

      {/* Document Viewer Modal Overlay */}
      {previewDoc && (
        <div className="fixed inset-0 z-[60] overflow-y-auto">
          <div className="fixed inset-0 bg-black/75 backdrop-blur-xs" onClick={() => setPreviewDoc(null)} />
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="relative transform overflow-hidden rounded-2xl bg-slate-900 border border-slate-800 text-white shadow-2xl w-full max-w-2xl p-6">
              
              {/* Header */}
              <div className="flex justify-between items-center border-b border-slate-800 pb-3 mb-4">
                <div>
                  <h4 className="text-xs uppercase font-bold text-brand-yellow">Preview Lampiran Dokumen</h4>
                  <p className="text-sm font-bold text-slate-100 truncate mt-0.5">{previewDoc.name}</p>
                </div>
                <button
                  onClick={() => setPreviewDoc(null)}
                  className="text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 p-1 rounded-full"
                >
                  &times;
                </button>
              </div>

              {/* Document Mock Paper */}
              <div className="bg-white text-slate-800 p-6 sm:p-8 rounded-xl font-mono text-xs shadow-inner overflow-y-auto max-h-[420px] leading-relaxed whitespace-pre-wrap border border-slate-200">
                {previewDoc.content}
              </div>

              <div className="mt-4 flex justify-end">
                <button
                  onClick={() => setPreviewDoc(null)}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs py-2 px-4 rounded-xl border border-slate-750"
                >
                  Tutup Berkas
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}
