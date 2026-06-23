import { AppNotification } from '../lib/background';
import { X, Bell, RefreshCw, Trash2, Shield, Calendar, CloudLightning, Flower, Terminal } from 'lucide-react';
import { motion } from 'motion/react';

interface NotificationsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: AppNotification[];
  isOnline: boolean;
  isSyncing: boolean;
  onTriggerBackgroundFetch: () => Promise<void>;
  onClearAll: () => void;
  onMarkRead: (id: string) => void;
}

export default function NotificationsDialog({
  isOpen,
  onClose,
  notifications,
  isOnline,
  isSyncing,
  onTriggerBackgroundFetch,
  onClearAll,
  onMarkRead,
}: NotificationsDialogProps) {
  if (!isOpen) return null;

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="absolute inset-0 bg-slate-900/90 flex flex-col z-[100] animate-fade-in select-none">
      
      {/* Tray Header */}
      <div className="bg-linear-to-r from-rose-600 to-pink-600 text-white px-4 py-4 pt-8 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-2">
          <Bell className="w-5 h-5 text-white animate-bounce" />
          <div>
            <h3 className="font-bold text-xs tracking-tight">Android Push Notifications</h3>
            <p className="text-[9px] text-pink-100 font-mono">expo-notifications v2.10 (Simulated)</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded-full hover:bg-white/10 text-white transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Background Thread Telemetry Widget (Task Manager) */}
      <div className="bg-slate-950 p-4 border-b border-slate-800 space-y-2.5 text-left">
        <span className="text-[9px] bg-emerald-500/10 text-emerald-400 font-bold font-mono px-2 py-0.5 rounded-full border border-emerald-900/40 uppercase tracking-widest flex items-center gap-1 w-fit">
          <Shield className="w-3 h-3 animate-pulse" /> expo-task-manager • ACTIVE
        </span>
        <p className="text-[10px] text-slate-400 font-sans leading-normal">
          Task runner secara periodik mensinkronisasi database SQLite krs_catalog setiap 30 menit. Klik tombol di bawah untuk menjalankan thread secara instan:
        </p>
        <button
          onClick={onTriggerBackgroundFetch}
          disabled={isSyncing}
          className={`w-full py-2 bg-slate-900 text-white border border-slate-700 hover:border-pink-500/50 rounded-xl text-[10px] font-bold font-mono flex items-center justify-center gap-1.5 transition-all text-center cursor-pointer ${
            isSyncing ? 'opacity-50 animate-pulse' : ''
          }`}
        >
          <RefreshCw className={`w-3.5 h-3.5 text-pink-400 ${isSyncing ? 'animate-spin' : ''}`} />
          Run Background Fetch Task NOW ⚡
        </button>
      </div>

      {/* Notifications List area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 no-scrollbar bg-slate-950/40">
        
        {/* Actions bar inside tray */}
        <div className="flex justify-between items-center text-[10px] text-slate-500">
          <span>{unreadCount} pesan belum dibaca</span>
          {notifications.length > 0 && (
            <button
              onClick={onClearAll}
              className="text-red-400 hover:text-red-300 flex items-center gap-1 font-semibold cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" /> Bersihkan Semua
            </button>
          )}
        </div>

        {notifications.length === 0 ? (
          <div className="py-12 text-center text-slate-500 space-y-2">
            <Bell className="w-8 h-8 text-slate-700 mx-auto animate-pulse" />
            <span className="text-[11px] font-bold tracking-tight text-slate-400 block">Belum ada notifikasi baru</span>
            <p className="text-[9px] text-slate-600 max-w-[200px] mx-auto font-sans">
              Setiap pembaruan kelas server di background atau deadline SKS akan didorong ke sini.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {notifications.map((notif) => (
              <div
                key={notif.id}
                onClick={() => onMarkRead(notif.id)}
                className={`p-3 rounded-2xl border text-left transition-all relative overflow-hidden ${
                  notif.read 
                    ? 'bg-slate-900/40 border-slate-800/80 text-slate-400 opacity-85'
                    : 'bg-slate-900 border-rose-950 text-slate-100 shadow-xs'
                }`}
              >
                {/* Visual Unread dot */}
                {!notif.read && (
                  <span className="absolute top-3.5 right-3.5 w-2 h-2 rounded-full bg-pink-500 animate-pulse" />
                )}

                <div className="flex gap-2.5 items-start">
                  <div className={`p-1.5 rounded-xl shrink-0 mt-0.5 ${
                    notif.type === 'SYNC' ? 'bg-emerald-950 text-emerald-400' :
                    notif.type === 'DEADLINE' ? 'bg-rose-955 text-rose-455 hover:bg-rose-900' :
                    'bg-slate-850 text-pink-400'
                  }`}>
                    {notif.type === 'SYNC' && <CloudLightning className="w-4 h-4 text-emerald-400" />}
                    {notif.type === 'DEADLINE' && <Calendar className="w-4 h-4 text-rose-500" />}
                    {notif.type === 'INFO' && <Flower className="w-4 h-4 text-rose-400" />}
                  </div>

                  <div className="space-y-1">
                    <h4 className={`text-[11px] font-bold leading-tight ${
                      notif.read ? 'text-slate-400' : 'text-pink-100'
                    }`}>
                      {notif.title}
                    </h4>
                    <p className="text-[10px] text-slate-400 leading-normal font-sans">
                      {notif.body}
                    </p>
                    <span className="text-[8px] text-slate-500 font-mono block pt-1">
                      {notif.timestamp} • {notif.read ? 'Telah Dibaca' : 'Belum dibaca'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Terminal Telemetry footer */}
      <div className="bg-slate-950 p-3.5 border-t border-slate-900 text-slate-600 font-mono text-[9px] text-center flex items-center justify-center gap-1">
        <Terminal className="w-3.5 h-3.5 text-slate-500 animate-pulse" />
        <span>Broadcasting: APP_EVENT_NOTIFICATION_FIRED</span>
      </div>

    </div>
  );
}
