import express from "express";
import fs from "fs";
import path from "path";
import { createServer as createViteServer } from "vite";
import { User, Vacancy, Application, DashboardStats, UserRole, UserStatus, ApplicationStatus, VacancyStatus } from "./src/types";

const PORT = 3000;
const DB_FILE = path.join(process.cwd(), "database.json");

// Define basic schema for the JSON database
interface DatabaseSchema {
  users: User[];
  vacancies: Vacancy[];
  applications: Application[];
}

// Initial seed data to hydrate the application on first boot
const DEFAULT_DATABASE: DatabaseSchema = {
  users: [
    {
      id: "admin@uinjkt.ac.id",
      name: "Admin ASPIRE",
      email: "admin@uinjkt.ac.id",
      role: "ADMIN",
      status: "ACTIVE",
      password: "password123",
      phoneNumber: "081234567890"
    },
    {
      id: "198501012015031002",
      name: "Dr. Yusuf Malik, M.T.",
      email: "yusuf.malik@uinjkt.ac.id",
      role: "LECTURER",
      status: "ACTIVE",
      nip: "198501012015031002",
      password: "password123",
      phoneNumber: "081298765432"
    },
    {
      id: "197908122009122003",
      name: "Siti Rahma, M.Kom.",
      email: "siti.rahma@uinjkt.ac.id",
      role: "LECTURER",
      status: "ACTIVE",
      nip: "197908122009122003",
      password: "password123",
      phoneNumber: "081211223344"
    },
    {
      id: "199203152020011004",
      name: "Ahmad Fauzi, M.Si.",
      email: "ahmad.fauzi@uinjkt.ac.id",
      role: "LECTURER",
      status: "PENDING",
      nip: "199203152020011004",
      password: "password123",
      phoneNumber: "081344556677"
    },
    {
      id: "11220910000045",
      name: "Faisal Ridho",
      email: "faisal.ridho@student.uinjkt.ac.id",
      role: "STUDENT",
      status: "ACTIVE",
      nim: "11220910000045",
      password: "password123",
      phoneNumber: "085711223344"
    },
    {
      id: "11220910000088",
      name: "Annisa Putri",
      email: "annisa.putri@student.uinjkt.ac.id",
      role: "STUDENT",
      status: "ACTIVE",
      nim: "11220910000088",
      password: "password123",
      phoneNumber: "085844332211"
    },
    {
      id: "11220910000102",
      name: "Rian Kurniawan",
      email: "rian.k@student.uinjkt.ac.id",
      role: "STUDENT",
      status: "PENDING",
      nim: "11220910000102",
      password: "password123",
      phoneNumber: "089988776655"
    }
  ],
  vacancies: [
    {
      id: "vac-001",
      title: "Asisten Praktikum Pemrograman Web",
      courseCode: "INF-203",
      description: "Dibutuhkan asisten praktikum untuk membimbing mahasiswa semester 4 dalam materi React, Express, dan Tailwind CSS. Tugas meliputi mendampingi sesi praktikum di laboratorium, menilai tugas mingguan, dan memberikan asistensi proyek akhir mahasiswa.",
      requirements: [
        "IPK minimal 3.30",
        "Nilai mata kuliah Pemrograman Web minimal A-",
        "Menguasai dasar HTML, CSS, JavaScript, dan React/Node.js",
        "Komunikatif, disiplin, dan bertanggung jawab"
      ],
      lecturerId: "198501012015031002",
      lecturerName: "Dr. Yusuf Malik, M.T.",
      quota: 3,
      status: "OPEN",
      createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: "vac-002",
      title: "Asisten Praktikum Struktur Data",
      courseCode: "INF-104",
      description: "Membantu dosen dalam mengajar sesi praktikum Struktur Data menggunakan bahasa C++ / Java. Melakukan review kode program mahasiswa, memeriksa tugas-tugas algoritma dasar (Sorting, Searching, Linked List, Tree), dan menjaga ketertiban laboratorium.",
      requirements: [
        "IPK minimal 3.25",
        "Nilai mata kuliah Struktur Data minimal A",
        "Memiliki pemahaman kuat tentang konsep OOP dan kompleksitas algoritma (Big O)",
        "Pernah menjadi asisten praktikum atau aktif di organisasi laboratorium menjadi nilai tambah"
      ],
      lecturerId: "197908122009122003",
      lecturerName: "Siti Rahma, M.Kom.",
      quota: 2,
      status: "OPEN",
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: "vac-003",
      title: "Asisten Praktikum Basis Data",
      courseCode: "INF-201",
      description: "Membimbing praktikum Basis Data, membimbing rancangan skema relasional, menulis query SQL kompleks (joins, subqueries, triggers), dan administrasi database MySQL/PostgreSQL.",
      requirements: [
        "IPK minimal 3.40",
        "Menguasai SQL DDL & DML dengan fasih",
        "Nilai mata kuliah Basis Data minimal A"
      ],
      lecturerId: "198501012015031002",
      lecturerName: "Dr. Yusuf Malik, M.T.",
      quota: 4,
      status: "CLOSED",
      createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString()
    }
  ],
  applications: [
    {
      id: "app-001",
      vacancyId: "vac-001",
      vacancyTitle: "Asisten Praktikum Pemrograman Web",
      studentId: "11220910000045",
      studentName: "Faisal Ridho",
      studentNim: "11220910000045",
      studentGpa: 3.65,
      cvFileName: "cv_faisal_ridho.pdf",
      cvData: "CV content placeholder (Base64)",
      transcriptFileName: "transkrip_faisal.pdf",
      transcriptData: "Transcript content placeholder (Base64)",
      certificateFileName: "sertifikat_webdev.pdf",
      certificateData: "Certificate content placeholder (Base64)",
      status: "PENDING",
      appliedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: "app-002",
      vacancyId: "vac-002",
      vacancyTitle: "Asisten Praktikum Struktur Data",
      studentId: "11220910000088",
      studentName: "Annisa Putri",
      studentNim: "11220910000088",
      studentGpa: 3.78,
      cvFileName: "cv_annisa_putri.pdf",
      cvData: "CV content placeholder (Base64)",
      transcriptFileName: "transkrip_annisa.pdf",
      transcriptData: "Transcript content placeholder (Base64)",
      certificateFileName: "sertifikat_lomba_programming.pdf",
      certificateData: "Certificate content placeholder (Base64)",
      status: "ACCEPTED",
      notes: "Selamat, berkas administrasi Anda memenuhi semua kualifikasi. Anda dinyatakan lolos seleksi administratif.",
      appliedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
    }
  ]
};

