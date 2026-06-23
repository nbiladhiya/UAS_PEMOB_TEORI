import { useState, useEffect } from 'react';
import { Profile, MataKuliah, IntentLog } from './types';
import { INITIAL_PROFILE, COURSES } from './data';
import PhoneContainer from './components/PhoneContainer';
import SplashScreen from './components/SplashScreen';
import HomeScreen from './components/HomeScreen';
import CourseListScreen from './components/CourseListScreen';
import CourseDetailScreen from './components/CourseDetailScreen';
import ProfileScreen from './components/ProfileScreen';
import NavigationDrawer from './components/NavigationDrawer';
import IntentMonitor from './components/IntentMonitor';
import ManageCoursesScreen from './components/ManageCoursesScreen';
import SettingsScreen from './components/SettingsScreen';
import { AsyncStorageSim, MMKVSim } from './lib/storage';
import {
  getNetworkStatus,
  setNetworkStatus,
  fetchServerCoursesWithRetry,
  postNewCourseToServer
} from './lib/network';
import {
  getNotifications,
  saveNotifications,
  triggerLocalPushNotification,
  simulateBackgroundFetchSync,
  AppNotification,
  clearAllNotifications,
  markNotificationRead
} from './lib/background';
import NotificationsDialog from './components/NotificationsDialog';
import { BookOpen, GraduationCap, Smartphone, MonitorSmartphone, Settings as SettingsIcon, History, HelpCircle, Activity, Info, Sparkles, Flower } from 'lucide-react';

const SAKURA_PETALS = [
  { left: '5%', size: '10px', duration: '12s', delay: '0s' },
  { left: '15%', size: '14px', duration: '15s', delay: '3s' },
  { left: '25%', size: '8px', duration: '10s', delay: '1s' },
  { left: '35%', size: '12px', duration: '18s', delay: '5s' },
  { left: '45%', size: '15px', duration: '14s', delay: '2s' },
  { left: '55%', size: '11px', duration: '16s', delay: '7s' },
  { left: '65%', size: '10px', duration: '11s', delay: '4s' },
  { left: '75%', size: '13px', duration: '13s', delay: '8s' },
  { left: '85%', size: '10px', duration: '15s', delay: '1.5s' },
  { left: '95%', size: '12px', duration: '17s', delay: '6s' },
  { left: '20%', size: '10px', duration: '14s', delay: '9s' },
  { left: '50%', size: '13px', duration: '19s', delay: '10s' },
  { left: '80%', size: '8px', duration: '12s', delay: '11s' },
];

