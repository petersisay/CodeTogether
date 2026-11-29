import React, { useState } from 'react';
import { X, FolderPlus } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext.jsx';

export default function CreateRoomModal({ isOpen, onClose, onRoomCreated }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { t } = useLanguage();

  if (!isOpen) return null;

  const defaultBackend = import.meta.env.DEV ? 'http://localhost:5000' : 'https://codetogether-v1fo.onrender.com';
  const backendUrl = import.meta.env.VITE_BACKEND_URL || defaultBackend;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    setError('');
    setLoading(true);

    try {
      const token = localStorage.getItem('codetogether_token');
      const res = await fetch(`${backendUrl}/api/rooms`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ name: name.trim(), description: description.trim() }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to create room');
      }

      onRoomCreated(data);
      setName('');
      setDescription('');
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
            <FolderPlus className="w-4 h-4 text-sky-400" />
            <h3 className="text-sm font-bold text-white">{t('createRoomModal.title')}</h3>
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
              {t('createRoomModal.nameLabel')}
            </label>
            <input
              type="text"
              required
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t('createRoomModal.namePlaceholder')}
              className="w-full px-3 py-2.5 rounded-xl bg-[#0B1739] border border-blue-700/50 focus:border-blue-400 text-xs text-white placeholder-slate-500 outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              {t('createRoomModal.descLabel')}
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t('createRoomModal.descPlaceholder')}
              className="w-full px-3 py-2.5 rounded-xl bg-[#0B1739] border border-blue-700/50 focus:border-blue-400 text-xs text-white placeholder-slate-500 outline-none transition-colors resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-blue-900/30 transition-colors cursor-pointer"
            >
              {t('createRoomModal.cancelBtn')}
            </button>
            <button
              type="submit"
              disabled={loading || !name.trim()}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-xs font-semibold text-white transition-colors cursor-pointer shadow-sm"
            >
              {loading ? t('createRoomModal.creatingBtn') : t('createRoomModal.submitBtn')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
