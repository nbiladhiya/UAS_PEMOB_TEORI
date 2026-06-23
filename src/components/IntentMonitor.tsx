import { IntentLog } from '../types';
import { Terminal, Copy, ArrowRight, Radio, ExternalLink, RefreshCw } from 'lucide-react';
import { useState } from 'react';

interface IntentMonitorProps {
  logs: IntentLog[];
  onClear: () => void;
}

export default function IntentMonitor({ logs, onClear }: IntentMonitorProps) {
  const [activeTab, setActiveTab] = useState<'logs' | 'docs'>('logs');

  const copyAndroidCode = (log: IntentLog) => {
    let snippet = '';
    if (log.type === 'EXPLICIT') {
      snippet = `// Explicit Intent: Navigate & Pass Data\nIntent intent = new Intent(this, ${log.target}.class);\n`;
      Object.entries(log.data).forEach(([key, val]) => {
        if (typeof val === 'string') {
          snippet += `intent.putExtra("${key}", "${val}");\n`;
        } else {
          snippet += `intent.putExtra("${key}", ${JSON.stringify(val)});\n`;
        }
      });
      snippet += `startActivity(intent);`;
    } else {
      const actionConst = log.action === 'DIAL' ? 'Intent.ACTION_DIAL' :
                     log.action === 'SENDTO' ? 'Intent.ACTION_SENDTO' :
                     log.action === 'SEND' ? 'Intent.ACTION_SEND' : 'Intent.ACTION_VIEW';
      const uriStr = log.data.uri || '';
      snippet = `// Implicit Intent: Resolve system app\nIntent intent = new Intent(${actionConst});\n`;
      if (uriStr) {
        snippet += `intent.setData(Uri.parse("${uriStr}"));\n`;
      }
      if (log.action === 'SEND' && log.data.text) {
        snippet += `intent.setType("text/plain");\nintent.putExtra(Intent.EXTRA_TEXT, "${log.data.text}");\n`;
      }
      snippet += `if (intent.resolveActivity(getPackageManager()) != null) {\n    startActivity(intent);\n}`;
    }
    navigator.clipboard.writeText(snippet);
    alert('Code snippet copied to clipboard!');
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="bg-slate-950 p-4 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-pink-500 animate-ping" />
          <Terminal className="text-pink-400 w-5 h-5" />
          <h2 className="text-sm font-semibold text-slate-100 font-mono">Intent Inspector v1.0</h2>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('logs')}
            className={`px-3 py-1 rounded text-xs font-mono transition-colors ${
              activeTab === 'logs'
                ? 'bg-pink-500/20 text-pink-400 border border-pink-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Terminal Logs ({logs.length})
          </button>
          <button
            onClick={() => setActiveTab('docs')}
            className={`px-3 py-1 rounded text-xs font-mono transition-colors ${
              activeTab === 'docs'
                ? 'bg-pink-500/20 text-pink-400 border border-pink-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Intent Docs
          </button>
        </div>
      </div>

      {activeTab === 'logs' ? (
        <div className="flex-1 flex flex-col min-h-0 bg-slate-950/80">
          {/* Logs List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 font-mono text-xs">
            {logs.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-500 text-center space-y-2 py-10">
                <Radio className="w-8 h-8 text-slate-600 animate-pulse" />
                <p>Waiting for Intent events...</p>
                <p className="text-[10px] text-slate-600">Interact with the mobile emulator to generate intents</p>
              </div>
            ) : (
              logs.map((log) => (
                <div
                  key={log.id}
                  className={`p-3 rounded-lg border leading-relaxed transition-all duration-300 ${
                    log.type === 'EXPLICIT'
                      ? 'bg-blue-950/30 border-blue-900/50 text-blue-300'
                      : 'bg-amber-950/30 border-amber-900/50 text-amber-300'
                  }`}
                >
                  {/* Log Card Header */}
                  <div className="flex items-center justify-between mb-2 pb-1 border-b border-slate-800/60">
                    <span className="text-[10px] text-slate-500">{log.timestamp}</span>
                    <div className="flex items-center gap-1.5">
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                        log.type === 'EXPLICIT'
                          ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                          : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                      }`}>
                        {log.type} INTENT
                      </span>
                    </div>
                  </div>

                  {/* Log Content */}
                  <p className="text-slate-200 font-semibold text-xs mb-1">
                    {log.description}
                  </p>

                  <div className="space-y-1 mt-2 text-[11px] bg-slate-900/90 p-2 rounded border border-slate-800/80">
                    {log.type === 'EXPLICIT' ? (
                      <>
                        <div><span className="text-slate-500">TargetActivity:</span> <span className="text-blue-400">{log.target}</span></div>
                        <div>
                          <span className="text-slate-500">BundledExtras:</span>{' '}
                          <span className="text-slate-300">{JSON.stringify(log.data, null, 2)}</span>
                        </div>
                      </>
                    ) : (
                      <>
                        <div><span className="text-slate-500">Action:</span> <span className="text-amber-400">{log.action}</span></div>
                        {log.data.uri && (
                          <div><span className="text-slate-500">DataUri:</span> <span className="text-teal-400 break-all">{log.data.uri}</span></div>
                        )}
                        {log.data.text && (
                          <div><span className="text-slate-500">ExtraText:</span> <span className="text-slate-300">"{log.data.text}"</span></div>
                        )}
                      </>
                    )}
                  </div>

                  {/* Log Card Actions */}
                  <div className="flex items-center justify-between mt-2 pt-1 border-t border-slate-800/40">
                    <span className="text-[10px] text-slate-500 flex items-center gap-1">
                      <ArrowRight className="w-3 h-3" /> Android emulated hook
                    </span>
                    <button
                      onClick={() => copyAndroidCode(log)}
                      className="flex items-center gap-1 text-[10px] text-slate-400 hover:text-emerald-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800 transition-all"
                    >
                      <Copy className="w-2.5 h-2.5" /> Copy Code
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Action Footer */}
          <div className="p-3 bg-slate-950 border-t border-slate-800 flex justify-between items-center text-slate-400 text-xs">
            <span>Terminal: Active</span>
            {logs.length > 0 && (
              <button
                onClick={onClear}
                className="flex items-center gap-1 text-[11px] text-red-400 hover:text-red-300 bg-red-950/20 px-2.5 py-1 rounded border border-red-900/40"
              >
                Clear History
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto p-4 bg-slate-950 text-slate-300 font-mono text-xs space-y-4">
          <div className="border-l-2 border-emerald-400 pl-3 py-1 bg-emerald-950/10">
            <h3 className="text-emerald-400 font-bold mb-1">Android Intent Concepts</h3>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              Intent adalah sebuah objek pesan yang digunakan untuk meminta tindakan dari komponen aplikasi lain (Activity, Service, Broadcast Receiver).
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="text-blue-400 font-bold text-xs flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500" /> 1. Explicit Intent
            </h4>
            <p className="text-[11px] leading-relaxed text-slate-400">
              Digunakan untuk menjalankan komponen aplikasi kita sendiri secara spesifik berdasarkan nama kelasnya (misal: berpindah dari <code>MainActivity</code> ke <code>CourseDetailActivity</code>).
            </p>
            <pre className="bg-slate-900 p-2 rounded text-[10px] text-blue-300 border border-blue-900/20">
{`Intent intent = new Intent(context, DetailActivity.class);
intent.putExtra("NAMA", "Ahmad Dani");
startActivity(intent);`}
            </pre>
          </div>

          <div className="space-y-2">
            <h4 className="text-amber-400 font-bold text-xs flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" /> 2. Implicit Intent
            </h4>
            <p className="text-[11px] leading-relaxed text-slate-400">
              Mendeklarasikan aksi umum untuk ditangani oleh aplikasi eksternal di Android yang memiliki intent-filter cocok (misal: Dial Nomor, buka Google Maps, Kirim Email, Bagikan Teks).
            </p>
            <pre className="bg-slate-900 p-2 rounded text-[10px] text-amber-300 border border-amber-900/20">
{`// Contoh Kirim Email
Intent emailIntent = new Intent(Intent.ACTION_SENDTO);
emailIntent.setData(Uri.parse("mailto:dosen@univ.ac.id"));
startActivity(emailIntent);`}
            </pre>
          </div>

          <div className="space-y-2">
            <h4 className="text-purple-400 font-bold text-xs flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-purple-500" /> 3. Material Design 3 (M3)
            </h4>
            <p className="text-[11px] leading-relaxed text-slate-400">
              Sistem desain Google terbaru yang berfokus pada personalisasi dinamis, bentuk sudut melengkung yang elegan (Extra Large Rounding), Bottom Navigation, CardView, dan Floating Action Buttons (FAB).
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
