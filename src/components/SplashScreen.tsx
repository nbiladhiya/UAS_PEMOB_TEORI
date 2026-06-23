import { motion } from 'motion/react';
import { GraduationCap, BookOpen, User, ArrowRight, Flower } from 'lucide-react';

interface SplashScreenProps {
  onComplete: () => void;
  studentName: string;
  studentNim: string;
}

export default function SplashScreen({ onComplete, studentName, studentNim }: SplashScreenProps) {
  return (
    <div className="h-full bg-linear-to-br from-rose-900 via-pink-950 to-slate-950 text-white flex flex-col justify-between p-8 relative overflow-hidden select-none">
      {/* Decorative Orbs resembling soft cherry blossoms */}
      <div className="absolute top-[-5%] right-[-10%] w-72 h-72 rounded-full bg-pink-500/20 blur-3xl animate-pulse" />
      <div className="absolute bottom-[-10%] left-[-15%] w-80 h-80 rounded-full bg-rose-400/20 blur-3xl" />
      
      {/* Floating flower elements */}
      <div className="absolute top-[15%] left-[10%] opacity-25 animate-bounce" style={{ animationDuration: '6s' }}>
        <Flower className="w-6 h-6 text-pink-300" />
      </div>
      <div className="absolute top-[40%] right-[15%] opacity-20 animate-bounce" style={{ animationDuration: '4s' }}>
        <Flower className="w-5 h-5 text-rose-300" />
      </div>
      <div className="absolute bottom-[25%] right-[25%] opacity-15 rotate-12">
        <Flower className="w-8 h-8 text-pink-400" />
      </div>

      {/* Top Meta */}
      <div className="flex justify-between items-center z-10">
        <span className="font-mono text-[10px] text-pink-300 tracking-wider flex items-center gap-1">
          <Flower className="w-3.5 h-3.5 text-pink-400 animate-spin" style={{ animationDuration: '10s' }} />
          UNIVERSITAS INDONESIA RAYA
        </span>
        <span className="font-mono text-[10px] bg-pink-500/20 text-pink-200 px-2 py-0.5 rounded-full border border-pink-500/30">
          Cherry Blossom M3
        </span>
      </div>

      {/* Main Branding Logo */}
      <div className="flex-1 flex flex-col justify-center items-center text-center z-10 py-10">
        <motion.div
          initial={{ scale: 0.3, opacity: 0, rotate: -45 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 120, damping: 15 }}
          className="w-24 h-24 bg-linear-to-tr from-pink-500 via-rose-400 to-pink-300 rounded-3xl flex items-center justify-center shadow-xl mb-6 shadow-pink-500/10 border border-white/10"
        >
          <div className="relative">
            <GraduationCap className="w-12 h-12 text-slate-900" />
            <Flower className="w-5 h-5 text-rose-900 absolute -bottom-1 -right-1 animate-spin" style={{ animationDuration: '20s' }} />
          </div>
        </motion.div>

        <motion.h1
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="text-2xl font-bold font-sans tracking-tight leading-none text-white drop-shadow-md"
        >
          BLOOMIFY Mobile
        </motion.h1>
        
        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="text-pink-200 text-xs mt-2 max-w-xs px-4"
        >
          Panduan Akademik Mahasiswa • Blossom Edition 🌸
        </motion.p>
      </div>

      {/* Bottom Profile Loading Info */}
      <div className="space-y-6 z-10">
        <motion.div
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="bg-white/5 border border-white/10 rounded-2xl p-4 backdrop-blur-md flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-pink-500/20 flex items-center justify-center">
              <User className="w-5 h-5 text-pink-300" />
            </div>
            <div className="text-left">
              <p className="text-[10px] text-pink-300 uppercase tracking-wider leading-none">Login Akun</p>
              <h3 className="font-semibold text-sm text-slate-100">{studentName}</h3>
              <p className="text-xs font-mono text-slate-300">NIM. {studentNim}</p>
            </div>
          </div>
          <div className="w-2.5 h-2.5 rounded-full bg-rose-400 animate-pulse" />
        </motion.div>

        {/* Loading Bar & Skip Button */}
        <div className="space-y-3">
          <div className="h-1 bg-white/10 rounded-full overflow-hidden w-full">
            <motion.div
              initial={{ width: "0%" }}
              animate={{ width: "100%" }}
              transition={{ duration: 2.2, ease: "easeInOut" }}
              onAnimationComplete={onComplete}
              className="h-full bg-linear-to-r from-pink-400 via-rose-300 to-amber-300"
            />
          </div>
          <div className="flex justify-between items-center text-slate-400 text-[10px]">
            <span>Memuat Activity / BLOOMIFY Controller...</span>
            <button
              onClick={onComplete}
              className="flex items-center gap-1 text-pink-300 font-semibold focus:outline-hidden hover:text-white"
            >
              Skip <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
