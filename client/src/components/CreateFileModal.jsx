import React, { useState } from 'react';
import { X, FileCode } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext.jsx';

export default function CreateFileModal({ isOpen, onClose, onFileCreated, activeRoom }) {
  const [filename, setFilename] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { t } = useLanguage();

  if (!isOpen) return null;

  const defaultBackend = import.meta.env.DEV ? 'http://localhost:5000' : 'https://codetogether-v1fo.onrender.com';
  const backendUrl = import.meta.env.VITE_BACKEND_URL || defaultBackend;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!filename.trim()) return;

    setError('');
    setLoading(true);

    try {
      const token = localStorage.getItem('codetogether_token');
      const res = await fetch(`${backendUrl}/api/rooms/${activeRoom}/files`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ filename: filename.trim(), content: `// ${filename.trim()}\n` }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to create file');
      }

      onFileCreated(filename.trim(), `// ${filename.trim()}\n`);
      setFilename('');
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ zIndex: 9999 }} className="fixed inset-0 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="w-full max-w-sm rounded-2xl bg-[#0E1F4D] border border-blue-500/40 shadow-[0_0_50px_rgba(37,99,235,0.4)] overflow-hidden text-left">
        <div className="flex items-center justify-between px-5 py-4 border-b border-blue-800/40 bg-[#12255C]">
          <div className="flex items-center gap-2">
            <FileCode className="w-4 h-4 text-sky-400" />
            <h3 className="text-sm font-bold text-white">{t('createFileModal.title')}</h3>
          </div>
          <button
            onClick={onClose}
            aria-label={t('common.close')}
            className="w-6 h-6 rounded-lg text-slate-400 hover:text-white hover:bg-blue-900/40 flex items-center justify-center cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-950/60 border border-red-500/50 text-xs text-red-300">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              {t('createFileModal.label')}
            </label>
            <input
              type="text"
              required
              autoFocus
              value={filename}
              onChange={(e) => setFilename(e.target.value)}
              placeholder={t('createFileModal.placeholder')}
              className="w-full px-3 py-2.5 rounded-xl bg-[#0B1739] border border-blue-700/50 focus:border-blue-400 text-xs text-white placeholder-slate-500 outline-none transition-colors"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-blue-900/30 transition-colors cursor-pointer"
            >
              {t('createFileModal.cancelBtn')}
            </button>
            <button
              type="submit"
              disabled={loading || !filename.trim()}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-xs font-semibold text-white transition-colors cursor-pointer shadow-sm"
            >
              {loading ? t('createFileModal.creatingBtn') : t('createFileModal.submitBtn')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