// Database utility helpers
function readDB(): DatabaseSchema {
  try {
    if (!fs.existsSync(DB_FILE)) {
      fs.writeFileSync(DB_FILE, JSON.stringify(DEFAULT_DATABASE, null, 2), "utf8");
      return DEFAULT_DATABASE;
    }
    const data = fs.readFileSync(DB_FILE, "utf8");
    return JSON.parse(data);
  } catch (err) {
    console.error("Error reading database file, using fallback default:", err);
    return DEFAULT_DATABASE;
  }
}

function writeDB(data: DatabaseSchema) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf8");
  } catch (err) {
    console.error("Error writing database file:", err);
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "50mb" })); // Increase limit for base64 file payloads

  // Auth helper middleware
  const authenticateUser = (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res.status(401).json({ message: "Otorisasi diperlukan" });
      return;
    }
    const userId = authHeader.split(" ")[1];
    const db = readDB();
    const user = db.users.find((u) => u.id === userId);
    if (!user) {
      res.status(401).json({ message: "Sesi tidak valid, silakan login kembali" });
      return;
    }
    req.user = user;
    next();
  };

  // Auth endpoints
  app.post("/api/auth/login", (req, res) => {
    const { identifier, password } = req.body;
    if (!identifier || !password) {
      res.status(400).json({ message: "NIM / NIP / Email dan Password harus diisi" });
      return;
    }

    const db = readDB();
    // Identifier can be NIM (Student), NIP (Lecturer), or Email (Admin / Any)
    const user = db.users.find(
      (u) =>
        (u.id === identifier ||
          u.email === identifier ||
          u.nim === identifier ||
          u.nip === identifier) &&
        u.password === password
    );

    if (!user) {
      res.status(401).json({ message: "Kredensial salah" });
      return;
    }

    if (user.status === "PENDING") {
      res.status(403).json({
        message: "Akun Anda belum aktif. Silakan hubungi Admin untuk melakukan aktivasi akun.",
        status: "PENDING"
      });
      return;
    }

    // Exclude password in return
    const { password: _, ...userWithoutPassword } = user;
    res.json({
      user: userWithoutPassword,
      token: user.id // We use the ID as a simple token in this full-stack example
    });
  });

  app.post("/api/auth/register", (req, res) => {
    const { identifier, name, email, password, confirmPassword } = req.body;

    if (!identifier || !name || !email || !password || !confirmPassword) {
      res.status(400).json({ message: "Semua field wajib diisi" });
      return;
    }

    if (password !== confirmPassword) {
      res.status(400).json({ message: "Konfirmasi password tidak cocok" });
      return;
    }

    const db = readDB();
    // Check if user already exists
    const exists = db.users.some(
      (u) => u.id === identifier || u.email === email || u.nim === identifier || u.nip === identifier
    );

    if (exists) {
      res.status(400).json({ message: "NIM / NIP atau Email sudah terdaftar" });
      return;
    }

    // Determine role based on NIP / NIM
    // Standard UIN Syarif Hidayatullah Student NIM starts with '11' or similar digits (usually 14 characters)
    // Lecturer NIP usually starts with '19' (18 characters)
    let role: UserRole = "STUDENT";
    let nim: string | undefined;
    let nip: string | undefined;

    // Standard detection
    if (identifier.length >= 16) {
      role = "LECTURER";
      nip = identifier;
    } else {
      role = "STUDENT";
      nim = identifier;
    }

    const newUser: User = {
      id: identifier,
      name,
      email,
      role,
      status: "PENDING", // New registrations are created with "Pending Activation" status
      password,
      nim,
      nip,
      phoneNumber: ""
    };

    db.users.push(newUser);
    writeDB(db);

    res.status(201).json({
      message: "Pendaftaran berhasil! Akun Anda sedang menunggu aktivasi oleh Admin."
    });
  });

  app.get("/api/auth/me", authenticateUser, (req, res) => {
    const { password: _, ...userWithoutPassword } = req.user!;
    res.json(userWithoutPassword);
  });

  // Admin users management API
  app.get("/api/admin/users", authenticateUser, (req, res) => {
    if (req.user!.role !== "ADMIN") {
      res.status(430).json({ message: "Hak akses ditolak" });
      return;
    }
    const db = readDB();
    // Exclude password
    const safeUsers = db.users.map(({ password: _, ...u }) => u);
    res.json(safeUsers);
  });

  app.post("/api/admin/users/activate", authenticateUser, (req, res) => {
    if (req.user!.role !== "ADMIN") {
      res.status(403).json({ message: "Hak akses ditolak" });
      return;
    }
    const { userId } = req.body;
    if (!userId) {
      res.status(400).json({ message: "ID Pengguna wajib disertakan" });
      return;
    }

    const db = readDB();
    const userIndex = db.users.findIndex((u) => u.id === userId);
    if (userIndex === -1) {
      res.status(404).json({ message: "Pengguna tidak ditemukan" });
      return;
    }

    db.users[userIndex].status = "ACTIVE";
    writeDB(db);

    res.json({ message: `Akun ${db.users[userIndex].name} berhasil diaktifkan.` });
  });

  app.post("/api/admin/users/reset-password", authenticateUser, (req, res) => {
    if (req.user!.role !== "ADMIN") {
      res.status(403).json({ message: "Hak akses ditolak" });
      return;
    }
    const { userId, newPassword } = req.body;
    if (!userId || !newPassword) {
      res.status(400).json({ message: "ID Pengguna dan Password Baru wajib disertakan" });
      return;
    }

    const db = readDB();
    const userIndex = db.users.findIndex((u) => u.id === userId);
    if (userIndex === -1) {
      res.status(404).json({ message: "Pengguna tidak ditemukan" });
      return;
    }

    db.users[userIndex].password = newPassword;
    writeDB(db);

    res.json({ message: `Password untuk ${db.users[userIndex].name} berhasil di-reset.` });
  });

  // Stats for Admin Dashboard
  app.get("/api/admin/stats", authenticateUser, (req, res) => {
    if (req.user!.role !== "ADMIN") {
      res.status(403).json({ message: "Hak akses ditolak" });
      return;
    }
    const db = readDB();
    const stats: DashboardStats = {
      totalStudents: db.users.filter((u) => u.role === "STUDENT").length,
      totalLecturers: db.users.filter((u) => u.role === "LECTURER").length,
      totalVacancies: db.vacancies.length,
      totalApplications: db.applications.length,
      pendingUsers: db.users.filter((u) => u.status === "PENDING").length
    };
    res.json(stats);
  });

  // Vacancy management API
  app.get("/api/vacancies", authenticateUser, (req, res) => {
    const db = readDB();
    const { search, status } = req.query;
    let list = db.vacancies;

    if (req.user!.role === "STUDENT") {
      // By default, students see all, but they mainly browse open ones.
      // Let's allow filtering by search
    }

    if (search) {
      const q = String(search).toLowerCase();
      list = list.filter(
        (v) =>
          v.title.toLowerCase().includes(q) ||
          v.courseCode.toLowerCase().includes(q) ||
          v.lecturerName.toLowerCase().includes(q) ||
          v.description.toLowerCase().includes(q)
      );
    }

    if (status) {
      list = list.filter((v) => v.status === status);
    }

    // Sort by latest created
    list = [...list].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    res.json(list);
  });

  app.get("/api/vacancies/:id", authenticateUser, (req, res) => {
    const db = readDB();
    const vacancy = db.vacancies.find((v) => v.id === req.params.id);
    if (!vacancy) {
      res.status(404).json({ message: "Lowongan tidak ditemukan" });
      return;
    }
    res.json(vacancy);
  });

  app.post("/api/vacancies", authenticateUser, (req, res) => {
    if (req.user!.role !== "LECTURER") {
      res.status(403).json({ message: "Hanya Dosen yang dapat membuat lowongan" });
      return;
    }

    const { title, courseCode, description, requirements, quota } = req.body;
    if (!title || !courseCode || !description || !requirements || !Array.isArray(requirements)) {
      res.status(400).json({ message: "Data lowongan tidak lengkap" });
      return;
    }

    const db = readDB();
    const newVacancy: Vacancy = {
      id: "vac-" + Date.now().toString(),
      title,
      courseCode,
      description,
      requirements: requirements.filter((r) => r.trim() !== ""),
      lecturerId: req.user!.id,
      lecturerName: req.user!.name,
      quota: quota ? Number(quota) : undefined,
      status: "OPEN",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    db.vacancies.push(newVacancy);
    writeDB(db);

    res.status(201).json({ message: "Lowongan berhasil diterbitkan", vacancy: newVacancy });
  });

  app.put("/api/vacancies/:id", authenticateUser, (req, res) => {
    if (req.user!.role !== "LECTURER") {
      res.status(403).json({ message: "Hanya Dosen yang dapat mengubah lowongan" });
      return;
    }

    const { title, courseCode, description, requirements, quota } = req.body;
    const db = readDB();
    const index = db.vacancies.findIndex((v) => v.id === req.params.id);

    if (index === -1) {
      res.status(404).json({ message: "Lowongan tidak ditemukan" });
      return;
    }

    // Verify ownership
    if (db.vacancies[index].lecturerId !== req.user!.id) {
      res.status(403).json({ message: "Anda tidak berhak mengubah lowongan ini" });
      return;
    }

    db.vacancies[index] = {
      ...db.vacancies[index],
      title: title || db.vacancies[index].title,
      courseCode: courseCode || db.vacancies[index].courseCode,
      description: description || db.vacancies[index].description,
      requirements: Array.isArray(requirements)
        ? requirements.filter((r) => r.trim() !== "")
        : db.vacancies[index].requirements,
      quota: quota !== undefined ? Number(quota) : db.vacancies[index].quota,
      updatedAt: new Date().toISOString()
    };

    writeDB(db);
    res.json({ message: "Lowongan berhasil diperbarui", vacancy: db.vacancies[index] });
  });

  app.post("/api/vacancies/:id/status", authenticateUser, (req, res) => {
    if (req.user!.role !== "LECTURER") {
      res.status(403).json({ message: "Hanya Dosen yang dapat mengubah status lowongan" });
      return;
    }

    const { status } = req.body;
    if (status !== "OPEN" && status !== "CLOSED") {
      res.status(400).json({ message: "Status tidak valid" });
      return;
    }

    const db = readDB();
    const index = db.vacancies.findIndex((v) => v.id === req.params.id);

    if (index === -1) {
      res.status(404).json({ message: "Lowongan tidak ditemukan" });
      return;
    }

    // Verify ownership
    if (db.vacancies[index].lecturerId !== req.user!.id) {
      res.status(403).json({ message: "Anda tidak berhak mengubah lowongan ini" });
      return;
    }

    db.vacancies[index].status = status;
    db.vacancies[index].updatedAt = new Date().toISOString();
    writeDB(db);

    res.json({
      message: `Lowongan berhasil ${status === "OPEN" ? "dibuka kembali" : "ditutup"}.`,
      vacancy: db.vacancies[index]
    });
  });

  // Application / Pendaftaran API
  app.get("/api/applications", authenticateUser, (req, res) => {
    const db = readDB();
    let list = db.applications;

    if (req.user!.role === "STUDENT") {
      // Students see only their own applications
      list = list.filter((a) => a.studentId === req.user!.id);
    } else if (req.user!.role === "LECTURER") {
      // Lecturers see applications for vacancies they created
      const myVacancies = db.vacancies.filter((v) => v.lecturerId === req.user!.id).map((v) => v.id);
      list = list.filter((a) => myVacancies.includes(a.vacancyId));
    } else {
      // Admin sees everything
    }

    // Sort by latest applied
    list = [...list].sort((a, b) => new Date(b.appliedAt).getTime() - new Date(a.appliedAt).getTime());

    res.json(list);
  });

  app.post("/api/applications", authenticateUser, (req, res) => {
    if (req.user!.role !== "STUDENT") {
      res.status(403).json({ message: "Hanya mahasiswa yang dapat mendaftar lowongan" });
      return;
    }

    const {
      vacancyId,
      studentGpa,
      cvFileName,
      cvData,
      transcriptFileName,
      transcriptData,
      certificateFileName,
      certificateData
    } = req.body;

    if (!vacancyId || !studentGpa || !cvFileName || !cvData || !transcriptFileName || !transcriptData) {
      res.status(400).json({ message: "Dokumen pendaftaran tidak lengkap" });
      return;
    }

    const db = readDB();
    // Validate vacancy exists and is OPEN
    const vacancy = db.vacancies.find((v) => v.id === vacancyId);
    if (!vacancy) {
      res.status(404).json({ message: "Lowongan tidak ditemukan" });
      return;
    }

    if (vacancy.status === "CLOSED") {
      res.status(400).json({ message: "Lowongan ini telah ditutup" });
      return;
    }

    // Check if student has already applied to this vacancy
    const alreadyApplied = db.applications.some(
      (a) => a.vacancyId === vacancyId && a.studentId === req.user!.id
    );

    if (alreadyApplied) {
      res.status(400).json({ message: "Anda sudah mendaftar pada lowongan ini sebelumnya" });
      return;
    }

    const newApplication: Application = {
      id: "app-" + Date.now().toString(),
      vacancyId,
      vacancyTitle: vacancy.title,
      studentId: req.user!.id,
      studentName: req.user!.name,
      studentNim: req.user!.nim || req.user!.id,
      studentGpa: Number(studentGpa),
      cvFileName,
      cvData,
      transcriptFileName,
      transcriptData,
      certificateFileName: certificateFileName || "",
      certificateData: certificateData || "",
      status: "PENDING",
      appliedAt: new Date().toISOString()
    };

    db.applications.push(newApplication);
    writeDB(db);

    res.status(201).json({ message: "Pendaftaran berhasil dikirim!", application: newApplication });
  });

  // Administrative selection endpoint (Lecturer reviews and accepts/rejects)
  app.post("/api/applications/:id/select", authenticateUser, (req, res) => {
    if (req.user!.role !== "LECTURER") {
      res.status(403).json({ message: "Hanya Dosen yang dapat melakukan seleksi" });
      return;
    }

    const { status, notes } = req.body;
    if (status !== "ACCEPTED" && status !== "REJECTED") {
      res.status(400).json({ message: "Status seleksi harus ACCEPTED atau REJECTED" });
      return;
    }

    const db = readDB();
    const appIndex = db.applications.findIndex((a) => a.id === req.params.id);
    if (appIndex === -1) {
      res.status(404).json({ message: "Pendaftaran tidak ditemukan" });
      return;
    }

    const application = db.applications[appIndex];
    const vacancy = db.vacancies.find((v) => v.id === application.vacancyId);

    if (!vacancy) {
      res.status(404).json({ message: "Lowongan terkait tidak ditemukan" });
      return;
    }

    // Verify ownership of the vacancy
    if (vacancy.lecturerId !== req.user!.id) {
      res.status(403).json({ message: "Anda tidak memiliki hak akses seleksi untuk lowongan ini" });
      return;
    }

    db.applications[appIndex].status = status;
    db.applications[appIndex].notes = notes || "";
    writeDB(db);

    res.json({
      message: `Pendaftaran ${application.studentName} berhasil di-${status === "ACCEPTED" ? "loloskan" : "tolak"}.`,
      application: db.applications[appIndex]
    });
  });

  // Profile management API
  app.put("/api/profile", authenticateUser, (req, res) => {
    const { name, email, phoneNumber, password } = req.body;
    const db = readDB();
    const index = db.users.findIndex((u) => u.id === req.user!.id);

    if (index === -1) {
      res.status(404).json({ message: "User tidak ditemukan" });
      return;
    }

    // Validate email conflict
    if (email && email !== db.users[index].email) {
      const emailConflict = db.users.some((u) => u.email === email && u.id !== req.user!.id);
      if (emailConflict) {
        res.status(400).json({ message: "Email sudah digunakan oleh akun lain" });
        return;
      }
      db.users[index].email = email;
    }

    if (name) db.users[index].name = name;
    if (phoneNumber !== undefined) db.users[index].phoneNumber = phoneNumber;
    if (password) db.users[index].password = password;

    writeDB(db);

    const { password: _, ...userWithoutPassword } = db.users[index];
    res.json({ message: "Profil berhasil diperbarui", user: userWithoutPassword });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

// Extend Request type to include authenticated user info
declare global {
  namespace Express {
    interface Request {
      user?: User;
    }
  }
}

startServer();
