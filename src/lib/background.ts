import { MataKuliah } from '../types';
import { MMKVSim, AsyncStorageSim } from './storage';
import { fetchServerCoursesWithRetry, getNetworkStatus } from './network';

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  timestamp: string;
  read: boolean;
  type: 'INFO' | 'SYNC' | 'DEADLINE';
}

const NOTIFICATIONS_KEY = 'bloomify_notifications';

const DEFAULT_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-1',
    title: 'Selamat Datang di Portal EduGuide 🌸',
    body: 'Sinkronisasi database krs_catalog perdana berhasil di-load dari AsyncStorage.',
    timestamp: new Date(Date.now() - 3600000).toLocaleTimeString(),
    read: false,
    type: 'INFO',
  },
  {
    id: 'notif-2',
    title: 'Deadline Pengisian KRS Semester Ganjil ⏰',
    body: 'Pastikan total SKS yang Anda ambil belum melebihi limit sebelum tanggal 30 September 2026.',
    timestamp: new Date(Date.now() - 7200000).toLocaleTimeString(),
    read: false,
    type: 'DEADLINE',
  }
];

export function getNotifications(): AppNotification[] {
  const cached = MMKVSim.getString(NOTIFICATIONS_KEY);
  if (cached) {
    try {
      return JSON.parse(cached);
    } catch (_) {}
  }
  return [...DEFAULT_NOTIFICATIONS];
}

export function saveNotifications(list: AppNotification[]) {
  MMKVSim.set(NOTIFICATIONS_KEY, JSON.stringify(list));
  try {
    localStorage.setItem(`asyncStorage:${NOTIFICATIONS_KEY}`, JSON.stringify(list));
  } catch (_) {}
}

/**
 * Triggers a simulated Expo Local Push Notification
 */
export function triggerLocalPushNotification(title: string, body: string, type: 'INFO' | 'SYNC' | 'DEADLINE' = 'INFO'): AppNotification {
  const list = getNotifications();
  const newNotif: AppNotification = {
    id: `notif-${Date.now()}`,
    title,
    body,
    timestamp: new Date().toLocaleTimeString(),
    read: false,
    type,
  };
  const updated = [newNotif, ...list];
  saveNotifications(updated);
  return newNotif;
}

/**
 * Simulates Background Task Manager sync routine (expo-task-manager)
 * Merges course catalog with server resources, persisting results to AsyncStorage/MMKV
 */
export async function simulateBackgroundFetchSync(
  currentCatalog: MataKuliah[],
  onNewCourseMerged: (updatedCatalog: MataKuliah[], newCourseCount: number) => void
): Promise<{ success: boolean; newCount: number; message: string }> {
  
  if (!getNetworkStatus()) {
    return {
      success: false,
      newCount: 0,
      message: 'Background Sync Terhenti: Koneksi offline (simulasi).'
    };
  }

  try {
    const serverCourses = await fetchServerCoursesWithRetry(1, 400);
    
    // Find courses that don't exist in local catalog yet
    const localIds = new Set(currentCatalog.map(c => c.id));
    const pendingMerge: MataKuliah[] = [];

    serverCourses.forEach(sc => {
      // Is it a completely new course? We can merge based on course code
      const isDuplicate = currentCatalog.some(lc => lc.kode.toLowerCase() === sc.kode.toLowerCase() || lc.nama.toLowerCase() === sc.nama.toLowerCase());
      if (!isDuplicate) {
        pendingMerge.push(sc);
      }
    });

    if (pendingMerge.length > 0) {
      const updatedCatalog = [...currentCatalog, ...pendingMerge];
      
      // Save changes back to SQLite cache files
      MMKVSim.set('courses_catalog', JSON.stringify(updatedCatalog));
      await AsyncStorageSim.setItem('courses_catalog', JSON.stringify(updatedCatalog));
      
      onNewCourseMerged(updatedCatalog, pendingMerge.length);
      
      // Trigger local notification for academic update!
      triggerLocalPushNotification(
        'Sinkronisasi Background Berhasil! 💾',
        `Mendapatkan ${pendingMerge.length} Kelas SKS Baru dari sever akademik. Silakan buka tab KRS.`,
        'SYNC'
      );

      return {
        success: true,
        newCount: pendingMerge.length,
        message: `Background Sync berhasil! Mengintegrasikan ${pendingMerge.length} matakuliah baru ke local disk.`
      };
    }

    return {
      success: true,
      newCount: 0,
      message: 'Background Sync selesai. Semua data dengan server lokal sudah mutakhir.'
    };
  } catch (error: any) {
    return {
      success: false,
      newCount: 0,
      message: error.message || 'Background sync mengalami gangguan operasional.'
    };
  }
}

export function clearAllNotifications() {
  saveNotifications([]);
}

export function markNotificationRead(id: string) {
  const list = getNotifications();
  const updated = list.map(n => n.id === id ? { ...n, read: true } : n);
  saveNotifications(updated);
}

