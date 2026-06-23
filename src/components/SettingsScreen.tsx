import { useState, useEffect } from 'react';
import { Settings, Shield, Bell, Eye, Database, Info, HardDrive, RefreshCw, Globe, Server, Trash2 } from 'lucide-react';
import { getStorageDiagnostics, updateStats, StorageStats } from '../lib/storage';

interface AppSettings {
  darkMode: boolean;
  notifications: boolean;
  language: 'ID' | 'EN';
  maxSksLimit: number;
}

interface SettingsScreenProps {
  settings: AppSettings;
  onUpdateSettings: (newSettings: AppSettings) => void;
  onResetStorage: () => Promise<void>;
  onFireImplicitIntent: (action: string, description: string, data: Record<string, any>) => void;
  isOnline: boolean;
  onToggleOnline: () => void;
}

export default function SettingsScreen({
  settings,
  onUpdateSettings,
  onResetStorage,
  onFireImplicitIntent,
  isOnline,
  onToggleOnline,
}: SettingsScreenProps) {
  const [stats, setStats] = useState<StorageStats & { mmkvKeys: string[]; asyncStorageKeys: string[] } | null>(null);
  const [clearing, setClearing] = useState(false);

  // Poll storage metrics
  const refreshDiagnostics = () => {
    const diag = getStorageDiagnostics();
    setStats(diag);
  };

  useEffect(() => {
    refreshDiagnostics();
    const interval = setInterval(refreshDiagnostics, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleToggleDarkMode = (checked: boolean) => {
    const next = { ...settings, darkMode: checked };
    onUpdateSettings(next);
    onFireImplicitIntent(
      'SETTINGS_TOGGLE',
      `Toggled Dark Mode: ${checked ? 'ON' : 'OFF'} (Saved to MMKV/AsyncStorage)`,
      { darkMode: checked }
    );
  };

  const handleToggleNotifications = (checked: boolean) => {
    const next = { ...settings, notifications: checked };
    onUpdateSettings(next);
    onFireImplicitIntent(
      'SETTINGS_TOGGLE',
      `Toggled Notifications: ${checked ? 'ENABLED' : 'DISABLED'} (Simulated SQLite register)`,
      { notifications: checked }
    );
  };

  const handleSelectLanguage = (lang: 'ID' | 'EN') => {
    const next = { ...settings, language: lang };
    onUpdateSettings(next);
    onFireImplicitIntent(
      'LOCALE_CHANGE',
      `Changed locale language translation to: ${lang}`,
      { locale: lang }
    );
  };

  const handleSelectSksLimit = (val: number) => {
    const next = { ...settings, maxSksLimit: val };
    onUpdateSettings(next);
    onFireImplicitIntent(
      'LIMIT_CHANGE',
      `Updated maximum allowed SKS registration limit to: ${val} SKS`,
      { limit: val }
    );
  };

  const handleTriggerReset = async () => {
    if (confirm('Apakah Anda yakin ingin mematikan database engine & mereset seluruh cache storage (AsyncStorage + MMKV)?')) {
      setClearing(true);
      await onResetStorage();
      setClearing(false);
      refreshDiagnostics();
    }
  };

  return (
    <div className="h-full flex flex-col bg-slate-900 text-white font-sans text-left pb-16 overflow-y-auto no-scrollbar">
      {/* Header Profile Title */}
      <div className="p-4 bg-slate-950 border-b border-rose-955/40 flex items-center gap-2">
        <Settings className="w-4 h-4 text-pink-300" />
        <h2 className="text-xs font-extrabold uppercase font-mono tracking-wider text-pink-300">Setelan Aplikasi & Caching MMKV</h2>
      </div>

      {/* Main Settings Body */}
      <div className="p-4 space-y-4">
        
        {/* Unit Preference 1: UI Theme Settings */}
        <div className="bg-slate-950/80 p-3.5 rounded-2xl border border-slate-900 space-y-3">
          <h3 className="text-[10px] font-mono uppercase tracking-wide text-slate-500 font-bold flex items-center gap-1.5 border-b border-slate-900 pb-2">
            <Eye className="w-3.5 h-3.5 text-pink-400" /> Visual & Fitur Tampilan
          </h3>
          
          {/* Toggles */}
          <div className="flex justify-between items-center text-xs">
            <div>
              <p className="font-bold text-slate-200">Mode Kegelapan (Dark Theme / OLED)</p>
              <p className="text-[9px] text-slate-400 leading-normal">Optimalkan kontras warna untuk penggunaan malam hari</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer select-none">
              <input
                type="checkbox"
                checked={settings.darkMode}
                onChange={(e) => handleToggleDarkMode(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-8 h-4.5 bg-slate-800 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-350 after:border after:rounded-full after:h-3.5 after:w-3.5 after:transition-all peer-checked:bg-pink-600" />
            </label>
          </div>

          <div className="flex justify-between items-center text-xs pt-1">
            <div>
              <p className="font-bold text-slate-200">Notifikasi Bimbingan KRS</p>
              <p className="text-[9px] text-slate-400 leading-normal">Kirimkan info push jika terdapat jadwal kelas baru</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer select-none">
              <input
                type="checkbox"
                checked={settings.notifications}
                onChange={(e) => handleToggleNotifications(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-8 h-4.5 bg-slate-800 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-350 after:border after:rounded-full after:h-3.5 after:w-3.5 after:transition-all peer-checked:bg-pink-600" />
            </label>
          </div>

          <div className="flex justify-between items-center text-xs pt-1 border-t border-slate-900 mt-2">
            <div>
              <p className="font-bold text-slate-200">Konektivitas Jaringan (NetInfo State)</p>
              <p className="text-[9px] text-slate-400 leading-normal">
                {isOnline ? 'Perangkat saat ini Terhubung ke GPRS/Wi-Fi' : 'Perangkat saat ini Terputus / Mode Offline'}
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isOnline}
                onChange={() => {
                  onToggleOnline();
                  onFireImplicitIntent(
                    'BROADCAST_RECEIVER',
                    `Network changed: Device is now ${!isOnline ? 'ONLINE' : 'OFFLINE'}`,
                    { connected: !isOnline }
                  );
                }}
                className="sr-only peer"
              />
              <div className="w-8 h-4.5 bg-slate-800 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-350 after:border after:rounded-full after:h-3.5 after:w-3.5 after:transition-all peer-checked:bg-emerald-600" />
            </label>
          </div>
        </div>

        {/* Unit Preference 2: Academic Constraints */}
        <div className="bg-slate-950/80 p-3.5 rounded-2xl border border-slate-900 space-y-3">
          <h3 className="text-[10px] font-mono uppercase tracking-wide text-slate-500 font-bold flex items-center gap-1.5 border-b border-slate-900 pb-2">
            <Shield className="w-3.5 h-3.5 text-blue-400" /> Preferensi Studi & Maksimal SKS
          </h3>

          <div className="space-y-1">
            <div className="flex justify-between text-xs font-bold text-slate-200">
              <span>Batas Aturan SKS Mahasiswa</span>
              <span className="text-pink-400">{settings.maxSksLimit} SKS Max</span>
            </div>
            <p className="text-[9px] text-slate-400 leading-normal pb-1">Batasi SKS mata kuliah yang boleh dipilih dalam satu paket KRS</p>
            <div className="grid grid-cols-3 gap-2">
              {[20, 22, 24].map((v) => (
                <button
                  key={v}
                  onClick={() => handleSelectSksLimit(v)}
                  className={`py-1 rounded-xl text-[10px] font-bold border transition-all cursor-pointer ${
                    settings.maxSksLimit === v
                      ? 'bg-rose-950/30 text-pink-300 border-pink-500/80 shadow-xs'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {v} SKS
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1 pt-1.5">
            <span className="text-xs font-bold text-slate-205 flex items-center gap-1">
              <Globe className="w-3.5 h-3.5 text-pink-400" /> Pilihan Bahasa Hub (Locale)
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => handleSelectLanguage('ID')}
                className={`flex-1 py-1 rounded-xl text-[10px] font-bold border cursor-pointer ${
                  settings.language === 'ID'
                    ? 'bg-pink-955/35 text-pink-300 border-pink-600/60'
                    : 'bg-slate-900 border-slate-800 text-slate-400'
                }`}
              >
                Bahasa Indonesia (ID)
              </button>
              <button
                onClick={() => handleSelectLanguage('EN')}
                className={`flex-1 py-1 rounded-xl text-[10px] font-bold border cursor-pointer ${
                  settings.language === 'EN'
                    ? 'bg-pink-955/35 text-pink-300 border-pink-600/60'
                    : 'bg-slate-900 border-slate-800 text-slate-400'
                }`}
              >
                English (EN)
              </button>
            </div>
          </div>
        </div>

        {/* Unit Preference 3: SQLite, AsyncStorage & MMKV Statistics/Diagnostics */}
        <div className="bg-slate-950/80 p-3.5 rounded-2xl border border-slate-900 space-y-3">
          <h3 className="text-[10px] font-mono uppercase tracking-wide text-slate-500 font-bold flex items-center gap-1.5 border-b border-slate-900 pb-2">
            <Database className="w-3.5 h-3.5 text-emerald-400" /> Diagnosis Storage & Cache MMKV
          </h3>

          {stats ? (
            <div className="space-y-2 text-[10px] font-mono">
              <div className="grid grid-cols-2 gap-1.5">
                <div className="bg-slate-900/60 p-2 rounded-xl border border-slate-800">
                  <span className="text-slate-500 block text-[8px] uppercase">AsyncStorage Reads</span>
                  <span className="text-slate-200 font-bold text-sm tracking-tight">{stats.asyncStorageReadCount}</span>
                </div>
                <div className="bg-slate-900/60 p-2 rounded-xl border border-slate-800">
                  <span className="text-slate-500 block text-[8px] uppercase">AsyncStorage Writes</span>
                  <span className="text-slate-200 font-bold text-sm tracking-tight">{stats.asyncStorageWriteCount}</span>
                </div>
                <div className="bg-slate-900/60 p-2 rounded-xl border border-slate-800">
                  <span className="text-slate-500 block text-[8px] uppercase">MMKV Cache Hits ⚡</span>
                  <span className="text-pink-300 font-bold text-sm tracking-tight">{stats.mmkvCacheHits}</span>
                </div>
                <div className="bg-slate-900/60 p-2 rounded-xl border border-slate-800">
                  <span className="text-slate-500 block text-[8px] uppercase">MMKV Cache Misses</span>
                  <span className="text-slate-400 font-bold text-sm tracking-tight">{stats.mmkvCacheMisses}</span>
                </div>
              </div>

              <div className="bg-slate-900/60 p-2 rounded-xl border border-slate-800 space-y-1">
                <div className="flex justify-between items-center text-[9px] text-slate-400">
                  <span>Simulated Memory Map size:</span>
                  <span className="text-emerald-400 font-bold">{stats.bytesStored} B</span>
                </div>
                <div className="flex justify-between items-center text-[9px] text-slate-400">
                  <span>MMKV Fast Keys:</span>
                  <span className="text-pink-400 font-bold">{stats.mmkvKeys.length} keys</span>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleTriggerReset}
                  disabled={clearing}
                  className="w-full bg-rose-950/40 hover:bg-rose-950/65 text-rose-400 border border-rose-900/50 hover:border-rose-800/80 py-2 rounded-xl transition-all font-bold flex items-center justify-center gap-1 cursor-pointer text-[10px]"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  {clearing ? 'Mereset Storage...' : 'Bersihkan Penyimpanan & Setel Ulang'}
                </button>
              </div>
            </div>
          ) : (
            <div className="py-2 text-center text-slate-500 text-xs">Sedang memproses diagnostic data...</div>
          )}
        </div>

        {/* Informative Help banner */}
        <div className="flex gap-2.5 p-3.5 bg-blue-955/20 border border-blue-900/30 rounded-2xl text-[10px] text-slate-450 leading-relaxed text-left">
          <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
          <p>
            <strong>MMKV ⚡</strong> bertindak sebagai layer-1 caching memory-mapped file cepat di React Native. Apabila cache hit, data dikirim dalam &lt;1ms. Perubahan secara asinkron disinkronisasi ke <strong>AsyncStorage</strong> untuk keamanan tingkat tinggi.
          </p>
        </div>

      </div>
    </div>
  );
}
