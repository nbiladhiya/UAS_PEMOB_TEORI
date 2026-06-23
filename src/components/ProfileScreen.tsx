import { useState } from 'react';
import { Profile, MataKuliah } from '../types';
import { User, Mail, Phone, Calendar, Briefcase, GraduationCap, Save, CheckCircle, Smartphone, AlertCircle, Flower } from 'lucide-react';

interface ProfileScreenProps {
  profile: Profile;
  registeredCourses: MataKuliah[];
  onUpdateProfile: (updated: Profile) => void;
  onFireExplicitIntent: (target: string, payload: Record<string, any>) => void;
  onFireImplicitIntent: (action: string, text: string, data: Record<string, any>) => void;
}

export default function ProfileScreen({
  profile,
  registeredCourses,
  onUpdateProfile,
  onFireExplicitIntent,
  onFireImplicitIntent,
}: ProfileScreenProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [nama, setNama] = useState(profile.nama);
  const [nim, setNim] = useState(profile.nim);
  const [jurusan, setJurusan] = useState(profile.jurusan);
  const [email, setEmail] = useState(profile.email);
  const [telepon, setTelepon] = useState(profile.telepon);

  const handleSave = () => {
    const updated: Profile = {
      ...profile,
      nama,
      nim,
      jurusan,
      email,
      telepon
    };
    onUpdateProfile(updated);
    setIsEditing(false);

    // Fire explicit Intent showing modified student profile state
    onFireExplicitIntent('MainActivity', {
      action: 'UPDATE_PROFILE',
      old_status: 'STALE',
      new_status: 'UPDATED',
      payload: updated
    });
  };

  const totalSks = registeredCourses.reduce((sum, item) => sum + item.sks, 0);

  return (
    <div className="space-y-5 pb-20 overflow-y-auto h-full max-h-[600px] p-4 no-scrollbar">
      {/* 1. Profile visual Header */}
      <div className="text-center py-4 bg-rose-50/20 border border-rose-100 rounded-3xl relative overflow-hidden">
        <div className="absolute top-[-10%] right-[-10%] w-24 h-24 rounded-full bg-pink-500/5 blur-lg" />
        <div className="absolute bottom-[-10%] left-[-10%] w-24 h-24 rounded-full bg-rose-500/5 blur-lg" />

        <div className="relative inline-block">
          <div className="w-16 h-16 rounded-full bg-linear-to-tr from-rose-500 to-pink-500 p-0.5 mx-auto shadow-md">
            <div className="w-full h-full rounded-full bg-white flex items-center justify-center font-bold text-lg text-rose-600">
              {profile.nama.split(' ').map(n => n[0]).join('').substring(0, 2)}
            </div>
          </div>
          <span className="absolute bottom-0 right-0 w-4 h-4 bg-rose-500 border-2 border-white rounded-full flex items-center justify-center">
            <Flower className="w-2.5 h-2.5 text-white animate-spin" style={{ animationDuration: '4s' }} />
          </span>
        </div>

        <h2 className="text-base font-bold text-slate-800 mt-3 tracking-tight">{profile.nama}</h2>
        <p className="text-[10px] font-mono text-slate-400">NIM. {profile.nim}</p>

        <div className="flex items-center justify-center gap-1.5 mt-2 bg-rose-50 text-rose-700 px-3 py-0.5 rounded-full text-[10px] font-semibold w-fit mx-auto border border-rose-100/40">
          <GraduationCap className="w-3.5 h-3.5" />
          <span>Fakultas Teknologi Informasi</span>
        </div>
      </div>

      {/* 2. Interactive student info list / Editor block (Emulates Material TextInput layout) */}
      <div className="bg-white border border-rose-100/60 rounded-2xl p-4 space-y-4">
        <div className="flex justify-between items-center border-b border-rose-50 pb-2">
          <h3 className="text-xs font-bold text-slate-800">Biografi Mahasiswa</h3>
          <button
            onClick={() => {
              if (isEditing) {
                handleSave();
              } else {
                setIsEditing(true);
              }
            }}
            className="text-[10px] font-bold text-rose-600 hover:text-rose-800 flex items-center gap-1 bg-rose-50 border border-rose-100/50 px-2.5 py-1 rounded-lg cursor-pointer"
          >
            {isEditing ? (
              <>
                <Save className="w-3.5 h-3.5" /> Simpan Perubahan
              </>
            ) : (
              <>
                <User className="w-3.5 h-3.5" /> Sunting Profil (Intent)
              </>
            )}
          </button>
        </div>

        <div className="space-y-3.5 text-xs text-left">
          {/* Nama form */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Nama Lengkap</label>
            {isEditing ? (
              <input
                type="text"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-rose-150 rounded-xl text-xs text-slate-700 focus:outline-hidden focus:border-rose-400"
              />
            ) : (
              <div className="flex items-center gap-2 py-1 text-slate-700">
                <User className="w-4 h-4 text-rose-450" />
                <span className="font-medium text-slate-800">{profile.nama}</span>
              </div>
            )}
          </div>

          {/* NIM form */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Nomor Induk Mahasiswa (NIM)</label>
            {isEditing ? (
              <input
                type="text"
                value={nim}
                onChange={(e) => setNim(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-rose-150 rounded-xl text-xs text-slate-700 focus:outline-hidden focus:border-rose-400"
              />
            ) : (
              <div className="flex items-center gap-2 py-1 text-slate-700 font-mono">
                <Smartphone className="w-4 h-4 text-rose-455" />
                <span className="font-medium text-slate-800">{profile.nim}</span>
              </div>
            )}
          </div>

          {/* Jurusan form */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Jurusan / Program Studi</label>
            {isEditing ? (
              <input
                type="text"
                value={jurusan}
                onChange={(e) => setJurusan(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-rose-150 rounded-xl text-xs text-slate-700 focus:outline-hidden focus:border-rose-400"
              />
            ) : (
              <div className="flex items-center gap-2 py-1 text-slate-700">
                <Briefcase className="w-4 h-4 text-rose-455" />
                <span className="font-medium text-slate-800">{profile.jurusan} ({profile.angkatan})</span>
              </div>
            )}
          </div>

          {/* Email form */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Kanal Email Google</label>
            {isEditing ? (
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-rose-150 rounded-xl text-xs text-slate-700 focus:outline-hidden focus:border-rose-400"
              />
            ) : (
              <div className="flex items-center gap-2 py-1 text-slate-700">
                <Mail className="w-4 h-4 text-rose-455" />
                <span className="font-medium text-slate-800">{profile.email}</span>
              </div>
            )}
          </div>

          {/* Telepon form */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Nomor Telepon / WhatsApp</label>
            {isEditing ? (
              <input
                type="text"
                value={telepon}
                onChange={(e) => setTelepon(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-rose-150 rounded-xl text-xs text-slate-700 focus:outline-hidden focus:border-rose-400"
              />
            ) : (
              <div className="flex items-center gap-2 py-1 text-slate-700">
                <Phone className="w-4 h-4 text-rose-455" />
                <span className="font-medium text-slate-800">{profile.telepon}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 3. Summary of academic choices progress */}
      <div className="p-4 bg-white border border-rose-100/50 rounded-2xl text-left space-y-3">
        <h4 className="text-xs font-bold text-slate-800">Ringkasan Studi BLOOMIFY Semester ini</h4>
        <div className="grid grid-cols-2 gap-2 text-center text-xs">
          <div className="bg-rose-50/20 p-2.5 rounded-xl border border-rose-100/60">
            <span className="text-[9px] text-slate-400 block uppercase font-mono">Batas Max SKS</span>
            <span className="text-sm font-bold text-rose-700">24 SKS</span>
          </div>
          <div className="bg-rose-50/20 p-2.5 rounded-xl border border-rose-100/60">
            <span className="text-[9px] text-slate-400 block uppercase font-mono">Diambil Sekarang</span>
            <span className={`text-sm font-bold ${totalSks > 24 ? 'text-red-500' : 'text-rose-600'}`}>{totalSks} SKS</span>
          </div>
        </div>

        {totalSks > 24 && (
          <div className="flex items-center gap-1.5 text-[9px] text-red-500 bg-red-50 p-2 rounded-lg border border-red-100">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>Peringatan: Beban SKS Anda melebihi kuota aturan akademik (24 SKS). Hapus mata kuliah yang tidak perlu!</span>
          </div>
        )}

        <div>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-2">Mata Kuliah Terdaftar di KRS</span>
          {registeredCourses.length === 0 ? (
            <p className="text-[10px] text-slate-400 italic">Belum ada mata kuliah terpilih di lembar KRS virtual.</p>
          ) : (
            <div className="space-y-1.5">
              {registeredCourses.map((course) => (
                <div key={course.id} className="flex justify-between items-center bg-rose-50/30 p-2 rounded-lg text-[10px] text-slate-600 border border-rose-50/70">
                  <span className="font-semibold">{course.nama}</span>
                  <span className="bg-white px-2 py-0.5 rounded border border-rose-100 font-bold shrink-0">{course.sks} SKS</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
