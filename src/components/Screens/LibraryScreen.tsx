/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Folder, HardDrive, Smartphone, FolderLock, Plus, Upload, 
  ChevronRight, Music, Film, CheckCircle, ShieldAlert 
} from 'lucide-react';
import { Song, Video, FolderItem } from '../../types';
import { translations } from '../../utils/translations';

interface LibraryScreenProps {
  songs: Song[];
  videos: Video[];
  lang: 'en' | 'bn';
  hasLock: boolean;
  onPlaySong: (song: Song) => void;
  onPlayVideo: (video: Video) => void;
  onImportLocalFile: (file: File) => void;
}

export default function LibraryScreen({
  songs,
  videos,
  lang,
  hasLock,
  onPlaySong,
  onPlayVideo,
  onImportLocalFile,
}: LibraryScreenProps) {
  const t = translations[lang];
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [activeDirectory, setActiveDirectory] = useState<'root' | 'internal' | 'sd' | 'download' | 'hidden'>('root');
  const [isVaultLocked, setIsVaultLocked] = useState(true);
  const [vaultPasscode, setVaultPasscode] = useState('');
  const [vaultError, setVaultError] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [importedStatus, setImportedStatus] = useState<string | null>(null);

  // Simulated directories
  const emulatedFiles: Record<string, FolderItem[]> = {
    internal: [
      { id: 'f-1', name: 'Recording_1.wav', type: 'audio', path: 'Internal/Recording_1.wav', size: '2.1 MB' },
      { id: 'f-2', name: 'Birthday_Vlog.mp4', type: 'video', path: 'Internal/Birthday_Vlog.mp4', size: '15.4 MB' },
    ],
    sd: [
      { id: 'sh-1', name: 'Acoustic Serenade.mp3', type: 'audio', path: 'SD Card/Acoustic Serenade.mp3', size: '8.4 MB', mediaId: 'sh-1' },
      { id: 'v-1', name: 'Big Buck Bunny.mp4', type: 'video', path: 'SD Card/Big Buck Bunny.mp4', size: '75.2 MB', mediaId: 'v-1' },
    ],
    download: [
      { id: 'sh-2', name: 'Neon Horizon.mp3', type: 'audio', path: 'Downloads/Neon Horizon.mp3', size: '9.6 MB', mediaId: 'sh-2' },
      { id: 'sh-3', name: 'Midnight Whispers.mp3', type: 'audio', path: 'Downloads/Midnight Whispers.mp3', size: '7.4 MB', mediaId: 'sh-3' },
      { id: 'v-2', name: 'Sintel CGI Short.mp4', type: 'video', path: 'Downloads/Sintel.mp4', size: '92.1 MB', mediaId: 'v-2' },
    ],
    hidden: [
      { id: 'sh-4', name: 'Ethereal Flight (Hidden).mp3', type: 'audio', path: 'Vault/Ethereal Flight.mp3', size: '6.9 MB', mediaId: 'sh-4' },
      { id: 'v-3', name: 'Tears of Steel (SciFi).mp4', type: 'video', path: 'Vault/TearsOfSteel.mp4', size: '84.6 MB', mediaId: 'v-3' },
    ]
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      for (let i = 0; i < e.dataTransfer.files.length; i++) {
        onImportLocalFile(e.dataTransfer.files[i]);
      }
      triggerImportSuccess();
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      for (let i = 0; i < e.target.files.length; i++) {
        onImportLocalFile(e.target.files[i]);
      }
      triggerImportSuccess();
    }
  };

  const triggerImportSuccess = () => {
    setImportedStatus(lang === 'bn' ? 'ফাইল সফলভাবে স্ক্যান ও যুক্ত হয়েছে!' : 'Local media imported into scan library!');
    setTimeout(() => setImportedStatus(null), 3000);
  };

  const handleVaultUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (vaultPasscode === '1234') {
      setIsVaultLocked(false);
      setVaultError(false);
    } else {
      setVaultError(true);
      setVaultPasscode('');
    }
  };

  const handleItemClick = (item: FolderItem) => {
    if (item.mediaId) {
      if (item.type === 'audio') {
        const found = songs.find((s) => s.id === item.mediaId);
        if (found) onPlaySong(found);
      } else {
        const found = videos.find((v) => v.id === item.mediaId);
        if (found) onPlayVideo(found);
      }
    } else {
      // If it doesn't map to a loaded stream, play some default fallback or notify
      if (item.type === 'audio' && songs.length > 0) {
        onPlaySong(songs[0]);
      } else if (item.type === 'video' && videos.length > 0) {
        onPlayVideo(videos[0]);
      }
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <AnimatePresence mode="wait">
        {activeDirectory === 'root' ? (
          <motion.div
            key="root"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-6"
          >
            {/* Folder Selection Cards */}
            <div className="space-y-3">
              {/* Internal Storage */}
              <button
                onClick={() => setActiveDirectory('internal')}
                className="w-full flex items-center justify-between p-4 bg-neutral-900 hover:bg-neutral-850 rounded-2xl border border-neutral-800/80 cursor-pointer transition-all text-left"
              >
                <div className="flex items-center space-x-3">
                  <div className="p-3 bg-violet-950/40 rounded-xl border border-violet-800/20">
                    <Smartphone className="w-5 h-5 text-violet-400" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-neutral-200">{t.internalStorage}</h4>
                    <p className="text-[10px] text-neutral-500">2 files • 17.5 MB</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-neutral-500" />
              </button>

              {/* SD Card */}
              <button
                onClick={() => setActiveDirectory('sd')}
                className="w-full flex items-center justify-between p-4 bg-neutral-900 hover:bg-neutral-850 rounded-2xl border border-neutral-800/80 cursor-pointer transition-all text-left"
              >
                <div className="flex items-center space-x-3">
                  <div className="p-3 bg-indigo-950/40 rounded-xl border border-indigo-800/20">
                    <HardDrive className="w-5 h-5 text-indigo-400" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-neutral-200">{t.sdCard}</h4>
                    <p className="text-[10px] text-neutral-500">2 files • 83.6 MB</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-neutral-500" />
              </button>

              {/* Download Folder */}
              <button
                onClick={() => setActiveDirectory('download')}
                className="w-full flex items-center justify-between p-4 bg-neutral-900 hover:bg-neutral-850 rounded-2xl border border-neutral-800/80 cursor-pointer transition-all text-left"
              >
                <div className="flex items-center space-x-3">
                  <div className="p-3 bg-emerald-950/40 rounded-xl border border-emerald-800/20">
                    <Folder className="w-5 h-5 text-emerald-400" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-neutral-200">{t.downloadFolder}</h4>
                    <p className="text-[10px] text-neutral-500">3 files • 109.1 MB</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-neutral-500" />
              </button>

              {/* Hidden Vault */}
              <button
                onClick={() => {
                  setActiveDirectory('hidden');
                  setIsVaultLocked(true);
                  setVaultPasscode('');
                  setVaultError(false);
                }}
                className="w-full flex items-center justify-between p-4 bg-neutral-900 hover:bg-neutral-850 rounded-2xl border border-neutral-800/80 cursor-pointer transition-all text-left"
              >
                <div className="flex items-center space-x-3">
                  <div className="p-3 bg-rose-950/40 rounded-xl border border-rose-800/20">
                    <FolderLock className="w-5 h-5 text-rose-400" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-neutral-200">{t.hiddenFolder}</h4>
                    <p className="text-[10px] text-neutral-500">Encrypted Safe (PIN required)</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-neutral-500" />
              </button>
            </div>

            {/* Media Scanner Drag & Drop Area */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-neutral-300 font-sans tracking-tight">
                {t.scanMedia}
              </h3>

              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed p-8 rounded-3xl flex flex-col items-center justify-center text-center space-y-4 cursor-pointer transition-all duration-200 ${
                  dragOver
                    ? 'border-violet-500 bg-violet-950/20'
                    : 'border-neutral-800 bg-neutral-900/40 hover:border-neutral-700 hover:bg-neutral-900/60'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="audio/*,video/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />

                <div className="p-4 bg-neutral-800/60 rounded-full border border-neutral-750">
                  <Upload className="w-6 h-6 text-violet-400" />
                </div>

                <div className="space-y-1">
                  <p className="text-xs font-semibold text-neutral-200 leading-relaxed max-w-xs mx-auto">
                    {t.dragDropMedia}
                  </p>
                  <p className="text-[10px] text-neutral-500">
                    Supports MP3, WAV, FLAC, MP4, MKV
                  </p>
                </div>
              </div>

              {importedStatus && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-3 bg-emerald-950/40 border border-emerald-800 text-emerald-400 rounded-xl text-center text-xs flex items-center justify-center space-x-2"
                >
                  <CheckCircle className="w-4 h-4" />
                  <span>{importedStatus}</span>
                </motion.div>
              )}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="directory"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-4 text-left"
          >
            {/* Directory Header / Back Navigation */}
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setActiveDirectory('root')}
                className="text-xs font-semibold text-violet-400 hover:text-violet-300 flex items-center cursor-pointer"
              >
                ← Back to Storage
              </button>
            </div>

            <h3 className="text-sm font-bold text-neutral-200 uppercase tracking-wider">
              {activeDirectory === 'hidden' ? t.hiddenFolder : activeDirectory.toUpperCase()}
            </h3>

            {/* If Vault, prompt password first */}
            {activeDirectory === 'hidden' && isVaultLocked ? (
              <div className="p-6 bg-neutral-900 border border-neutral-800 rounded-3xl text-center space-y-4">
                <FolderLock className="w-12 h-12 text-rose-400 mx-auto" />
                <h4 className="text-xs font-bold text-neutral-300">{t.lockedMsg}</h4>
                <form onSubmit={handleVaultUnlock} className="space-y-3 max-w-xs mx-auto">
                  <input
                    type="password"
                    placeholder="Enter Passcode (1234)"
                    maxLength={4}
                    value={vaultPasscode}
                    onChange={(e) => setVaultPasscode(e.target.value)}
                    className="w-full text-center px-4 py-2.5 bg-neutral-800 border border-neutral-700 rounded-xl text-neutral-100 outline-none focus:border-rose-500 text-sm font-bold tracking-widest"
                  />
                  {vaultError && (
                    <p className="text-[10px] text-rose-500 font-semibold">{t.incorrectPasscode}</p>
                  )}
                  <button
                    type="submit"
                    className="w-full py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold cursor-pointer transition-colors"
                  >
                    Unlock Vault
                  </button>
                </form>
              </div>
            ) : (
              /* Display Directory File List */
              <div className="space-y-2">
                {emulatedFiles[activeDirectory]?.map((file) => (
                  <div
                    key={file.id}
                    onClick={() => handleItemClick(file)}
                    className="flex items-center justify-between p-3.5 bg-neutral-900 hover:bg-neutral-850 rounded-2xl border border-neutral-800/40 cursor-pointer transition-all group"
                  >
                    <div className="flex items-center space-x-3 overflow-hidden flex-1">
                      <div className={`p-2.5 rounded-xl border ${
                        file.type === 'audio' 
                          ? 'bg-violet-950/30 border-violet-800/20 text-violet-400' 
                          : 'bg-emerald-950/30 border-emerald-800/20 text-emerald-400'
                      }`}>
                        {file.type === 'audio' ? <Music className="w-4 h-4" /> : <Film className="w-4 h-4" />}
                      </div>
                      <div className="overflow-hidden">
                        <h4 className="text-xs font-bold text-neutral-200 truncate group-hover:text-violet-400 transition-colors">
                          {file.name}
                        </h4>
                        <p className="text-[10px] text-neutral-500 font-mono">
                          {file.size} • {file.type.toUpperCase()}
                        </p>
                      </div>
                    </div>

                    <ChevronRight className="w-4 h-4 text-neutral-600 group-hover:text-neutral-400 transition-colors" />
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
