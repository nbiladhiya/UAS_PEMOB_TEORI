import { BookOpen, Award, CheckCircle2, PhoneCall, Map, MessageSquare, Send, Calendar, Navigation, ArrowRight, Star, AlertCircle, ChevronRight, Flower } from 'lucide-react';
import { Profile, MataKuliah } from '../types';
import { QUICK_ACTIONS } from '../data';
import { motion } from 'motion/react';

interface HomeScreenProps {
  profile: Profile;
  registeredCourses: MataKuliah[];
  allCourses: MataKuliah[];
  onNavigateToCourses: () => void;
  onNavigateToCourseDetail: (course: MataKuliah) => void;
  onNavigateToProfile: () => void;
  onFireImplicitIntent: (action: string, text: string, data: Record<string, any>) => void;
  onFireExplicitIntent: (target: string, payload: Record<string, any>) => void;
  isOnline: boolean;
}

export default function HomeScreen({
  profile,
  registeredCourses,
  allCourses,
  onNavigateToCourses,
  onNavigateToCourseDetail,
  onNavigateToProfile,
  onFireImplicitIntent,
  onFireExplicitIntent,
  isOnline,
}: HomeScreenProps) {
  
  // Handlers for quick menu items
  const handleQuickAction = (action: typeof QUICK_ACTIONS[0]) => {
    if (action.type === 'IMPLICIT') {
      if (action.action === 'WHATSAPP') {
        onFireImplicitIntent(
          'WHATSAPP',
          'Membuka chat WhatsApp Dosen/Admin Akademik',
          { uri: `https://wa.me/${action.data}?text=Halo%20Admin%20Akademik%2C%20saya%20ingin%2520bertanya...` }
        );
        window.open(`https://wa.me/${action.data}?text=Halo%20Admin%2520Akademik%2520saya%2520ingin%2520bertanya...`, '_blank');
      } else if (action.action === 'MAPS') {
        onFireImplicitIntent(
          'MAPS',
          'Membuka lokasi Gedung Rektorat di Google Maps',
          { uri: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(action.data)}` }
        );
        window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(action.data)}`, '_blank');
      }
    } else {
      // Explicit navigation
      if (action.screen === 'courses') {
        onFireExplicitIntent('CourseListActivity', { from: 'MainActivity', tab: 'KRS_SELECTION' });
        onNavigateToCourses();
      } else {
        onFireExplicitIntent('MainActivity', { refresh: true });
      }
    }
  };

  const totalSks = registeredCourses.reduce((sum, item) => sum + item.sks, 0);

  return (
    <div className="space-y-6 pb-20 overflow-y-auto h-full max-h-[600px] p-4 no-scrollbar">
      {/* 1. Welcome Card (Material Design 3 Banner layout with student stats) */}
      <div className="bg-linear-to-tr from-rose-600 via-pink-600 to-rose-500 text-white rounded-3xl p-5 shadow-lg relative overflow-hidden">
        <div className="absolute top-[-20%] right-[-10%] w-40 h-40 rounded-full bg-white/15 blur-2xl pointer-events-none" />
        <div className="absolute bottom-[-10%] left-[-20%] w-32 h-32 rounded-full bg-pink-100/10 blur-xl pointer-events-none" />
        
        <div className="flex justify-between items-start">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] bg-pink-500/20 text-pink-100 px-2.5 py-0.5 rounded-full border border-pink-400/20 uppercase tracking-widest font-semibold flex items-center gap-1">
                <Flower className="w-3 h-3 animate-spin" style={{ animationDuration: '6s' }} />
                BLOOMIFY KRS Aktif
              </span>
              <span className={`text-[8px] px-1.5 py-0.5 rounded-full border uppercase tracking-wider font-semibold font-mono flex items-center gap-0.5 ${
                isOnline 
                  ? 'bg-emerald-500/30 text-emerald-100 border-emerald-450/30 shadow-xs' 
                  : 'bg-rose-950/40 text-pink-200 border-rose-500/30'
              }`}>
                {isOnline ? '● Online' : '● Offline Mode'}
              </span>
            </div>
            <p className="text-pink-100 text-xs mt-1">Selamat datang kembali,</p>
            <h2 className="text-lg font-bold tracking-tight line-clamp-1">{profile.nama}</h2>
            <p className="font-mono text-[10px] text-pink-100/80">NIM. {profile.nim}</p>
          </div>
          <button 
            onClick={() => {
              onFireExplicitIntent('ProfileActivity', { nim: profile.nim });
              onNavigateToProfile();
            }}
            className="w-10 h-10 rounded-full bg-rose-950 flex items-center justify-center font-bold text-sm text-pink-200 border border-pink-400/30 hover:bg-rose-900 transition-colors shrink-0"
          >
            {profile.nama.split(' ').map(n => n[0]).join('').substring(0, 2)}
          </button>
        </div>

        {/* Mini stats dashboard */}
        <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-rose-300/40 text-center">
          <div className="bg-rose-950/45 p-2 rounded-xl">
            <span className="text-[10px] text-pink-200 block font-medium">IPS Terakhir</span>
            <span className="text-sm font-bold text-white">3.82</span>
          </div>
          <div className="bg-rose-950/45 p-2 rounded-xl">
            <span className="text-[10px] text-pink-200 block font-medium font-sans">Total SKS</span>
            <span className="text-sm font-bold text-white">{totalSks} SKS</span>
          </div>
          <div className="bg-rose-950/45 p-2 rounded-xl">
            <span className="text-[10px] text-pink-200 block font-medium">Kelas KRS</span>
            <span className="text-sm font-bold text-rose-200">{registeredCourses.length} Kuliah</span>
          </div>
        </div>
      </div>

      {/* 2. Quick Action Grid Menu (Material Design 3 Quick Menus with rose/pink tints) */}
      <div>
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-sans">Menu Cepat (Quick Actions)</h3>
          <span className="text-[10px] text-rose-600 font-mono flex items-center gap-1">
            <Flower className="w-3 h-3 text-rose-500 fill-rose-150" />
            BLOOMIFY Intent Tools
          </span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {QUICK_ACTIONS.map((action) => {
            const isImplicit = action.type === 'IMPLICIT';
            return (
              <button
                key={action.id}
                onClick={() => handleQuickAction(action)}
                className="group relative flex flex-col text-left p-3.5 bg-white border border-rose-100/50 rounded-2xl hover:border-pink-400/50 hover:shadow-xs transition-all duration-300 cursor-pointer overflow-hidden"
              >
                {/* Visual Intent indicator in card corner */}
                <span className={`absolute top-2 right-2 text-[8px] font-bold px-1.5 py-0.2 rounded-full ${
                  isImplicit ? 'bg-rose-50 text-rose-600 border border-rose-100' : 'bg-pink-50 text-pink-650 border border-pink-100'
                }`}>
                  {isImplicit ? 'Implicit' : 'Explicit'}
                </span>

                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${
                  action.icon === 'GraduationCap' ? 'bg-pink-50 text-pink-600 group-hover:bg-pink-100' :
                  action.icon === 'Calendar' ? 'bg-rose-50/70 text-rose-650 group-hover:bg-rose-100' :
                  action.icon === 'MessageSquare' ? 'bg-pink-50 text-pink-650 group-hover:bg-pink-100' : 'bg-rose-50 text-rose-600 group-hover:bg-rose-100'
                } transition-colors animate-pulse`}>
                  {action.icon === 'GraduationCap' && <BookOpen className="w-5 h-5" />}
                  {action.icon === 'Calendar' && <Calendar className="w-5 h-5" />}
                  {action.icon === 'MessageSquare' && <MessageSquare className="w-5 h-5" />}
                  {action.icon === 'MapPin' && <Map className="w-5 h-5" />}
                </div>

                <h4 className="font-semibold text-xs text-slate-800 tracking-tight leading-tight group-hover:text-rose-600 transition-colors flex items-center gap-1">
                  {action.label}
                </h4>
                <p className="text-[10px] text-slate-400 mt-1 leading-normal line-clamp-2">
                  {action.deskripsi}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Registered Courses (KRS List) Passed data container */}
      <div>
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">KRS Terpilih ({registeredCourses.length})</h3>
          <span className="text-[10px] text-rose-450 font-mono font-medium">Data Passing Output</span>
        </div>

        {registeredCourses.length === 0 ? (
          <div className="p-5 bg-rose-50/50 border border-dashed border-rose-200 rounded-2xl text-center space-y-2">
            <Flower className="w-6 h-6 text-pink-400 mx-auto animate-spin" style={{ animationDuration: '12s' }} />
            <h4 className="text-xs font-bold text-rose-900 leading-tight">Belum Ada SKS Terpilih</h4>
            <p className="text-[10px] text-slate-500 max-w-xs mx-auto">
              Silahkan klik <strong>Katalog Mata Kuliah</strong> atau <strong>Isi KRS</strong> untuk mendaftarkan mata kuliah baru ke sistem akademik Anda.
            </p>
            <button
              onClick={() => {
                onFireExplicitIntent('CourseListActivity', { source: 'empty_state_button' });
                onNavigateToCourses();
              }}
              className="mt-2 text-xs text-rose-600 hover:text-rose-800 font-semibold inline-flex items-center gap-1 bg-white px-3 py-1.5 rounded-full border border-rose-205 hover:border-pink-300 shadow-sm"
            >
              Isi SKS Sekarang <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {registeredCourses.map((course) => (
              <div
                key={course.id}
                onClick={() => {
                   onFireExplicitIntent('CourseDetailActivity', { id: course.id, from: 'MainActivity_RegisteredList' });
                   onNavigateToCourseDetail(course);
                }}
                className="flex items-center justify-between p-3.5 bg-white border border-rose-100 rounded-2xl hover:border-rose-300 hover:shadow-xs transition-all cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center font-bold text-xs">
                    {course.sks}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 line-clamp-1">{course.nama}</h4>
                    <p className="text-[10px] text-slate-400 font-mono">{course.kode} • {course.hari}, {course.jam}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 bg-rose-50 text-rose-700 px-2 py-0.5 rounded-full text-[9px] font-bold border border-rose-100/50">
                  <Flower className="w-3 h-3 text-rose-500 animate-spin" style={{ animationDuration: '6s' }} /> Terdaftar
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 4. Mini Academic Guide Informational panel */}
      <div className="bg-rose-50/30 border border-rose-100/80 p-4 rounded-2xl space-y-2 text-left">
        <h4 className="text-xs font-bold text-rose-800 flex items-center gap-1.5 font-sans">
          <Flower className="w-4 h-4 text-pink-500 fill-pink-100 animate-spin" style={{ animationDuration: '10s' }} /> Aturan Pengisian SKS BLOOMIFY
        </h4>
        <p className="text-[10px] text-slate-500 leading-normal">
          Berdasarkan IP Semester terakhir (IPS: 3.82), Anda berhak mengambil maksimal <strong>24 SKS</strong> pada semester 6 ini. Pastikan konsultasi ke dosen wali sebelum pendaftaran KRS ditutup.
        </p>
      </div>
    </div>
  );
}
