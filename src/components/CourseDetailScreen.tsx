import { MataKuliah, Profile } from '../types';
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  MapPin,
  Mail,
  Share2,
  PhoneCall,
  CheckCircle,
  Clock,
  Map,
  MessageSquare,
  Bookmark,
  CheckCircle2,
  FileText,
  UserCheck,
  Flower
} from 'lucide-react';

interface CourseDetailScreenProps {
  course: MataKuliah;
  profile: Profile;
  isRegistered: boolean;
  onBack: () => void;
  onRegister: (course: MataKuliah) => void;
  onFireImplicitIntent: (action: string, text: string, data: Record<string, any>) => void;
  onFireExplicitIntent: (target: string, payload: Record<string, any>) => void;
}

export default function CourseDetailScreen({
  course,
  profile,
  isRegistered,
  onBack,
  onRegister,
  onFireImplicitIntent,
  onFireExplicitIntent,
}: CourseDetailScreenProps) {

  // IMPLICIT INTENT 1: Hubungi Dosen (Phone or WhatsApp)
  const handleHubungiDosen = () => {
    const waUrl = `https://wa.me/${course.dosen.telepon.replace(/\+/g, '')}?text=Halo%20${encodeURIComponent(course.dosen.nama)}%2C%20saya%20${encodeURIComponent(profile.nama)}%20(NIM%3A%20${profile.nim})%20ingin%20berkonsultasi%20mengenai%20Mata%20Kuliah%20${encodeURIComponent(course.nama)}.`;
    onFireImplicitIntent(
      'WHATSAPP',
      `Membuka aplikasi WhatsApp / Dial Dosen: ${course.dosen.nama}`,
      {
        uri: waUrl,
        number: course.dosen.telepon,
        extraText: `Pesan Konsultasi KRS dari ${profile.nama}`
      }
    );
    window.open(waUrl, '_blank');
  };

  // IMPLICIT INTENT 2: Lihat Di Google Maps
  const handleLihatDiGoogleMaps = () => {
    const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(course.ruangan + ' President University Cikarang')}`;
    onFireImplicitIntent(
      'MAPS',
      `Melihat lokasi kelas / Ruangan (${course.ruangan}) Universitas di Google Maps`,
      {
        uri: mapsUrl,
        query: `${course.ruangan} President University`
      }
    );
    window.open(mapsUrl, '_blank');
  };

  // IMPLICIT INTENT 3: Bagikan Mata Kuliah
  const handleBagikanMataKuliah = () => {
    const shareText = `Halo rekan mahasiswa! Saya merekomendasikan mata kuliah [${course.kode}] ${course.nama} oleh dosen ${course.dosen.nama} (${course.sks} SKS, Semester ${course.semester}). Ayo mendaftar!`;
    const shareUrl = `https://ais-pre-y4y4wm3ihksr7uqu35frpw-947009505900.asia-southeast1.run.app/detail/${course.id}`;
    
    onFireImplicitIntent(
      'SEND',
      `Membuka pilihan Share/Bagikan untuk mengirim info Mata Kuliah ke media sosial`,
      {
        action: 'android.intent.action.SEND',
        mimeType: 'text/plain',
        text: shareText,
        uri: shareUrl
      }
    );

    if (navigator.share) {
      navigator.share({
        title: course.nama,
        text: shareText,
        url: shareUrl,
      }).catch((err) => console.log('Share canceled', err));
    } else {
      navigator.clipboard.writeText(shareText + ' Link: ' + shareUrl);
      alert('Info Mata Kuliah telah disalin ke papan klip! Anda dapat membagikannya ke media sosial apa pun.');
    }
  };

  // IMPLICIT INTENT 4: Kirim Email Ke Dosen
  const handleKirimEmail = () => {
    const mailtoUrl = `mailto:${course.dosen.email}?subject=KRS%20Consultation%20-%20${encodeURIComponent(course.nama)}&body=Dear%2520${encodeURIComponent(course.dosen.nama)}%2C%250A%250ASaya%2520ingin%2520meminta%2520bimbingan%2520KRS%2520mengenai%2520kelas%2520Anda.%250A%250ANama%253A%2520${encodeURIComponent(profile.nama)}%250ANIM%253A%2520${profile.nim}%250A`;
    onFireImplicitIntent(
      'SENDTO',
      `Membukan aplikasi Client Email (Gmail/Outlook) untuk berkirim surat ke dosen`,
      {
        uri: `mailto:${course.dosen.email}`,
        recipient: course.dosen.email,
        subject: `Bimbingan KRS - ${course.nama}`
      }
    );
    window.open(mailtoUrl);
  };

  // EXPLICIT INTENT: Daftar (Register) Mata Kuliah dan kirim data kembali ke Home Screen
  const handleDaftarMataKuliah = () => {
    // Send explicit intent returning to MainActivity with academic selection payload
    onFireExplicitIntent('MainActivity', {
      registered_course_id: course.id,
      registered_course_nama: course.nama,
      status: !isRegistered ? 'ADDED' : 'REMOVED',
      student_nama: profile.nama,
      student_nim: profile.nim,
      intent_origin: 'CourseDetailActivity'
    });
    
    onRegister(course);
  };

  return (
    <div className="space-y-5 pb-24 overflow-y-auto h-full max-h-[600px] p-4 no-scrollbar">
      {/* App Bar Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => {
            onFireExplicitIntent('CourseListActivity', { back: true });
            onBack();
          }}
          className="p-2 rounded-full hover:bg-rose-50 text-slate-700 transition"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <span className="text-xs font-bold font-mono text-rose-550 flex items-center gap-1">
          <Flower className="w-3.5 h-3.5 text-rose-500 animate-spin" style={{ animationDuration: '6s' }} /> DETAIL ACTIVITY
        </span>
        <div className="w-9" />
      </div>

      {/* Course Hero Header (Material Card Accent - Sakura Theme) */}
      <div className="p-5 bg-linear-to-tr from-rose-900 via-pink-950 to-slate-950 text-white rounded-3xl relative overflow-hidden">
        <div className="absolute top-[-30%] right-[-10%] w-36 h-36 rounded-full bg-pink-500/10 blur-xl animate-pulse" />
        <div className="absolute bottom-[-20%] left-[-10%] w-24 h-24 rounded-full bg-rose-500/15 blur-lg" />

        <div className="flex items-center gap-2 mb-2">
          <span className="font-mono text-[9px] font-bold bg-white/10 text-pink-300 px-2 py-0.5 rounded-full border border-white/5 uppercase">
            {course.kode}
          </span>
          <span className="text-[10px] text-pink-250 font-medium">Semester {course.semester} • BLOOMIFY Class</span>
        </div>

        <h2 className="text-base font-bold leading-snug text-white tracking-tight">{course.nama}</h2>

        <div className="flex items-center justify-between mt-4 pt-4 border-t border-rose-900/60 text-xs">
          <div>
            <p className="text-pink-300 font-mono text-[10px]">BEBAN STUDI</p>
            <p className="font-bold text-sm text-yellow-350 mt-0.5">{course.sks} SKS</p>
          </div>
          <div className="text-right">
            <p className="text-pink-300 font-mono text-[10px]/none">RUANG & JADWAL</p>
            <p className="font-semibold text-slate-100 mt-0.5 truncate max-w-[170px]">
              {course.hari}, {course.jam.split(' ')[0]} ({course.ruangan})
            </p>
          </div>
        </div>
      </div>

      {/* Action Buttons: 1. Main Register SKS (Passing Data Action) */}
      <div className="space-y-2">
        <button
          onClick={handleDaftarMataKuliah}
          className={`w-full py-3.5 rounded-2xl font-semibold text-xs tracking-wide flex items-center justify-center gap-2 shadow-xs transition-all duration-300 cursor-pointer ${
            isRegistered
              ? 'bg-rose-50 text-rose-600 border border-rose-200 hover:bg-rose-100'
              : 'bg-linear-to-r from-rose-500 via-pink-500 to-rose-600 hover:opacity-90 text-white shadow-rose-600/15 border border-rose-600'
          }`}
        >
          {isRegistered ? (
            <>
              <Flower className="w-4 h-4 text-rose-500 animate-spin" style={{ animationDuration: '4s' }} />
              Batalkan Pendaftaran Kelas
            </>
          ) : (
            <>
              <UserCheck className="w-4 h-4 text-white animate-pulse" />
              Daftarkan SKS ke KRS Saya
            </>
          )}
        </button>
        <p className="text-center text-[9px] text-slate-400">
          Membuat Explicit Intent menuju <code>MainActivity</code> dengan data SKS terpilih.
        </p>
      </div>

      {/* Instructors Card Block (Material CardView) */}
      <div className="p-4 bg-white border border-rose-100/50 rounded-2xl space-y-4">
        <h4 className="text-xs font-bold text-slate-800 border-b border-rose-50 pb-2">Informasi Dosen Pengampu</h4>
        <div className="flex items-start gap-3.5">
          <img
            src={course.dosen.foto}
            alt={course.dosen.nama}
            referrerPolicy="no-referrer"
            className="w-12 h-12 rounded-full object-cover border border-rose-200/50 shadow-xs"
          />
          <div className="space-y-0.5 text-left flex-1 min-w-0">
            <p className="font-bold text-xs text-slate-800 tracking-tight leading-tight">{course.dosen.nama}</p>
            <p className="text-[10px] text-slate-400 font-mono">NIP. {course.dosen.nip}</p>
          </div>
        </div>

        {/* 2. Implicit Intent Buttons Area under Instructor bio */}
        <div className="grid grid-cols-2 gap-2 mt-2">
          {/* Email Implicit Intent */}
          <button
            onClick={handleKirimEmail}
            className="flex items-center justify-center gap-1.5 py-2.5 bg-rose-50/20 border border-rose-100/60 hover:border-rose-200 rounded-xl text-[10px] font-bold text-slate-600 transition-colors text-center cursor-pointer"
          >
            <Mail className="w-3.5 h-3.5 text-rose-500" />
            Kirim Email Dosen
          </button>
          
          {/* Tel/WhatsApp Implicit Intent */}
          <button
            onClick={handleHubungiDosen}
            className="flex items-center justify-center gap-1.5 py-2.5 bg-rose-50/20 border border-rose-100/60 hover:border-rose-200 rounded-xl text-[10px] font-bold text-slate-600 transition-colors text-center cursor-pointer"
          >
            <MessageSquare className="w-3.5 h-3.5 text-pink-500" />
            WhatsApp Dosen
          </button>
        </div>
      </div>

      {/* Facilities & Location block (Maps Implicit Intent) */}
      <div className="p-4 bg-white border border-rose-100/50 rounded-2xl space-y-3">
        <h4 className="text-xs font-bold text-slate-800">Ruangan & Peta Kelas</h4>
        <p className="text-[10px] text-slate-500 leading-normal">
          Ujian UTS/UAS dan perkuliahan reguler diselenggarakan luring di <strong>{course.ruangan}</strong> Kampus Pusat. Klik tombol di bawah untuk melihat koordinat pasti lokasi rute.
        </p>
        <div className="grid grid-cols-2 gap-2">
          {/* Maps Intent */}
          <button
            onClick={handleLihatDiGoogleMaps}
            className="flex items-center justify-center gap-1.5 py-2.5 bg-rose-50/20 border border-rose-100/60 hover:border-rose-200 rounded-xl text-[10px] font-bold text-slate-600 transition-colors text-center cursor-pointer"
          >
            <MapPin className="w-3.5 h-3.5 text-rose-500" />
            Buka di Google Maps
          </button>

          {/* Share Intent */}
          <button
            onClick={handleBagikanMataKuliah}
            className="flex items-center justify-center gap-1.5 py-2.5 bg-rose-50 text-rose-700 border border-rose-100 hover:bg-rose-100/80 rounded-xl text-[10px] font-bold transition-colors text-center cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5 text-pink-500" />
            Bagikan Silabus SKS
          </button>
        </div>
      </div>

      {/* Curriculum / Course Syllabus checklist list */}
      <div className="p-4 bg-white border border-rose-100/50 rounded-2xl space-y-3 text-left">
        <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5 font-sans">
          <FileText className="w-4 h-4 text-rose-500" /> Silabus Pembelajaran Kelas
        </h4>
        <div className="space-y-2">
          {course.silabus.map((item, idx) => (
            <div key={idx} className="flex gap-2.5 items-start text-[10px] text-slate-600">
              <CheckCircle2 className="w-4 h-4 text-rose-450 shrink-0 mt-0.5" />
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="p-4 bg-rose-50/10 rounded-2xl border border-rose-105">
        <p className="text-[10px] text-slate-400 leading-relaxed text-left">
          *Deskripsi Mata Kuliah:* <br />
          {course.deskripsi}
        </p>
      </div>
    </div>
  );
}