export default function App() {
  const [activeScreen, setActiveScreen] = useState<'splash' | 'home' | 'courses' | 'profile' | 'detail' | 'manage' | 'settings'>('splash');
  const [selectedCourse, setSelectedCourse] = useState<MataKuliah | null>(null);
  const [registeredCourses, setRegisteredCourses] = useState<MataKuliah[]>([]);
  const [courses, setCourses] = useState<MataKuliah[]>([]);
  const [profile, setProfile] = useState<Profile>(INITIAL_PROFILE);
  const [settings, setSettings] = useState({
    darkMode: false,
    notifications: true,
    language: 'ID' as 'ID' | 'EN',
    maxSksLimit: 24
  });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [intentLogs, setIntentLogs] = useState<IntentLog[]>([]);
  const [isInitializing, setIsInitializing] = useState(true);
  
  // Emulate Android back stack
  const [backStack, setBackStack] = useState<string[]>([]);

  // Simulated NetInfo & Push Notifications State
  const [isOnline, setIsOnline] = useState<boolean>(getNetworkStatus());
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [notifications, setNotifications] = useState<AppNotification[]>(getNotifications());
  const [isNotifOpen, setIsNotifOpen] = useState<boolean>(false);

  // Toast notifications
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'EXPLICIT' | 'IMPLICIT' | 'SUCCESS'>('SUCCESS');

  const triggerToast = (message: string, type: 'EXPLICIT' | 'IMPLICIT' | 'SUCCESS') => {
    setToastMessage(message);
    setToastType(type);
    setTimeout(() => {
      setToastMessage(null);
    }, 4500);
  };

  // Helper log function for Android Intents
  const logIntent = (type: 'EXPLICIT' | 'IMPLICIT', description: string, data: Record<string, any>, target?: string, action?: string) => {
    const newLog: IntentLog = {
      id: `intent-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toLocaleTimeString(),
      type,
      description,
      data,
      target,
      action
    };
    setIntentLogs((prev) => [newLog, ...prev]);
    triggerToast(`Intent Dispatched: ${type} intent!`, type);
  };

  // 1. Initial Storage Bootstrapper (Simulates SQLite & MMKV Cache warming)
  useEffect(() => {
    const initializePersistentData = async () => {
      // Seek variables in MMKV Cache (first-tier lookup)
      const cachedProfileRaw = MMKVSim.getString('profile_data');
      const cachedCoursesRaw = MMKVSim.getString('courses_catalog');
      const cachedRegisteredRaw = MMKVSim.getString('registered_courses');
      const cachedSettingsRaw = MMKVSim.getString('app_settings');

      let initialProfileVal = INITIAL_PROFILE;
      let initialCoursesVal = COURSES;
      let initialRegisteredVal: MataKuliah[] = [];
      let initialSettingsVal = { darkMode: false, notifications: true, language: 'ID' as 'ID' | 'EN', maxSksLimit: 24 };

      // Profile load
      if (cachedProfileRaw) {
        initialProfileVal = JSON.parse(cachedProfileRaw);
      } else {
        const diskProfile = await AsyncStorageSim.getItem('profile_data');
        if (diskProfile) {
          initialProfileVal = JSON.parse(diskProfile);
        }
        MMKVSim.set('profile_data', JSON.stringify(initialProfileVal));
      }

      // Catalog load
      if (cachedCoursesRaw) {
        initialCoursesVal = JSON.parse(cachedCoursesRaw);
      } else {
        const diskCourses = await AsyncStorageSim.getItem('courses_catalog');
        if (diskCourses) {
          initialCoursesVal = JSON.parse(diskCourses);
        } else {
          await AsyncStorageSim.setItem('courses_catalog', JSON.stringify(COURSES));
        }
        MMKVSim.set('courses_catalog', JSON.stringify(initialCoursesVal));
      }

      // Registered course load
      if (cachedRegisteredRaw) {
        initialRegisteredVal = JSON.parse(cachedRegisteredRaw);
      } else {
        const diskRegistered = await AsyncStorageSim.getItem('registered_courses');
        if (diskRegistered) {
          initialRegisteredVal = JSON.parse(diskRegistered);
        }
        MMKVSim.set('registered_courses', JSON.stringify(initialRegisteredVal));
      }

      // Settings load
      if (cachedSettingsRaw) {
        initialSettingsVal = JSON.parse(cachedSettingsRaw);
      } else {
        const diskSettings = await AsyncStorageSim.getItem('app_settings');
        if (diskSettings) {
          initialSettingsVal = JSON.parse(diskSettings);
        }
        MMKVSim.set('app_settings', JSON.stringify(initialSettingsVal));
      }

      // Simulate slight operating wait so the loading indicator renders beautifully
      await new Promise(resolve => setTimeout(resolve, 1500));

      setProfile(initialProfileVal);
      setCourses(initialCoursesVal);
      setRegisteredCourses(initialRegisteredVal);
      setSettings(initialSettingsVal);
      setIsInitializing(false);

      logIntent(
        'EXPLICIT',
        'Database Boot: Di-load 4 dataset kustom dari AsyncStorage & disinkronisasikan ke memory-map MMKV ⚡',
        {
          profile_keys: Object.keys(initialProfileVal),
          catalog_count: initialCoursesVal.length,
          registered_count: initialRegisteredVal.length,
          settings: initialSettingsVal
        },
        'SQLiteConnect'
      );
    };

    initializePersistentData();
  }, []);

  // Sync state and notification managers integration
  const handleToggleOnline = () => {
    const nextOnlineState = !isOnline;
    setIsOnline(nextOnlineState);
    setNetworkStatus(nextOnlineState);
    
    logIntent(
      'EXPLICIT',
      `ConnectivityReceiver: Perangkat berpindah status jaringan ke ${nextOnlineState ? 'ONLINE' : 'OFFLINE'}`,
      { online: nextOnlineState, interface: 'WifiDirect' },
      'NetInfoReceiver'
    );
  };

  const handleManualSyncFromServer = async () => {
    if (isSyncing) return;
    setIsSyncing(true);

    logIntent(
      'EXPLICIT',
      'HTTP GET Client: Menghubungi REST endpoint API pusat SKS...',
      { url: 'https://jsonplaceholder.typicode.com/posts?_limit=4', retryCount: 3 },
      'OkHttpClient'
    );

    try {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      const serverItems = await fetchServerCoursesWithRetry();

      // Merge downloaded items with current courses list
      let mergedCount = 0;
      const updated = [...courses];

      serverItems.forEach((sc) => {
        const exists = courses.some(
          (lc) => lc.kode.toLowerCase() === sc.kode.toLowerCase() || lc.nama.toLowerCase() === sc.nama.toLowerCase()
        );
        if (!exists) {
          updated.push(sc);
          mergedCount++;
        }
      });

      setCourses(updated);
      MMKVSim.set('courses_catalog', JSON.stringify(updated));
      await AsyncStorageSim.setItem('courses_catalog', JSON.stringify(updated));

      if (mergedCount > 0) {
        logIntent(
          'EXPLICIT',
          `HTTP Request Selesai: Berhasil mengunduh & menggabungkan ${mergedCount} SKS Baru dari server!`,
          { local_database_total: updated.length, new_records: mergedCount },
          'SQLiteConnect'
        );
        triggerToast(`Sinkronisasi Sukses! Memuat ${mergedCount} SKS Baru.`, 'SUCCESS');
        
        // Push notification
        triggerLocalPushNotification(
          'Sinkronisasi Sukses! 🌐',
          `Sinkronisasi manual berhasil memuat ${mergedCount} mata kuliah baru dari Cloud Akademik pusat.`,
          'SYNC'
        );
        setNotifications(getNotifications());
      } else {
        logIntent(
          'EXPLICIT',
          'HTTP Request Selesai: Semua SKS lokal telah selaras (100% synchronized) dengan server.',
          { database_status: 'UP_TO_DATE' },
          'OkHttpClient'
        );
        triggerToast('Semua data SKS Anda sudah selaras dengan server pusat.', 'SUCCESS');
      }
    } catch (err: any) {
      logIntent(
        'EXPLICIT',
        `HTTP Error: Sinkronisasi gagal (Detail: ${err.message})`,
        { network_status: isOnline ? 'CONNECTED' : 'OFFLINE', error_code: 'ERR_CONNECTION_REFUSED' },
        'OkHttpClient'
      );
      triggerToast(`Gagal menyinkronkan: ${err.message}`, 'EXPLICIT');
      throw err;
    } finally {
      setIsSyncing(false);
    }
  };

  const handleBackgroundSync = async () => {
    logIntent(
      'EXPLICIT',
      'BackgroundWorker: Task Scheduler running in periodic thread...',
      { task: 'academic-sync-fetch', trigger: 'app_onResume' },
      'WorkManager'
    );

    const result = await simulateBackgroundFetchSync(courses, (updatedCatalog, newCount) => {
      setCourses(updatedCatalog);
      setNotifications(getNotifications());
      logIntent(
        'EXPLICIT',
        `Background Merger: Sinkronisasi latar belakang berhasil menulis ${newCount} kelas baru ke SQLite!`,
        { added: newCount },
        'SQLiteConnect'
      );
    });

    if (result.success) {
      setNotifications(getNotifications());
      if (result.newCount > 0) {
        triggerToast(`Background Task: ${result.message}`, 'SUCCESS');
      }
    } else {
      logIntent(
        'EXPLICIT',
        `BackgroundWorker ERROR: ${result.message}`,
        { task_status: 'FAILED_RETRY_QUEUED' },
        'WorkManager'
      );
    }
  };

  const handleClearAllNotifications = () => {
    clearAllNotifications();
    setNotifications([]);
    logIntent(
      'EXPLICIT',
      'NotificationCenter: Membersihkan seluruh database notifikasi masuk',
      { action: 'CLEAR_ALL' },
      'NotificationCenter'
    );
  };

  const handleMarkNotificationRead = (id: string) => {
    markNotificationRead(id);
    setNotifications(getNotifications());
  };

  // Auto-Sync and thread checker when returning to active screen
  useEffect(() => {
    if ((activeScreen === 'home' || activeScreen === 'courses') && !isInitializing) {
      logIntent(
        'IMPLICIT',
        'Auto-Sync Receiver: Aplikasi mendeteksi status RESUME/FOREGROUND. Membuka thread sinkronisasi...',
        { trigger: 'onResume' },
        'MainActivity'
      );
      handleBackgroundSync();
    }
  }, [activeScreen, isInitializing]);

  // Seed default welcome notifications on startup inside notification center
  useEffect(() => {
    if (!isInitializing) {
      const existing = getNotifications();
      if (existing.length === 0) {
        triggerLocalPushNotification(
          'Selamat Datang di BLOOMIFY! 🌸',
          'Aplikasi EduGuide panduan akademik SKS bimbingan digital KRS mahasiswi DWI NABILA DHIYA ULHAQ siap digunakan.',
          'INFO'
        );
        triggerLocalPushNotification(
          'Tips Sinkronisasi SKS 🌐',
          'Anda dapat menonaktifkan Wi-Fi di tab Setelan untuk mensimulasikan kegagalan koneksi dan menguji retry-logic.',
          'INFO'
        );
        setNotifications(getNotifications());
      }
    }
  }, [isInitializing]);

  // Simulated Splash Screen automatic duration transition
  const handleSplashComplete = () => {
    setActiveScreen('home');
    logIntent(
      'EXPLICIT',
      'System: Splash Timeout -> Membuka MainActivity utama',
      { action: 'android.intent.action.MAIN', category: 'android.intent.category.LAUNCHER' },
      'MainActivity'
    );
    setBackStack(['home']);
  };

  // Explicit Screen Navigation
  const navigateTo = (screen: 'home' | 'courses' | 'profile' | 'manage' | 'settings') => {
    if (activeScreen === screen) return;

    const targetActivityName = screen === 'home' ? 'MainActivity' :
                             screen === 'courses' ? 'CourseListActivity' : 
                             screen === 'manage' ? 'CourseCRUDActivity' :
                             screen === 'profile' ? 'ProfileActivity' : 'SettingsActivity';

    logIntent(
      'EXPLICIT',
      `Manual Click: Berpindah dari ${activeScreen} ke ${screen} (${targetActivityName})`,
      { previous_screen: activeScreen, action: 'SWITCH_TAB' },
      targetActivityName
    );

    setBackStack((prev) => {
      const filtered = prev.filter((item) => item !== screen);
      return [...filtered, screen];
    });

    setActiveScreen(screen);
  };

  const navigateToDetail = (course: MataKuliah) => {
    setSelectedCourse(course);
    setActiveScreen('detail');
    setBackStack((prev) => [...prev, 'detail']);
  };

  // Back action simulation
  const handleBackPress = () => {
    if (backStack.length <= 1) {
      triggerToast('Aplikasi berada di Root Activity (Tidak ada history backstack lagi)', 'SUCCESS');
      return;
    }

    const currentStack = [...backStack];
    currentStack.pop(); // Pop current screen
    const prevScreen = currentStack[currentStack.length - 1];

    logIntent(
      'EXPLICIT',
      `Tombol Back Ditekan: Kembali ke Activity sebelumnya (${prevScreen})`,
      { popped_from: activeScreen, remaining_stack: currentStack },
      prevScreen === 'home' ? 'MainActivity' : prevScreen === 'courses' ? 'CourseListActivity' : 'ProfileActivity'
    );

    setBackStack(currentStack);
    setActiveScreen(prevScreen as any);
  };

  // Registration handler sending data back with EXPLICIT Intent & Async Storage persist
  const handleRegisterCourse = async (course: MataKuliah) => {
    const isEnrolled = registeredCourses.some((item) => item.id === course.id);
    let updated: MataKuliah[];
    let message = '';

    // Calculate total registered SKS
    const currentSksSum = registeredCourses.reduce((sum, c) => sum + (c.id === course.id ? 0 : c.sks), 0);
    
    if (!isEnrolled && currentSksSum + course.sks > settings.maxSksLimit) {
      alert(`Gagal Mendaftar! Batas SKS maksimum adalah ${settings.maxSksLimit} SKS. Batas ini dapat dikonfigurasi melalui tab "Setelan".`);
      return;
    }

    if (isEnrolled) {
      updated = registeredCourses.filter((item) => item.id !== course.id);
      message = `Berhasil membatalkan SKS: ${course.nama}`;
    } else {
      updated = [...registeredCourses, course];
      message = `Berhasil mendaftarkan SKS Baru: ${course.nama}`;
    }

    setRegisteredCourses(updated);
    
    // Save to Cache & Disk
    MMKVSim.set('registered_courses', JSON.stringify(updated));
    await AsyncStorageSim.setItem('registered_courses', JSON.stringify(updated));

    triggerToast(message, 'SUCCESS');

    setTimeout(() => {
      setActiveScreen('home');
      setBackStack(['home']);
    }, 400);
  };

  // Update Profile & Persist
  const handleUpdateProfile = async (updatedProfile: Profile) => {
    setProfile(updatedProfile);
    MMKVSim.set('profile_data', JSON.stringify(updatedProfile));
    
    logIntent(
      'EXPLICIT',
      'Storage Update: Menyimpan biodata mahasiswa baru di MMKVSim',
      updatedProfile,
      'MMKVService'
    );

    await AsyncStorageSim.setItem('profile_data', JSON.stringify(updatedProfile));
    triggerToast('Profil Mahasiswa berhasil disimpan!', 'SUCCESS');
  };

  // CRUD operation: Add new customized Course & Persist + REST POST transmission
  const handleAddCourse = async (course: MataKuliah): Promise<boolean> => {
    try {
      logIntent(
        'EXPLICIT',
        'REST Client: Mengirimkan payload SKS baru via POST HTTP...',
        { endpoint: 'https://jsonplaceholder.typicode.com/posts', payload: course },
        'OkHttpClient'
      );

      let serverStatus = 'NOT_POSTED';
      if (isOnline) {
        try {
          const apiRes = await postNewCourseToServer(course);
          if (apiRes.success) {
            logIntent(
              'EXPLICIT',
              'HTTP POST_SUCCESS: Kelas baru terunggah. Server merespon (Status: 201 Created)!',
              apiRes.data,
              'OkHttpClient'
            );
            serverStatus = 'POSTED_SUCCESS_201';
            triggerLocalPushNotification(
              'Payload Terkirim! ☁️',
              `Mata kuliah ${course.nama} berhasil didaftarkan dan diunggah ke cloud server akademik.`,
              'INFO'
            );
            setNotifications(getNotifications());
          }
        } catch (err: any) {
          logIntent(
            'EXPLICIT',
            `HTTP POST_ERROR: Pengunggahan gagal (${err.message}). Dimasukkan ke antrean lokal.`,
            { error: err.message },
            'OkHttpClient'
          );
          serverStatus = 'POSTED_FAIL_RETRY_QUEUE';
        }
      } else {
        logIntent(
          'EXPLICIT',
          'HTTP POST_OFFLINE: Perangkat Offline. SKS baru disimpan ke Outbox untuk auto-sync berikutnya.',
          { queue: 'auto_sync_outbox' },
          'WorkManager'
        );
        serverStatus = 'OFFLINE_QUEUED';
      }

      const updatedList = [...courses, course];
      setCourses(updatedList);
      
      MMKVSim.set('courses_catalog', JSON.stringify(updatedList));
      await AsyncStorageSim.setItem('courses_catalog', JSON.stringify(updatedList));

      logIntent(
        'EXPLICIT',
        `Database SKS: [INSERT] Menambahkan "${course.nama}" ke krs_catalog database (${serverStatus})`,
        course,
        'SQLiteDB'
      );
      
      triggerToast(`Berhasil menambahkan kelas ${course.nama}`, 'SUCCESS');
      return true;
    } catch (e) {
      triggerToast('Gagal menyisipkan data kelas kustom!', 'SUCCESS');
      return false;
    }
  };

  // CRUD operation: Update existing course data
  const handleUpdateCourse = async (course: MataKuliah): Promise<boolean> => {
    try {
      const updatedList = courses.map((c) => (c.id === course.id ? course : c));
      setCourses(updatedList);

      const updatedReg = registeredCourses.map((c) => (c.id === course.id ? course : c));
      setRegisteredCourses(updatedReg);

      MMKVSim.set('courses_catalog', JSON.stringify(updatedList));
      MMKVSim.set('registered_courses', JSON.stringify(updatedReg));
      
      await AsyncStorageSim.setItem('courses_catalog', JSON.stringify(updatedList));
      await AsyncStorageSim.setItem('registered_courses', JSON.stringify(updatedReg));

      logIntent(
        'EXPLICIT',
        `Database SKS: [UPDATE] Memperbarui relasi informasi kelas "${course.nama}"`,
        course,
        'SQLiteDB'
      );
      
      triggerToast('Perubahan detail kelas berhasil disimpan!', 'SUCCESS');
      return true;
    } catch {
      triggerToast('Gagal mengupdate detail kelas!', 'SUCCESS');
      return false;
    }
  };

  // CRUD operation: Delete custom course
  const handleDeleteCourse = async (id: string): Promise<boolean> => {
    try {
      const updatedList = courses.filter((c) => c.id !== id);
      setCourses(updatedList);

      const updatedReg = registeredCourses.filter((c) => c.id !== id);
      setRegisteredCourses(updatedReg);

      MMKVSim.set('courses_catalog', JSON.stringify(updatedList));
      MMKVSim.set('registered_courses', JSON.stringify(updatedReg));

      await AsyncStorageSim.setItem('courses_catalog', JSON.stringify(updatedList));
      await AsyncStorageSim.setItem('registered_courses', JSON.stringify(updatedReg));

      logIntent(
        'EXPLICIT',
        `Database SKS: [DELETE] Menghapus matakuliah ID: ${id} secara permanen`,
        { target_id: id },
        'SQLiteDB'
      );

      triggerToast('SKS dihapus secara permanen!', 'SUCCESS');
      return true;
    } catch {
      return false;
    }
  };

  const handleUpdateSettings = (newSettings: typeof settings) => {
    setSettings(newSettings);
    MMKVSim.set('app_settings', JSON.stringify(newSettings));
  };

  // Clears and restarts storage (MMKV & AsyncStorage purge)
  const handleResetApplication = async () => {
    await AsyncStorageSim.clear();
    setCourses(COURSES);
    setRegisteredCourses([]);
    setProfile(INITIAL_PROFILE);
    setSettings({ darkMode: false, notifications: true, language: 'ID', maxSksLimit: 24 });
    setBackStack(['home']);
    setActiveScreen('home');
    setIntentLogs([]);
    triggerToast('Penyimpanan & MMKV Cache berhasil di-purged!', 'SUCCESS');
  };

  return (
    <div className={`min-h-screen text-slate-100 p-4 lg:p-8 flex flex-col justify-between select-none font-sans relative overflow-hidden transition-all duration-300 ${
      settings.darkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-950 text-slate-100'
    }`}>
      
      {/* Falling Sakura Petals Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden select-none z-0">
        {SAKURA_PETALS.map((petal, idx) => (
          <div
            key={idx}
            className="sakura-petal"
            style={{
              left: petal.left,
              width: petal.size,
              height: petal.size,
              animationDuration: petal.duration,
              animationDelay: petal.delay,
            }}
          />
        ))}
      </div>

      {/* Decorative Pink & Rose Orbs */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-rose-500/8 rounded-full blur-3xl pointer-events-none z-0" />
      <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-pink-500/6 rounded-full blur-3xl pointer-events-none z-0" />

      {/* Header Board Title */}
      <div className="max-w-7xl mx-auto w-full mb-6 relative z-10">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-rose-950 pb-5">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1 px-2.5 rounded-full bg-rose-500/10 text-pink-300 font-bold font-mono text-[10px] uppercase tracking-wider border border-rose-900/40 flex items-center gap-1">
                <Flower className="w-3 h-3 text-rose-400 animate-spin" style={{ animationDuration: '6s' }} /> Academic Portal • BLOOMIFY Edition
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-rose-455 animate-pulse" />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-100 tracking-tight mt-1 flex items-center gap-1.5">
              <GraduationCap className="w-7 h-7 text-rose-500" /> Panduan Akademik Mahasiswa
            </h1>
            <p className="text-slate-400 text-xs mt-1.5 max-w-xl leading-relaxed">
              Platform bimbingan KRS digital yang dirancang untuk mensimulasikan mekanisme navigasi seluler Android dengan tema **Cherry Blossom / Nuansa Pink Bunga** serta visualisasi **AsyncStorage & MMKV Cache Engine**.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs bg-slate-950 p-2.5 rounded-2xl border border-slate-800 font-mono">
            <span className="text-slate-500">Status Node:</span>
            <span className="text-emerald-400 font-semibold flex items-center gap-1">
              <Activity className="w-3.5 h-3.5 animate-pulse" /> Android Emulator Live
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid View */}
      <div className="max-w-7xl mx-auto w-full flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start relative z-10">
        
        {/* LEFT COLUMN: Android Emulator Component Mock (5 Grid Columns) */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center relative">
          
          {/* Ambient device shadow */}
          <div className="absolute inset-0 bg-indigo-500/10 rounded-[55px] blur-2xl scale-95 pointer-events-none" />

          <PhoneContainer
            activeScreen={activeScreen}
            onNavigate={navigateTo}
            onOpenDrawer={() => setDrawerOpen(true)}
            onBack={handleBackPress}
            profile={profile}
            registeredCoursesCount={registeredCourses.length}
            notificationsCount={notifications.filter(n => !n.read).length}
            onOpenNotifications={() => setIsNotifOpen(true)}
          >
            {isInitializing ? (
              <div className="absolute inset-0 bg-slate-950 flex flex-col justify-center items-center gap-4 text-white p-6">
                <Flower className="w-12 h-12 text-pink-500 animate-spin" style={{ animationDuration: '5s' }} />
                <h3 className="text-md font-bold text-pink-200 tracking-tight">Syncing SQLite & MMKV Cache</h3>
                <div className="w-32 h-1 bg-slate-905 rounded-full overflow-hidden relative">
                  <div className="absolute inset-y-0 left-0 bg-pink-505 w-1/2 animate-shimmer" />
                </div>
                <p className="text-[10px] text-slate-400 font-mono">Penyamaan database relasional...</p>
              </div>
            ) : (
              <>
                {activeScreen === 'splash' && (
                  <SplashScreen
                    onComplete={handleSplashComplete}
                    studentName={profile.nama}
                    studentNim={profile.nim}
                  />
                )}

                {activeScreen === 'home' && (
                  <HomeScreen
                    profile={profile}
                    allCourses={courses}
                    registeredCourses={registeredCourses}
                    onNavigateToCourses={() => navigateTo('courses')}
                    onNavigateToCourseDetail={navigateToDetail}
                    onNavigateToProfile={() => navigateTo('profile')}
                    onFireImplicitIntent={(a, t, d) => logIntent('IMPLICIT', t, d, undefined, a)}
                    onFireExplicitIntent={(t, p) => logIntent('EXPLICIT', `Explicit navigation: Membuka activity ${t}`, p, t)}
                    isOnline={isOnline}
                  />
                )}

                {activeScreen === 'courses' && (
                  <CourseListScreen
                    courses={courses}
                    registeredCourses={registeredCourses}
                    onNavigateToDetail={navigateToDetail}
                    onFireExplicitIntent={(t, p) => logIntent('EXPLICIT', `Explicit action: Memilih kartu dari RecyclerView`, p, t)}
                    isOnline={isOnline}
                    isSyncing={isSyncing}
                    onManualSyncFromServer={handleManualSyncFromServer}
                    onToggleOnline={handleToggleOnline}
                  />
                )}

                {activeScreen === 'manage' && (
                  <ManageCoursesScreen
                    courses={courses}
                    onAddCourse={handleAddCourse}
                    onUpdateCourse={handleUpdateCourse}
                    onDeleteCourse={handleDeleteCourse}
                    onFireExplicitIntent={(t, p) => logIntent('EXPLICIT', `CRUD form opened: ${t}`, p, t)}
                  />
                )}

                {activeScreen === 'detail' && selectedCourse && (
                  <CourseDetailScreen
                    course={selectedCourse}
                    profile={profile}
                    isRegistered={registeredCourses.some(c => c.id === selectedCourse.id)}
                    onBack={handleBackPress}
                    onRegister={handleRegisterCourse}
                    onFireImplicitIntent={(a, t, d) => logIntent('IMPLICIT', t, d, undefined, a)}
                    onFireExplicitIntent={(t, p) => logIntent('EXPLICIT', `Explicit return: Pendaftaran KRS`, p, t)}
                  />
                )}

                {activeScreen === 'profile' && (
                  <ProfileScreen
                    profile={profile}
                    registeredCourses={registeredCourses}
                    onUpdateProfile={handleUpdateProfile}
                    onFireExplicitIntent={(t, p) => logIntent('EXPLICIT', `Explicit update: Sunting biodata mahasiswa`, p, t)}
                    onFireImplicitIntent={(a, t, d) => logIntent('IMPLICIT', t, d, undefined, a)}
                  />
                )}

                {activeScreen === 'settings' && (
                  <SettingsScreen
                    settings={settings}
                    onUpdateSettings={handleUpdateSettings}
                    onResetStorage={handleResetApplication}
                    onFireImplicitIntent={(a, t, d) => logIntent('IMPLICIT', t, d, undefined, a)}
                    isOnline={isOnline}
                    onToggleOnline={handleToggleOnline}
                  />
                )}
              </>
            )}

            <NotificationsDialog
              isOpen={isNotifOpen}
              onClose={() => setIsNotifOpen(false)}
              notifications={notifications}
              isOnline={isOnline}
              isSyncing={isSyncing}
              onTriggerBackgroundFetch={handleBackgroundSync}
              onClearAll={handleClearAllNotifications}
              onMarkRead={handleMarkNotificationRead}
            />

            <NavigationDrawer
              isOpen={drawerOpen}
              onClose={() => setDrawerOpen(false)}
              profile={profile}
              registeredCourses={registeredCourses}
              onNavigate={navigateTo}
              onFireImplicitIntent={(a, t, d) => logIntent('IMPLICIT', t, d, undefined, a)}
              onReset={handleResetApplication}
            />
          </PhoneContainer>

          {/* Android Back-stack Debug Badge */}
          <div className="mt-4 flex items-center gap-2 bg-slate-950 px-4 py-2 rounded-2xl border border-slate-900/60 font-mono text-[10px]">
            <History className="w-3.5 h-3.5 text-rose-400" />
            <span className="text-slate-400">Back Stack:</span>
            <div className="flex items-center gap-1">
              {backStack.map((screen, idx) => (
                <div key={idx} className="flex items-center gap-1">
                  {idx > 0 && <span className="text-slate-600">→</span>}
                  <span className={`px-1.5 py-0.2 rounded font-bold ${
                    activeScreen === screen ? 'bg-rose-50/20 text-pink-300 border border-rose-500/30' : 'text-slate-500'
                  }`}>
                    {screen}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Real-time Android Debug Console Dashboard Panel (7 Grid Columns) */}
        <div className="lg:col-span-7 space-y-6 flex flex-col h-full lg:h-[780px]">
          
          {/* Quick Guide Card */}
          <div className="bg-slate-950 p-5 rounded-2xl border border-rose-950/40 space-y-3.5">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <Sparkles className="w-4.5 h-4.5 text-pink-400" /> Cara Melakukan Pengujian (Simulator Guide)
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed font-sans">
              Aplikasi ini mensimulasikan arsitektur penyimpanan mobile modern (SQLite, AsyncStorage, MMKV Buffer) serta pengiriman OS intent:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-[11px] text-slate-300">
              <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl space-y-1">
                <span className="font-bold text-pink-400 block font-mono">1. Uji MMKV & Storage</span>
                <p className="text-slate-400 font-sans leading-normal">
                  Tambahkan atau ubah mata kuliah di tab <strong>Kelola SKS</strong>. Anda akan melihat kenaikan counter tulis MMKV dan AsyncStorage secara instan!
                </p>
              </div>
              <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl space-y-1">
                <span className="font-bold text-blue-400 block font-mono">2. explicit Intent</span>
                <p className="text-slate-400 font-sans leading-normal">
                  Alirkan bundle parameters dengan membuka detil mata kuliah. Intent logs di bawah akan merekam pemangkasan bundle secara transparan.
                </p>
              </div>
              <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl space-y-1">
                <span className="font-bold text-amber-400 block font-mono">3. implicit Intent</span>
                <p className="text-slate-400 font-sans leading-normal">
                  Tekan tombol bagikan kelas, bagikan lewat WhatsApp, email dosen, atau tautan Maps untuk memicu system handlers.
                </p>
              </div>
            </div>
            
            {/* Real-time Toast Alerts within Debug view */}
            {toastMessage && (
              <div className={`p-3 rounded-xl border font-semibold text-xs leading-none flex items-center gap-2 animate-bounce ${
                toastType === 'EXPLICIT' ? 'bg-blue-950/40 border-blue-800 text-blue-300' :
                toastType === 'IMPLICIT' ? 'bg-amber-950/40 border-amber-800 text-amber-300' :
                'bg-emerald-950/40 border-emerald-800 text-emerald-300'
              }`}>
                <Activity className="w-4 h-4 animate-pulse shrink-0" />
                <span>{toastMessage}</span>
              </div>
            )}
          </div>

          {/* Real-time Terminal Logger */}
          <div className="flex-1 min-h-0">
            <IntentMonitor logs={intentLogs} onClear={() => setIntentLogs([])} />
          </div>
        </div>

      </div>

      {/* Footer Meta Credits */}
      <div className="max-w-7xl mx-auto w-full mt-8 pt-4 border-t border-slate-800 text-center text-[10px] text-slate-500 font-mono flex flex-col md:flex-row justify-between items-center gap-2 relative z-10">
        <p>© 2026 Universitas Indonesia Raya. Simulasi Mobile Academic Portal.</p>
        <p className="text-slate-600">Teknologi Web: React SPA Emulation for Mobile Storage Architectures • Tailwind CSS</p>
      </div>

    </div>
  );
}
