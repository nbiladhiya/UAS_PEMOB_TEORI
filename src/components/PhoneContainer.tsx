import { ReactNode, useState } from 'react';
import { Menu, Battery, Wifi, Signal, Home, BookOpen, User, Bell, ChevronLeft, Flower, PlusCircle, Settings } from 'lucide-react';
import { Profile, MataKuliah } from '../types';

interface PhoneContainerProps {
  children: ReactNode;
  activeScreen: 'splash' | 'home' | 'courses' | 'profile' | 'detail' | 'manage' | 'settings';
  onNavigate: (screen: 'home' | 'courses' | 'profile' | 'manage' | 'settings') => void;
  onOpenDrawer: () => void;
  onBack: () => void;
  profile: Profile;
  registeredCoursesCount: number;
  notificationsCount?: number;
  onOpenNotifications?: () => void;
}

export default function PhoneContainer({
  children,
  activeScreen,
  onNavigate,
  onOpenDrawer,
  onBack,
  profile,
  registeredCoursesCount,
  notificationsCount = 0,
  onOpenNotifications
}: PhoneContainerProps) {
  // Current emulated timestamp
  const currentTime = "14:16";

  return (
    <div className="w-full max-w-[390px] h-[780px] bg-slate-950 rounded-[50px] p-3.5 shadow-2xl border-[10px] border-slate-900 relative flex flex-col justify-between overflow-hidden shrink-0 select-none mx-auto">
      
      {/* 1. Android Camera Speaker Notch */}
      <div className="absolute top-2 left-1/2 -translate-x-1/2 w-32 h-6 bg-slate-900 rounded-full z-50 flex items-center justify-center p-1 border border-slate-800">
        <div className="w-2.5 h-2.5 rounded-full bg-slate-950 border border-rose-500/20 shrink-0 animate-pulse mr-8" />
        <div className="w-10 h-1 bg-slate-950 rounded-full shrink-0" />
      </div>

      {/* 2. Emulated Device Status Bar (Wifi, Signal, battery, Clock) */}
      <div className="pt-5 px-6 pb-2 text-white bg-slate-950 flex justify-between items-center text-[10px] font-mono tracking-wide z-20">
        <span className="flex items-center gap-1">
          <Flower className="w-3 h-3 text-pink-400 animate-spin" style={{ animationDuration: '8s' }} />
          {currentTime}
        </span>
        <div className="flex items-center gap-1.5 text-[11px]">
          <Signal className="w-3 h-3 text-slate-300" />
          <Wifi className="w-3 h-3 text-slate-300" />
          <div className="flex items-center gap-0.5">
            <span className="text-[9px]">98%</span>
            <Battery className="w-3.5 h-3.5 text-rose-400 fill-rose-400" />
          </div>
        </div>
      </div>

      {/* 3. Top Action Bar Theme (Material 3 Appbar Layout - Sakura Pink Gradient) */}
      {activeScreen !== 'splash' && (
        <div className="bg-linear-to-r from-rose-600 via-pink-600 to-rose-500 text-white px-4 py-3 flex items-center justify-between shadow-md z-10 select-none">
          <div className="flex items-center gap-2.5">
            {activeScreen === 'detail' ? (
              <button
                onClick={onBack}
                className="p-1 rounded-full hover:bg-white/10 text-white transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            ) : (
              <button
                onClick={onOpenDrawer}
                className="p-1.5 rounded-xl hover:bg-white/10 text-white transition-all cursor-pointer"
              >
                <Menu className="w-5 h-5 text-pink-100" />
              </button>
            )}
            <div className="text-left select-none">
              <h1 className="font-bold text-sm tracking-tight flex items-center gap-1">
                BLOOMIFY
                <Flower className="w-3.5 h-3.5 text-pink-200 fill-pink-100 animate-pulse" />
              </h1>
              <p className="text-[9px] text-pink-100 leading-none">Panduan Akademik Mahasiswa</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {onOpenNotifications && (
              <button
                onClick={onOpenNotifications}
                className="relative p-1.5 rounded-full hover:bg-white/10 text-white transition-colors cursor-pointer shrink-0"
              >
                <Bell className="w-5 h-5 text-pink-100" />
                {notificationsCount > 0 && (
                  <span className="absolute top-0 right-0 w-4 h-4 rounded-full bg-red-500 border border-white text-[9px] font-bold flex items-center justify-center text-white origin-center scale-110">
                    {notificationsCount}
                  </span>
                )}
              </button>
            )}
            
            <div className="relative shrink-0">
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-pink-305 animate-ping" />
              <div className="absolute top-1 right-1 w-2 h-2 rounded-full bg-rose-455" />
              <div className="w-9 h-9 rounded-full bg-rose-950 flex items-center justify-center font-bold text-xs text-rose-200 border border-rose-700/50">
                {profile.nama.split(' ').map(n => n[0]).join('').substring(0, 2)}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. Scrollable Screen Content Area */}
      <div className="flex-1 bg-rose-50/20 relative overflow-hidden select-none min-h-0">
        {children}
      </div>

      {/* 5. Bottom Navigation Component (Bottom Navigation Bar) */}
      {activeScreen !== 'splash' && (
        <div className="bg-white border-t border-rose-100 px-2 py-2 flex justify-around items-center text-slate-400 z-20 select-none rounded-b-[36px]">
          {/* Home Tab item */}
          <button
            onClick={() => onNavigate('home')}
            className={`flex flex-col items-center justify-center pb-1 gap-1 transition-all group cursor-pointer ${
              activeScreen === 'home' ? 'text-rose-600 scale-105' : 'hover:text-slate-600'
            }`}
          >
            <div className={`px-2.5 py-1 rounded-full transition-all ${
              activeScreen === 'home' ? 'bg-rose-50' : 'group-hover:bg-rose-50/55'
            }`}>
              <Home className={`w-4 h-4 ${activeScreen === 'home' ? 'text-rose-600 fill-rose-105' : 'text-slate-400'}`} />
            </div>
            <span className="text-[8.5px] font-bold tracking-tight">Home</span>
          </button>

          {/* Catalog Tab item */}
          <button
            onClick={() => onNavigate('courses')}
            className={`flex flex-col items-center justify-center pb-1 gap-1 transition-all group cursor-pointer relative ${
              activeScreen === 'courses' || activeScreen === 'detail' ? 'text-rose-600 scale-105' : 'hover:text-slate-600'
            }`}
          >
            {registeredCoursesCount > 0 && (
              <span className="absolute top-0 right-1 w-4 h-4 bg-rose-500 text-white rounded-full text-[8px] font-mono font-bold flex items-center justify-center border border-white z-10">
                {registeredCoursesCount}
              </span>
            )}
            <div className={`px-2.5 py-1 rounded-full transition-all ${
              activeScreen === 'courses' || activeScreen === 'detail' ? 'bg-rose-50' : 'group-hover:bg-rose-50/55'
            }`}>
              <BookOpen className={`w-4 h-4 ${activeScreen === 'courses' || activeScreen === 'detail' ? 'text-rose-600' : 'text-slate-400'}`} />
            </div>
            <span className="text-[8.5px] font-bold tracking-tight">KRS / Kelas</span>
          </button>

          {/* Manage Tab item */}
          <button
            onClick={() => onNavigate('manage')}
            className={`flex flex-col items-center justify-center pb-1 gap-1 transition-all group cursor-pointer ${
              activeScreen === 'manage' ? 'text-rose-600 scale-105' : 'hover:text-slate-600'
            }`}
          >
            <div className={`px-2.5 py-1 rounded-full transition-all ${
              activeScreen === 'manage' ? 'bg-rose-50' : 'group-hover:bg-rose-50/55'
            }`}>
              <PlusCircle className={`w-4 h-4 ${activeScreen === 'manage' ? 'text-rose-600' : 'text-slate-400'}`} />
            </div>
            <span className="text-[8.5px] font-bold tracking-tight">Kelola SKS</span>
          </button>

          {/* Profile Tab item */}
          <button
            onClick={() => onNavigate('profile')}
            className={`flex flex-col items-center justify-center pb-1 gap-1 transition-all group cursor-pointer ${
              activeScreen === 'profile' ? 'text-rose-600 scale-105' : 'hover:text-slate-600'
            }`}
          >
            <div className={`px-2.5 py-1 rounded-full transition-all ${
              activeScreen === 'profile' ? 'bg-rose-50' : 'group-hover:bg-rose-50/55'
            }`}>
              <User className={`w-4 h-4 ${activeScreen === 'profile' ? 'text-rose-600 fill-rose-105' : 'text-slate-400'}`} />
            </div>
            <span className="text-[8.5px] font-bold tracking-tight">Profil</span>
          </button>

          {/* Settings Tab item */}
          <button
            onClick={() => onNavigate('settings')}
            className={`flex flex-col items-center justify-center pb-1 gap-1 transition-all group cursor-pointer ${
              activeScreen === 'settings' ? 'text-rose-600 scale-105' : 'hover:text-slate-600'
            }`}
          >
            <div className={`px-2.5 py-1 rounded-full transition-all ${
              activeScreen === 'settings' ? 'bg-rose-50' : 'group-hover:bg-rose-50/55'
            }`}>
              <Settings className={`w-4 h-4 ${activeScreen === 'settings' ? 'text-rose-600' : 'text-slate-400'}`} />
            </div>
            <span className="text-[8.5px] font-bold tracking-tight">Setelan</span>
          </button>
        </div>
      )}

      {/* 6. Mechanical Android Gesture Navigation Indicator pill */}
      <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-28 h-1 bg-slate-805 rounded-full z-50 pointer-events-none" />
    </div>
  );
}
