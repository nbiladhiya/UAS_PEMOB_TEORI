import { useState, useTransition, FormEvent } from 'react';
import { Plus, Search, Trash2, Edit2, BookOpen, Clock, MapPin, User, ChevronRight, X, AlertCircle, Save } from 'lucide-react';
import { MataKuliah } from '../types';

interface ManageCoursesScreenProps {
  courses: MataKuliah[];
  onAddCourse: (course: MataKuliah) => Promise<boolean>;
  onUpdateCourse: (course: MataKuliah) => Promise<boolean>;
  onDeleteCourse: (id: string) => Promise<boolean>;
  onFireExplicitIntent: (target: string, params: Record<string, any>) => void;
}

export default function ManageCoursesScreen({
  courses,
  onAddCourse,
  onUpdateCourse,
  onDeleteCourse,
  onFireExplicitIntent,
}: ManageCoursesScreenProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterSks, setFilterSks] = useState<string>('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<MataKuliah | null>(null);

  // Loading states
  const [isPending, startTransition] = useTransition();
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Form states
  const [nama, setNama] = useState('');
  const [kode, setKode] = useState('');
  const [sks, setSks] = useState(3);
  const [semester, setSemester] = useState(6);
  const [hari, setHari] = useState('Senin');
  const [jam, setJam] = useState('08:00 - 10:30');
  const [ruangan, setRuangan] = useState('Ruang Multimedia A-301');
  const [dosenNama, setDosenNama] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [silabusInput, setSilabusInput] = useState('');

  const resetForm = () => {
    setNama('');
    setKode('');
    setSks(3);
    setSemester(6);
    setHari('Senin');
    setJam('08:00 - 10:30');
    setRuangan('Ruang Multimedia A-301');
    setDosenNama('');
    setDeskripsi('');
    setSilabusInput('');
    setEditingCourse(null);
  };

  const handleOpenAdd = () => {
    resetForm();
    onFireExplicitIntent('AddCourseActivity', { action: 'OPEN_FORM_CREATE' });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (course: MataKuliah) => {
    setEditingCourse(course);
    setNama(course.nama);
    setKode(course.kode);
    setSks(course.sks);
    setSemester(course.semester);
    setHari(course.hari);
    setJam(course.jam);
    setRuangan(course.ruangan);
    setDosenNama(course.dosen.nama);
    setDeskripsi(course.deskripsi);
    setSilabusInput(course.silabus.join(', '));
    
    onFireExplicitIntent('EditCourseActivity', { action: 'OPEN_FORM_EDIT', courseId: course.id });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!nama || !kode || !dosenNama) {
      alert('Nama, Kode SKS, dan Nama Dosen wajib diisi!');
      return;
    }

    const silabusArray = silabusInput
      ? silabusInput.split(',').map((s) => s.trim()).filter((s) => s.length > 0)
      : ['Pengenalan materi dasar', 'Tugas & Praktikum terkait'];

    const newCourseData: MataKuliah = {
      id: editingCourse?.id || `MK-${Date.now()}`,
      kode,
      nama,
      sks,
      semester,
      hari,
      jam,
      ruangan,
      dosen: {
        nama: dosenNama,
        nip: editingCourse?.dosen.nip || `19910000${Math.floor(100000 + Math.random() * 900000)}`,
        email: `${dosenNama.toLowerCase().replace(/\s+/g, '')}@univ.ac.id`,
        telepon: editingCourse?.dosen.telepon || '+6281234567890',
        foto: editingCourse?.dosen.foto || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150',
      },
      deskripsi: deskripsi || 'Deskripsi mata kuliah yang diajarkan oleh dosen terkait.',
      silabus: silabusArray,
    };

    setActionLoading(editingCourse ? 'updating' : 'creating');
    
    // Simulating Async Storage latency write
    const success = editingCourse 
      ? await onUpdateCourse(newCourseData)
      : await onAddCourse(newCourseData);

    setActionLoading(null);
    if (success) {
      setIsModalOpen(false);
      resetForm();
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (confirm(`Apakah Anda yakin ingin menghapus mata kuliah "${name}" dari database storage?`)) {
      setActionLoading(`deleting-${id}`);
      await onDeleteCourse(id);
      setActionLoading(null);
    }
  };

  // Search & Filter computation
  const filteredCourses = courses.filter((course) => {
    const matchesSearch =
      course.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.kode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.dosen.nama.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesSks = filterSks === 'ALL' || course.sks.toString() === filterSks;
    return matchesSearch && matchesSks;
  });

  return (
    <div className="h-full flex flex-col bg-slate-900 text-white font-sans text-left pb-16">
      {/* Search Header panel (FlatList Sticky header style) */}
      <div className="p-4 bg-slate-950 border-b border-rose-950/40 space-y-3 shrink-0">
        <div className="flex justify-between items-center">
          <h2 className="text-sm font-bold tracking-tight text-pink-300 flex items-center gap-1.5 uppercase font-mono">
            <BookOpen className="w-4 h-4 text-rose-400" /> Database KRS (CRUD)
          </h2>
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-1 bg-pink-650 hover:bg-pink-650 text-white font-bold text-xs px-2.5 py-1.5 rounded-xl transition-all shadow-md shadow-pink-900/20"
          >
            <Plus className="w-3.5 h-3.5" /> Tambah SKS
          </button>
        </div>

        {/* Filters */}
        <div className="flex gap-2 items-center">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama, kode, dosen..."
              className="w-full bg-slate-900 border border-slate-800 text-xs rounded-xl pl-9 pr-3 py-2 text-slate-200 placeholder-slate-500 focus:outline-hidden focus:border-pink-500 transition-colors"
            />
          </div>
          <select
            value={filterSks}
            onChange={(e) => setFilterSks(e.target.value)}
            className="bg-slate-900 border border-slate-800 text-xs rounded-xl px-2 py-2 text-slate-300 focus:outline-hidden focus:border-pink-500"
          >
            <option value="ALL">Semua SKS</option>
            <option value="2">2 SKS</option>
            <option value="3">3 SKS</option>
            <option value="4">4 SKS</option>
          </select>
        </div>
      </div>

      {/* FlatList Simulation Area */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2.5 no-scrollbar">
        {actionLoading && (
          <div className="p-3 bg-rose-955/35 border border-pink-900/30 rounded-xl flex items-center justify-center gap-2 text-xs text-pink-200">
            <span className="w-1.5 h-1.5 rounded-full bg-pink-400 animate-ping" />
            <span>Sedang sinkronisasi data ke penyimpanan AsyncStorage...</span>
          </div>
        )}

        {filteredCourses.length === 0 ? (
          <div className="p-8 text-center bg-slate-950/60 rounded-2xl border border-slate-800/80 space-y-2.5 my-4">
            <AlertCircle className="w-8 h-8 text-slate-500 mx-auto" />
            <div className="text-slate-300 text-xs font-semibold">Tidak Ada Kursus Ditemukan</div>
            <p className="text-[10px] text-slate-500">Gunakan tombol 'Tambah SKS' untuk membuat data mata kuliah kustom Anda sendiri.</p>
          </div>
        ) : (
          filteredCourses.map((course) => (
            <div
              key={course.id}
              className="bg-slate-950 p-3.5 rounded-2xl border border-slate-900 flex flex-col justify-between hover:border-pink-950/50 transition-all gap-3 relative overflow-hidden"
            >
              {/* Card visual accent color ribbon code */}
              <div className="absolute top-0 left-0 w-1.5 h-full bg-rose-600" />
              
              <div className="pl-2 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[9px] font-extrabold text-pink-400 uppercase tracking-wider bg-pink-955/30 border border-pink-900/30 px-1.5 py-0.2 rounded">
                    {course.kode} ({course.sks} SKS)
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenEdit(course)}
                      className="p-1.5 text-slate-400 hover:text-pink-300 hover:bg-slate-900 rounded-lg transition-colors"
                      title="Edit Course"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(course.id, course.nama)}
                      className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-900 rounded-lg transition-colors"
                      title="Delete Course"
                      disabled={actionLoading !== null}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <h3 className="text-xs font-bold text-slate-100 leading-snug line-clamp-1 mt-0.5">{course.nama}</h3>
                
                <div className="grid grid-cols-2 gap-y-1.5 pt-2 text-[10px] text-slate-400">
                  <div className="flex items-center gap-1">
                    <User className="w-3 h-3 text-slate-500 shrink-0" />
                    <span className="truncate max-w-[120px]">{course.dosen.nama}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="w-3 h-3 text-slate-500 shrink-0" />
                    <span>{course.hari}, {course.jam.split(' ')[0]}</span>
                  </div>
                  <div className="flex items-center gap-1 col-span-2">
                    <MapPin className="w-3 h-3 text-slate-500 shrink-0" />
                    <span className="truncate">{course.ruangan}</span>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Material Design Add/Edit Drawer Modal Sheet */}
      {isModalOpen && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex flex-col justify-end z-[100] animate-fade-in text-left">
          <div className="bg-slate-950 w-full max-h-[85%] rounded-t-[32px] border-t border-rose-950/40 p-5 overflow-y-auto relative flex flex-col gap-4">
            
            <div className="flex justify-between items-center border-b border-slate-900 pb-3">
              <h3 className="text-xs font-extrabold uppercase font-mono tracking-wider text-pink-300 flex items-center gap-1.5">
                <Plus className="w-4 h-4 text-rose-500" />
                {editingCourse ? 'Perbarui Mata Kuliah' : 'Tambah Mata Kuliah Baru'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 hover:bg-slate-900 rounded-full text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase tracking-wide text-slate-450">Nama Mata Kuliah</label>
                <input
                  type="text"
                  required
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  placeholder="Contoh: Pemrograman Mobile Lanjut"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 placeholder-slate-600 focus:outline-hidden focus:border-pink-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase tracking-wide text-slate-450">Kode Kelas</label>
                  <input
                    type="text"
                    required
                    value={kode}
                    onChange={(e) => setKode(e.target.value)}
                    placeholder="Contoh: IF-345"
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 placeholder-slate-600 focus:outline-hidden focus:border-pink-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase tracking-wide text-slate-450">Jumlah SKS</label>
                  <select
                    value={sks}
                    onChange={(e) => setSks(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-hidden focus:border-pink-500"
                  >
                    <option value={2}>2 SKS</option>
                    <option value={3}>3 SKS</option>
                    <option value={4}>4 SKS</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase tracking-wide text-slate-450">Dosen Pengampu</label>
                <input
                  type="text"
                  required
                  value={dosenNama}
                  onChange={(e) => setDosenNama(e.target.value)}
                  placeholder="Nama Lengkap Dosen beserta gelar"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 placeholder-slate-600 focus:outline-hidden focus:border-pink-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase tracking-wide text-slate-450">Hari Kuliah</label>
                  <select
                    value={hari}
                    onChange={(e) => setHari(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-hidden"
                  >
                    <option value="Senin">Senin</option>
                    <option value="Selasa">Selasa</option>
                    <option value="Rabu">Rabu</option>
                    <option value="Kamis">Kamis</option>
                    <option value="Jumat">Jumat</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase tracking-wide text-slate-450">Waktu / Jam</label>
                  <input
                    type="text"
                    value={jam}
                    onChange={(e) => setJam(e.target.value)}
                    placeholder="08:00 - 10:30"
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase tracking-wide text-slate-450">Ruas Gedung / Ruangan</label>
                <input
                  type="text"
                  value={ruangan}
                  onChange={(e) => setRuangan(e.target.value)}
                  placeholder="Contoh: Lab RPL Lt. 2"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-hidden"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase tracking-wide text-slate-450">Deskripsi Matkul</label>
                <textarea
                  value={deskripsi}
                  onChange={(e) => setDeskripsi(e.target.value)}
                  placeholder="Deskripsikan secara ringkas target pembelajaran mata kuliah ini..."
                  rows={2}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 placeholder-slate-650 focus:outline-hidden"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase tracking-wide text-slate-450">Silabus Bab (pisahkan dengan koma)</label>
                <input
                  type="text"
                  value={silabusInput}
                  onChange={(e) => setSilabusInput(e.target.value)}
                  placeholder="Contoh: Bab 1 Pendahuluan, Bab 2 OOP, Bab 3 Storage"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 placeholder-slate-600 focus:outline-hidden"
                />
              </div>

              <button
                type="submit"
                disabled={actionLoading !== null}
                className="w-full bg-pink-650 hover:bg-pink-600 text-white font-bold py-2.5 rounded-xl transition-all shadow-md flex items-center justify-center gap-1.5 mt-2 shrink-0 cursor-pointer text-xs"
              >
                <Save className="w-3.5 h-3.5" />
                {actionLoading ? 'Menyimpan...' : editingCourse ? 'Simpan Perubahan' : 'Simpan SKS Baru'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
