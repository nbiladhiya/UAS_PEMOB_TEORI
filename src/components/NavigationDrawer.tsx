import { motion, AnimatePresence } from 'motion/react';
import { Home, BookOpen, User, X, MapPin, Phone, HelpCircle, ShieldCheck, Mail, LogOut, Code, Flower } from 'lucide-react';
import { Profile, MataKuliah } from '../types';

interface NavigationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  profile: Profile;
  registeredCourses: MataKuliah[];
  onNavigate: (screen: 'home' | 'courses' | 'profile' | 'manage' | 'settings') => void;
  onFireImplicitIntent: (action: string, text: string, data: Record<string, any>) => void;
  onReset: () => void;
}

export default function NavigationDrawer({
  isOpen,
  onClose,
  profile,
  registeredCourses,
  onNavigate,
  onFireImplicitIntent,
  onReset
}: NavigationDrawerProps) {
  const handleMapClick = () => {
    onClose();
    onFireImplicitIntent(
      'MAPS',
      'Membuka lokasi Universitas Indonesia Raya di Google Maps',
      { uri: 'https://www.google.com/maps/search/?api=1&query=President+University+Cikarang' }
    );
    window.open('https://www.google.com/maps/search/?api=1&query=President+University+Cikarang', '_blank');
  };

  const menuItems = [
    { icon: Home, label: 'Dashboard Utama', screen: 'home' as const },
    { icon: BookOpen, label: 'Katalog Mata Kuliah', screen: 'courses' as const },
    { icon: Code, label: 'Kelola Database SKS', screen: 'manage' as const },
    { icon: User, label: 'Profil Saya', screen: 'profile' as const },
    { icon: ShieldCheck, label: 'Setelan & MMKV Cache', screen: 'settings' as const },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black z-40"
          />

          {/* Drawer sidebar */}
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="absolute inset-y-0 left-0 w-4/5 max-w-[300px] bg-white text-slate-800 z-50 flex flex-col shadow-2xl rounded-r-3xl"
          >
            {/* Header with Student Bio (Material 3 Header - Sakura Theme) */}
            <div className="bg-linear-to-br from-rose-900 via-pink-900 to-rose-950 text-white p-6 rounded-tr-3xl relative overflow-hidden">
              <div className="absolute top-[-30%] right-[-20%] w-36 h-36 rounded-full bg-pink-500/20 blur-xl animate-pulse" />
              <div className="absolute bottom-[-10%] left-[-10%] w-24 h-24 rounded-full bg-rose-500/20 blur-xl" />

              <div className="flex justify-between items-start mb-4 z-10 relative">
                <div className="w-12 h-12 rounded-full bg-linear-to-tr from-rose-550 to-pink-400 p-0.5 shadow-md">
                  <div className="w-full h-full rounded-full bg-rose-950 flex items-center justify-center font-bold text-lg text-pink-300 border border-white/5">
                    {profile.nama.split(' ').map(n => n[0]).join('').substring(0, 2)}
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="p-1 rounded-full hover:bg-white/10 text-white transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="z-10 relative text-left">
                <h3 className="font-bold text-base tracking-tight leading-tight line-clamp-1">{profile.nama}</h3>
                <p className="text-[11px] text-pink-200 mt-1 font-mono">NIM. {profile.nim}</p>
                <div className="flex items-center gap-1.5 mt-2 bg-white/10 px-2 py-0.5 rounded-full text-[9px] w-fit">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-pulse" />
                  Sms 6 • BLOOMIFY Scholar
                </div>
              </div>
            </div>

            {/* Scrolling Navigation Links */}
            <div className="flex-1 overflow-y-auto py-6 px-3 space-y-7">
              {/* Main Routing Links */}
              <div className="text-left">
                <p className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Menu Navigasi</p>
                <div className="space-y-1">
                  {menuItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.label}
                        onClick={() => {
                          onNavigate(item.screen);
                          onClose();
                        }}
                        className="w-full flex items-center gap-3.5 px-4 py-3 rounded-2xl text-sm font-medium text-slate-700 hover:bg-rose-50/50 hover:text-rose-900 transition-all text-left cursor-pointer"
                      >
                        <Icon className="w-5 h-5 text-rose-500" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Implicit Intents menu */}
              <div className="text-left">
                <p className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Utilitas & Lokasi</p>
                <div className="space-y-1">
                  <button
                    onClick={handleMapClick}
                    className="w-full flex items-center gap-3.5 px-4 py-3 rounded-2xl text-sm font-medium text-slate-600 hover:bg-rose-50/50 text-left cursor-pointer"
                  >
                    <MapPin className="w-5 h-5 text-pink-500" />
                    <div className="flex-1">
                      <p className="text-slate-800 font-medium">Peta Universitas</p>
                      <p className="text-[10px] text-slate-400">Implicit: Google Maps</p>
                    </div>
                  </button>

                  <button
                    onClick={() => {
                      onClose();
                      onFireImplicitIntent('DIAL', 'Melakukan panggilan ke akademik pusat', { uri: 'tel:081234567890' });
                      window.open('tel:081234567890');
                    }}
                    className="w-full flex items-center gap-3.5 px-4 py-3 rounded-2xl text-sm font-medium text-slate-600 hover:bg-rose-50/50 text-left cursor-pointer"
                  >
                    <Phone className="w-5 h-5 text-rose-500" />
                    <div className="flex-1">
                      <p className="text-slate-800 font-medium">Hubungi Akademik</p>
                      <p className="text-[10px] text-slate-400">Implicit: Phone Dial</p>
                    </div>
                  </button>
                </div>
              </div>

              {/* Extra Info */}
              <div className="text-left">
                <p className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Informasi Tambahan</p>
                <div className="space-y-1 text-slate-600">
                  <div className="flex items-center gap-3.5 px-4 py-2.5 text-xs">
                    <ShieldCheck className="w-4 h-4 text-rose-500" />
                    <span>Akreditasi Institusi: <strong>A</strong></span>
                  </div>
                  <div className="flex items-center gap-3.5 px-4 py-2.5 text-xs">
                    <HelpCircle className="w-4 h-4 text-rose-400" />
                    <span>Sistem IPK Min: <strong>2.00 (KRS)</strong></span>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer containing app status and data reset */}
            <div className="p-4 border-t border-slate-100 bg-slate-50 space-y-3 rounded-br-3xl">
              <div className="flex justify-between items-center text-xs text-slate-500">
                <span>Mata Kuliah Ditambahkan</span>
                <span className="font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-100">
                  {registeredCourses.length} Kelas
                </span>
              </div>
              <button
                onClick={() => {
                  if (confirm('Atur ulang seluruh data aplikasi (KRS & Intent logs)?')) {
                    onReset();
                    onClose();
                  }
                }}
                className="w-full py-2 bg-rose-50 text-rose-600 border border-rose-200 hover:bg-rose-100 transition-colors rounded-xl text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                Reset Data Aplikasi
              </button>
              <div className="text-center select-none">
                <p className="text-[9px] text-slate-400 font-mono">Dibuat untuk Simulasi Matkul Mobile</p>
                <p className="text-[9px] text-rose-400 font-bold font-mono uppercase flex items-center justify-center gap-1">
                  <Flower className="w-3 h-3 text-rose-500 animate-spin" />
                  Android / BLOOMIFY Edition
                </p>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
