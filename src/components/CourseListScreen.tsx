import { useState, useMemo, useTransition } from 'react';
import { Search, Filter, BookOpen, Clock, User, ChevronRight, CheckCircle2, Flower, RefreshCw, Wifi, WifiOff, AlertTriangle } from 'lucide-react';
import { MataKuliah } from '../types';

interface CourseListScreenProps {
  courses: MataKuliah[];
  registeredCourses: MataKuliah[];
  onNavigateToDetail: (course: MataKuliah) => void;
  onFireExplicitIntent: (target: string, payload: Record<string, any>) => void;
  isOnline: boolean;
  isSyncing: boolean;
  onManualSyncFromServer: () => Promise<void>;
  onToggleOnline: () => void;
}

export default function CourseListScreen({
  courses,
  registeredCourses,
  onNavigateToDetail,
  onFireExplicitIntent,
  isOnline,
  isSyncing,
  onManualSyncFromServer,
  onToggleOnline,
}: CourseListScreenProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [semesterFilter, setSemesterFilter] = useState<number | 'all'>('all');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  // Filter lists based on search on text and semester filter
  const filteredCourses = useMemo(() => {
    return courses.filter((course) => {
      const matchSearch =
        course.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
        course.kode.toLowerCase().includes(searchQuery.toLowerCase()) ||
        course.dosen.nama.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchSemester = semesterFilter === 'all' || course.semester === semesterFilter;

      return matchSearch && matchSemester;
    });
  }, [courses, searchQuery, semesterFilter]);

  const handleCourseClick = (course: MataKuliah) => {
    // Fire explicit Intent
    onFireExplicitIntent('CourseDetailActivity', { id: course.id, kode: course.kode, origin: 'CourseListActivity' });
    onNavigateToDetail(course);
  };

  const handlePullToRefresh = async () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    setSyncError(null);
    onFireExplicitIntent('RecyclerViewRefresher', { action: 'PULL_TO_REFRESH_GESTURE' });
    try {
      await onManualSyncFromServer();
    } catch (err: any) {
      setSyncError(err.message || 'Gagal sinkron dari server.');
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleManualSync = async () => {
    setSyncError(null);
    try {
      await onManualSyncFromServer();
    } catch (err: any) {
      setSyncError(err.message || 'Gagal sinkron dari server.');
    }
  };

  return (
    <div className="space-y-4 pb-20 overflow-y-auto h-full max-h-[600px] p-4 no-scrollbar">
      
      {/* 1. Connection Status & Emulator Mode Panel */}
      <div className="flex items-center justify-between bg-slate-950 p-2.5 rounded-2xl border border-slate-900">
        <div className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-300">
          {isOnline ? (
            <span className="flex items-center gap-1 text-emerald-400">
              <Wifi className="w-3.5 h-3.5" /> GPRS Online
            </span>
          ) : (
            <span className="flex items-center gap-1 text-rose-455">
              <WifiOff className="w-3.5 h-3.5" /> Offline Mode
            </span>
          )}
        </div>

        <button
          onClick={() => {
            onToggleOnline();
            onFireExplicitIntent('NetworkReceiver', { action: 'TOGGLE_WIFI_STATE', state: !isOnline });
          }}
          className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold border transition-all cursor-pointer ${
            isOnline 
              ? 'bg-rose-950/20 text-rose-300 border-rose-900/60'
              : 'bg-emerald-950/20 text-emerald-300 border-emerald-900/60'
          }`}
        >
          {isOnline ? 'Putuskan Wi-Fi 🌐' : 'Aktifkan Wi-Fi 📶'}
        </button>
      </div>

      {/* 2. Header & Title block */}
      <div className="space-y-1">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-bold text-slate-800 tracking-tight flex items-center gap-1.5">
            <Flower className="w-5 h-5 text-rose-500 animate-spin" style={{ animationDuration: '10s' }} /> Catalog Mata Kuliah
          </h2>
          <button
            onClick={handleManualSync}
            disabled={isSyncing}
            className={`flex items-center gap-1 bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 px-2.5 py-1 rounded-xl text-[10px] font-bold cursor-pointer transition-colors ${
              isSyncing ? 'animate-pulse opacity-70' : ''
            }`}
          >
            <RefreshCw className={`w-3 h-3 ${isSyncing ? 'animate-spin' : ''}`} />
            Sync Server
          </button>
        </div>
        <p className="text-xs text-slate-400 leading-normal">
          Pengisian SKS Semester BLOOMIFY. Geser ke bawah (pull-to-refresh) atau tekan 'Sync Server' untuk memuat materi cloud.
        </p>
      </div>

      {/* Sync Error Board */}
      {syncError && (
        <div className="bg-rose-50 border border-rose-200 p-3 rounded-2xl flex gap-2 text-[10px] text-rose-800 leading-normal">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <div className="space-y-1 text-left">
            <span className="font-bold">Kegagalan Sinkronisasi !</span>
            <p className="text-[9px] text-slate-600 font-sans">{syncError}</p>
            <button
              onClick={handleManualSync}
              className="mt-1 font-bold text-[9px] text-rose-700 underline block"
            >
              Ubah ke Online atau Coba Lagi (Auto-Retry)
            </button>
          </div>
        </div>
      )}

      {/* Simulated Pull-to-Refresh Slider view */}
      <div className="pt-1">
        <button
          onClick={handlePullToRefresh}
          className="w-full border border-dashed border-rose-200 rounded-xl py-1.5 bg-rose-50/20 hover:bg-rose-50/40 transition-colors text-[9px] font-bold text-slate-500 font-mono flex items-center justify-center gap-1"
        >
          {isRefreshing ? (
            <>
              <Flower className="w-3.5 h-3.5 text-pink-500 animate-spin" />
              <span>REFRESHING RECYCLERVIEW... (FETCHING SERVER)</span>
            </>
          ) : (
            <>
              <RefreshCw className="w-2.5 h-2.5 text-slate-400" />
              <span>↓ PULL RECYCLERVIEW TO REFRESH LOCAL LIST ↓</span>
            </>
          )}
        </button>
      </div>

      {/* 3. Search Adapter Input (RecyclerView Filter) */}
      <div className="relative">
        <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
          <Search className="w-4 h-4 text-rose-400" />
        </span>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Cari kode, matakuliah, atau nama dosen..."
          className="w-full pl-9 pr-4 py-2.5 bg-white border border-rose-100 rounded-2xl text-xs text-slate-700 placeholder-slate-400 focus:outline-hidden focus:border-rose-400 focus:ring-1 focus:ring-rose-100 transition-all font-medium shadow-2xs"
        />
      </div>

      {/* 4. Horizontal Semester Chips Selector (Material Design 3 Filter Chips) */}
      <div className="flex items-center gap-1.5 overflow-x-auto py-1 no-scrollbar select-none">
        <button
          onClick={() => setSemesterFilter('all')}
          className={`px-3 py-1.5 rounded-full text-[10px] font-bold transition-all shrink-0 cursor-pointer ${
            semesterFilter === 'all'
              ? 'bg-linear-to-r from-rose-500 to-pink-500 text-white shadow-xs'
              : 'bg-white text-slate-600 border border-rose-100 hover:border-rose-200'
          }`}
        >
          Semua Semester
        </button>
        <button
          onClick={() => setSemesterFilter(4)}
          className={`px-3 py-1.5 rounded-full text-[10px] font-bold transition-all shrink-0 cursor-pointer ${
            semesterFilter === 4
              ? 'bg-linear-to-r from-rose-500 to-pink-500 text-white shadow-xs'
              : 'bg-white text-slate-600 border border-rose-100 hover:border-rose-200'
          }`}
        >
          Semester 4
        </button>
        <button
          onClick={() => setSemesterFilter(6)}
          className={`px-3 py-1.5 rounded-full text-[10px] font-bold transition-all shrink-0 cursor-pointer ${
            semesterFilter === 6
              ? 'bg-linear-to-r from-rose-500 to-pink-500 text-white shadow-xs'
              : 'bg-white text-slate-600 border border-rose-100 hover:border-rose-200'
          }`}
        >
          Semester 6
        </button>
      </div>

      {/* 5. "RecyclerView" Course List */}
      <div className="space-y-3">
        {isSyncing && (
          <div className="p-4 bg-pink-50/50 border border-pink-150 rounded-2xl text-center space-y-1.5">
            <RefreshCw className="w-5 h-5 text-pink-500 animate-spin mx-auto" />
            <span className="text-[10px] font-bold text-pink-850 block">Menghubungi Pusat Data Akademik...</span>
            <p className="text-[8px] text-slate-450">Simulasi Retry logic (timeout t=5000ms)</p>
          </div>
        )}

        {filteredCourses.length === 0 ? (
          <div className="p-8 text-center bg-white border border-rose-100 rounded-2xl space-y-2">
            <p className="text-xs font-bold text-slate-600">Tidak ada mata kuliah ditemukan</p>
            <p className="text-[10px] text-slate-400">Silakan gunakan kata kunci lainnya atau atur filter semester.</p>
          </div>
        ) : (
          filteredCourses.map((course) => {
            const isRegistered = registeredCourses.some((item) => item.id === course.id);
            const isServerSynced = course.id.startsWith('SERVER-MK-');
            return (
              <div
                key={course.id}
                onClick={() => handleCourseClick(course)}
                className={`group relative flex flex-col justify-between p-4 bg-white border rounded-2xl transition-all duration-300 hover:border-rose-400 hover:shadow-md cursor-pointer select-none overflow-hidden ${
                  isRegistered ? 'border-rose-300 bg-rose-50/10' : 'border-slate-150'
                }`}
              >
                {/* Accent line */}
                <div className={`absolute left-0 inset-y-0 w-1 ${
                  isRegistered ? 'bg-pink-500' : isServerSynced ? 'bg-emerald-450' : 'bg-rose-400'
                }`} />

                {/* Card Header Info */}
                <div className="flex justify-between items-start gap-4 pl-1">
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-[9px] text-rose-500 bg-rose-50 px-1.5 py-0.5 rounded uppercase tracking-wider font-semibold border border-rose-100/50">
                        {course.kode}
                      </span>
                      {isServerSynced && (
                        <span className="text-[8px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-1.5 py-0.2 rounded uppercase">
                          Cloud
                        </span>
                      )}
                    </div>
                    <h3 className="font-bold text-xs text-slate-800 leading-snug font-sans group-hover:text-rose-600 transition-colors mt-1">
                      {course.nama}
                    </h3>
                  </div>
                  <div className="flex flex-col items-end shrink-0">
                    <span className="text-[11px] font-bold text-rose-700 bg-rose-50 px-2.5 py-0.5 rounded-full border border-rose-100/55">
                      {course.sks} SKS
                    </span>
                    <span className="text-[9px] text-slate-400 mt-1 font-semibold">Semester {course.semester}</span>
                  </div>
                </div>

                {/* Card Body - Dosen & Jadwal info */}
                <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 pl-1">
                  <div className="flex items-center gap-1.5 font-medium">
                    <img
                      src={course.dosen.foto}
                      alt={course.dosen.nama}
                      referrerPolicy="no-referrer"
                      className="w-5 h-5 rounded-full"
                    />
                    <span className="truncate max-w-[130px] font-medium">{course.dosen.nama}</span>
                  </div>
                  <div className="flex items-center gap-1.5 font-mono text-[10px]">
                    <Clock className="w-3.5 h-3.5 text-rose-400/80" />
                    <span>{course.hari} • {course.jam.split(' ')[0]}</span>
                  </div>
                </div>

                {/* Footer and status bar */}
                <div className="mt-3 pt-2.5 border-t border-slate-100/50 flex justify-between items-center text-[10px] pl-1 font-semibold">
                  <span className="text-rose-600 group-hover:underline flex items-center gap-0.5">
                    Lihat Selengkapnya <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                  {isRegistered && (
                    <span className="flex items-center gap-1 bg-rose-50 text-rose-700 px-2 py-0.5 rounded-full text-[9px] font-bold border border-rose-100 animate-pulse">
                      <Flower className="w-3 h-3 text-rose-500 animate-spin" style={{ animationDuration: '6s' }} />
                      Terdaftar di KRS
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
