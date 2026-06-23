import { Profile, MataKuliah } from './types';

export const INITIAL_PROFILE: Profile = {
  nama: "DWI NABILA DHIYA ULHAQ",
  nim: "233510384",
  jurusan: "Informatika",
  angkatan: "2023",
  email: "nabiladhiyaaa11@gmail.com",
  telepon: "081234567890"
};

export const COURSES: MataKuliah[] = [
  {
    id: "MK-001",
    kode: "IF-301",
    nama: "Pemrograman Mobile (React Native / Android)",
    sks: 4,
    semester: 6,
    hari: "Senin",
    jam: "08:00 - 11:30",
    ruangan: "Lab Komputer Terpadu II",
    dosen: {
      nama: "Dr. Eng. Hermawan Prasetyo, M.T.",
      nip: "198504122010121002",
      email: "hermawan.pras@univ.ac.id",
      telepon: "+6281122334455",
      foto: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150"
    },
    deskripsi: "Mata kuliah ini membahas desain dan pengembangan aplikasi mobile cross-platform menggunakan React Native, pengelolaan navigation, explicit/implicit intents, RecyclerView, dan komponen Material Design 3.",
    silabus: [
      "Pengenalan Arsitektur Android & Mobile Frameworks",
      "UI Elements: RecyclerView, CardView & Adapter",
      "Navigasi & Intent (Explicit vs Implicit Intent)",
      "State Management & Local Database",
      "Integrasi API & Firebase Services"
    ]
  },
  {
    id: "MK-002",
    kode: "IF-302",
    nama: "Desain Antarmuka Pengguna (UI/UX)",
    sks: 3,
    semester: 4,
    hari: "Selasa",
    jam: "13:00 - 15:30",
    ruangan: "Ruang Multimedia A-402",
    dosen: {
      nama: "Siti Rahmawati, M.Ds.",
      nip: "199008232015032001",
      email: "siti.rahma@univ.ac.id",
      telepon: "+6281566778899",
      foto: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150"
    },
    deskripsi: "Mata kuliah ini menelaah prinsip desain antarmuka modern dengan mengacu pada Material Design 3 (Google) dan Human Interface Guidelines (Apple). Mahasiswa belajar wireframing, prototyping, dan usability testing.",
    silabus: [
      "Prinsip Desain & Komposisi Visual",
      "Material Design 3 Token, Colors & Typography",
      "Wireframing & Prototyping (Figma)",
      "Heuristic Evaluation & Usability Testing",
      "Design System & Accessibility Guidelines"
    ]
  },
  {
    id: "MK-003",
    kode: "IF-303",
    nama: "Kecerdasan Buatan (Artificial Intelligence)",
    sks: 3,
    semester: 6,
    hari: "Rabu",
    jam: "10:00 - 12:30",
    ruangan: "Aula Sains Eksakta Lt. 3",
    dosen: {
      nama: "Prof. Ir. Bambang Sugiarto, M.Sc., Ph.D.",
      nip: "197305101998031003",
      email: "bambang.sugiarto@univ.ac.id",
      telepon: "+6281299887766",
      foto: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150"
    },
    deskripsi: "Mata kuliah dasar bagi mahasiswa untuk memahami konsep agen cerdas, algoritma pencarian (Search Algorithms), penalaran berbasis pengetahuan, machine learning, serta implementasi Generative AI modern.",
    silabus: [
      "Pengenalan AI & Uninformed/Informed Search",
      "Knowledge Representation & Logic Systems",
      "Machine Learning: Supervised vs Unsupervised",
      "Neural Networks & Deep Learning Basics",
      "Large Language Models & Generative AI"
    ]
  },
  {
    id: "MK-004",
    kode: "IF-304",
    nama: "Pemrograman Web Lanjut",
    sks: 3,
    semester: 4,
    hari: "Kamis",
    jam: "08:00 - 10:30",
    ruangan: "Lab RPL Gedung Utama",
    dosen: {
      nama: "Eko Prasetyo, S.Kom., M.Cs.",
      nip: "198801152012121001",
      email: "eko.prasetyo@univ.ac.id",
      telepon: "+6285322114433",
      foto: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150"
    },
    deskripsi: "Mata kuliah ini mengeksplorasi pengembangan web modern full-stack menggunakan arsitektur Single Page Application (SPA), server-side rendering, RESTful API design, dan deployment berbasis container cloud.",
    silabus: [
      "Arsitektur Web Modern & React Framework",
      "Backend API development dengan Node.js & Express",
      "State Management & Server-Side Cache",
      "Keamanan Aplikasi Web (OAuth, JWT, HTTPS)",
      "Vite & Cloud Deployment (Cloud Run, CORS)"
    ]
  },
  {
    id: "MK-005",
    kode: "IF-305",
    nama: "Analisis & Desain Perangkat Lunak",
    sks: 3,
    semester: 4,
    hari: "Jumat",
    jam: "13:30 - 16:00",
    ruangan: "Ruang Kuliah C-102",
    dosen: {
      nama: "Diana Lestari, M.T.",
      nip: "198311022009022004",
      email: "diana.lestari@univ.ac.id",
      telepon: "+6282244556677",
      foto: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=150"
    },
    deskripsi: "Pembelajaran berfokus pada metodologi pengembangan perangkat lunak (Agile, Scrum, Waterfall) dan pemodelan berorientasi objek menggunakan UML (Unified Modeling Language).",
    silabus: [
      "Software Development Life Cycle (SDLC)",
      "Agile Methodology & Scrum Framework",
      "Analisis Kebutuhan & Use Case Diagram",
      "Modeling Structural (Class, Object Diagrams)",
      "Modeling Behavioral (Sequence, Activity Diagrams)"
    ]
  }
];

export const QUICK_ACTIONS = [
  { id: "krs", label: "Isi KRS", deskripsi: "Menu konsultasi dan pemilihan mata kuliah semester baru", icon: "GraduationCap", screen: "courses" },
  { id: "jadwal", label: "Jadwal Kuliah", deskripsi: "Melihat kalender akademik & ruangan kelas", icon: "Calendar", screen: "home" },
  { id: "bantuan", label: "Hubungi Admin", deskripsi: "Kirim pesan bantuan akademik secara langsung", icon: "MessageSquare", type: "IMPLICIT", action: "WHATSAPP", data: "081234567890" },
  { id: "kampus", label: "Lokasi Kampus", deskripsi: "Buka rute peta menuju gedung rektorat utama", icon: "MapPin", type: "IMPLICIT", action: "MAPS", data: "President University, Cikarang" }
];
