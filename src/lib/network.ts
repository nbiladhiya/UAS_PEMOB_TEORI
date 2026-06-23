import axios from 'axios';
import { MataKuliah, Dosen } from '../types';
import { MMKVSim, AsyncStorageSim } from './storage';

// Simulated connection state
let _isOnline = true;

export function getNetworkStatus(): boolean {
  // Read from MMKV config or local variable
  const cached = MMKVSim.getString('simulated_network_status');
  if (cached !== null) {
    _isOnline = cached === 'true';
  }
  return _isOnline;
}

export function setNetworkStatus(online: boolean) {
  _isOnline = online;
  MMKVSim.set('simulated_network_status', String(online));
}

// Map random public images as dosen photos matching academic vibe
const MOCK_DOSEN_PHOTOS = [
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150',
  'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=150',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150',
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=150',
];

const MOCK_DOSEN_NAMES = [
  'Dr. Eng. Hermawan Kartajaya, M.T.',
  'Prof. Sri Mulyani, Ph.D.',
  'Budi Raharjo, M.Sc.',
  'Dr. Nina Herlina, M.Kom.',
  'Prof. Rinaldi Munir, M.T.',
];

const HARIS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'];
const JAMS = ['08:00 - 10:30', '10:45 - 13:15', '14:00 - 16:30'];
const RUANGANS = ['Gedung Baru R-102', 'Lab Robotika Lt. 3', 'Aula Riset H-201', 'Ruang Teleconference B-302'];

/**
 * Fetches lists of academic courses from public JSONPlaceholder API
 * maps them to structure and saves a local cached copy.
 * Integrates Retry Logic.
 */
export async function fetchServerCoursesWithRetry(retries = 3, delayMs = 1000): Promise<MataKuliah[]> {
  // Check if simulated network is offline
  if (!getNetworkStatus()) {
    throw new Error('Jaringan Terputus: Perangkat berada dalam Mode Offline (Simulated).');
  }

  let attempt = 0;
  while (attempt < retries) {
    try {
      // Fetch 4 items from public post API
      const response = await axios.get('https://jsonplaceholder.typicode.com/posts?_limit=4', {
        timeout: 5000,
      });

      if (response.status !== 200) {
        throw new Error(`Server returned code: ${response.status}`);
      }

      const posts = response.data;
      
      // Map posts to actual academic MataKuliah list
      const remoteCourses: MataKuliah[] = posts.map((post: any, index: number) => {
        const id = `SERVER-MK-${post.id}`;
        const sks = (post.id % 2 === 0) ? 3 : 4;
        const semester = 2 + (post.id % 6);
        const codeNum = 200 + post.id * 7;
        const lecturerIndex = index % MOCK_DOSEN_NAMES.length;

        const dosen: Dosen = {
          nama: MOCK_DOSEN_NAMES[lecturerIndex],
          nip: `198505122010${post.id}033`,
          email: `lecturer.${post.id}@univ.ac.id`,
          telepon: `+6281288880${post.id}`,
          foto: MOCK_DOSEN_PHOTOS[lecturerIndex],
        };

        // Format raw Title to be Capitalized Academic Title
        const capitalizedTitle = post.title
          .split(' ')
          .slice(0, 3)
          .map((word: string) => word.charAt(0).toUpperCase() + word.slice(1))
          .join(' ');

        return {
          id,
          kode: `INF-${codeNum}`,
          nama: `${capitalizedTitle} (Cloud Sync)`,
          sks,
          semester,
          hari: HARIS[post.id % HARIS.length],
          jam: JAMS[post.id % JAMS.length],
          ruangan: RUANGANS[post.id % RUANGANS.length],
          dosen,
          deskripsi: `Materi Cloud-Sync tentang: ${post.body}. Mata kuliah ini diambil langsung dari server akademik pusat.`,
          silabus: [
            'Pendahuluan & Sejarah Singkat',
            `Konsep Dasar materi ${capitalizedTitle}`,
            'Analisis & Use-Case studi industri',
            'Evaluasi Tengah Semester',
            'Tugas Pemrograman kelompok besar',
            'Persiapan Ujian Akhir',
          ],
        };
      });

      // Cache the courses in MMKV and AsyncStorage!
      MMKVSim.set('cached_network_courses', JSON.stringify(remoteCourses));
      await AsyncStorageSim.setItem('cached_network_courses', JSON.stringify(remoteCourses));

      return remoteCourses;
    } catch (error: any) {
      attempt++;
      if (attempt >= retries) {
        throw new Error(error.message || `Gagal menghubungi server setelah ${retries} kali percobaan.`);
      }
      // Delay before retrying
      await new Promise(resolve => setTimeout(resolve, delayMs));
    }
  }
  return [];
}

/**
 * Simulates POST requests of a course payload to public JSONPlaceholder API
 */
export async function postNewCourseToServer(course: MataKuliah): Promise<{ success: boolean; data?: any }> {
  if (!getNetworkStatus()) {
    throw new Error('Gagal Mengirim data: Device sedang offline.');
  }

  try {
    const payload = {
      title: course.nama,
      body: course.deskripsi,
      userId: 1,
      extraInfo: {
        id: course.id,
        kode: course.kode,
        sks: course.sks,
        hari: course.hari,
        jam: course.jam,
        ruangan: course.ruangan,
        dosen: course.dosen.nama,
      }
    };

    const response = await axios.post('https://jsonplaceholder.typicode.com/posts', payload, {
      headers: {
        'Content-Type': 'application/json; charset=UTF-8',
      },
      timeout: 5000,
    });

    if (response.status === 201) {
      return { success: true, data: response.data };
    }
    return { success: false };
  } catch (err: any) {
    throw new Error(err.message || 'Gagal mengirimkan payload SKS baru ke server.');
  }
}
