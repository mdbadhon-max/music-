/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, Pause, SkipBack, SkipForward, Shuffle, Repeat, Heart, 
  ChevronDown, Clock, Music2, Sliders, ListMusic, Volume2, Gauge 
} from 'lucide-react';
import { Song, EqualizerBand } from '../types';
import { translations } from '../utils/translations';
import EqualizerPanel from './EqualizerPanel';

interface AudioPlayerViewProps {
  currentSong: Song | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  playbackRate: number;
  isShuffle: boolean;
  isRepeat: 'none' | 'one' | 'all';
  sleepTimer: number | null; // minutes remaining
  favorites: string[];
  bands: EqualizerBand[];
  lang: 'en' | 'bn';
  onPlayPause: () => void;
  onNext: () => void;
  onPrev: () => void;
  onSeek: (time: number) => void;
  onVolumeChange: (volume: number) => void;
  onPlaybackRateChange: (rate: number) => void;
  onToggleShuffle: () => void;
  onToggleRepeat: () => void;
  onToggleFavorite: (songId: string) => void;
  onSetSleepTimer: (minutes: number | null) => void;
  onBandChange: (idx: number, gain: number) => void;
  onPresetSelect: (name: string) => void;
}

export default function AudioPlayerView({
  currentSong,
  isPlaying,
  currentTime,
  duration,
  volume,
  playbackRate,
  isShuffle,
  isRepeat,
  sleepTimer,
  favorites,
  bands,
  lang,
  onPlayPause,
  onNext,
  onPrev,
  onSeek,
  onVolumeChange,
  onPlaybackRateChange,
  onToggleShuffle,
  onToggleRepeat,
  onToggleFavorite,
  onSetSleepTimer,
  onBandChange,
  onPresetSelect,
}: AudioPlayerViewProps) {
  const t = translations[lang];
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState<'cover' | 'lyrics' | 'eq'>('cover');
  const [showTimerMenu, setShowTimerMenu] = useState(false);
  const lyricsContainerRef = useRef<HTMLDivElement>(null);

  // Parse lyrics if available
  const parsedLyrics = currentSong?.lyrics
    ? currentSong.lyrics.split('\n').map((line) => {
        const match = line.match(/\[(\d+):(\d+)\](.*)/);
        if (match) {
          const min = parseInt(match[1]);
          const sec = parseInt(match[2]);
          const time = min * 60 + sec;
          const text = match[3].trim();
          return { time, text };
        }
        return { time: -1, text: line };
      }).filter(item => item.text !== '')
    : [];

  // Active lyric highlighting
  const currentLyricIdx = parsedLyrics.findIndex((lyric, idx) => {
    const nextLyric = parsedLyrics[idx + 1];
    if (nextLyric) {
      return currentTime >= lyric.time && currentTime < nextLyric.time;
    }
    return currentTime >= lyric.time;
  });

  // Auto scroll lyrics
  useEffect(() => {
    if (activeTab === 'lyrics' && lyricsContainerRef.current && currentLyricIdx !== -1) {
      const activeEl = lyricsContainerRef.current.children[currentLyricIdx] as HTMLElement;
      if (activeEl) {
        lyricsContainerRef.current.scrollTo({
          top: activeEl.offsetTop - lyricsContainerRef.current.clientHeight / 2 + activeEl.clientHeight / 2,
          behavior: 'smooth',
        });
      }
    }
  }, [currentLyricIdx, activeTab]);

  if (!currentSong) return null;

  const isFav = favorites.includes(currentSong.id);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <>
      {/* 1. MINI PLAYER (Bottom bar, visible when collapsed) */}
      <AnimatePresence>
        {!isExpanded && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            onClick={() => setIsExpanded(true)}
            className="fixed bottom-16 left-0 right-0 z-40 mx-4 mb-2 bg-neutral-900/95 backdrop-blur-md border border-neutral-800 rounded-2xl flex items-center justify-between p-3 cursor-pointer hover:bg-neutral-850/95 transition-all shadow-xl"
            id="mini-player"
          >
            {/* Left Info */}
            <div className="flex items-center space-x-3 overflow-hidden flex-1">
              <motion.img
                animate={{ rotate: isPlaying ? 360 : 0 }}
                transition={{ repeat: Infinity, duration: 15, ease: 'linear' }}
                src={currentSong.coverUrl}
                alt={currentSong.title}
                className="w-10 h-10 rounded-full object-cover border border-neutral-700"
                referrerPolicy="no-referrer"
              />
              <div className="overflow-hidden">
                <h4 className="text-sm font-medium text-neutral-100 truncate pr-2">
                  {currentSong.title}
                </h4>
                <p className="text-xs text-neutral-400 truncate">
                  {currentSong.artist}
                </p>
              </div>
            </div>

            {/* Right Controls */}
            <div className="flex items-center space-x-4" onClick={(e) => e.stopPropagation()}>
              <button
                onClick={() => onToggleFavorite(currentSong.id)}
                className="p-1.5 text-neutral-400 hover:text-red-500 transition-colors cursor-pointer"
              >
                <Heart className={`w-5 h-5 ${isFav ? 'fill-red-500 text-red-500' : ''}`} />
              </button>

              <button
                onClick={onPlayPause}
                className="p-2 bg-violet-600 text-white rounded-full hover:bg-violet-500 active:scale-95 transition-all cursor-pointer flex items-center justify-center"
              >
                {isPlaying ? <Pause className="w-4 h-4 fill-white text-white" /> : <Play className="w-4 h-4 fill-white text-white translate-x-0.5" />}
              </button>

              <button
                onClick={onNext}
                className="p-1.5 text-neutral-400 hover:text-neutral-200 transition-colors cursor-pointer"
              >
                <SkipForward className="w-5 h-5" />
              </button>
            </div>

            {/* Simulated mini progress bar */}
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-neutral-800 rounded-b-2xl overflow-hidden">
              <div
                className="h-full bg-violet-500 transition-all duration-200"
                style={{ width: `${(currentTime / (duration || 1)) * 100}%` }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. FULLSCREEN DRAWER PLAYER */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            className="fixed inset-0 z-50 bg-neutral-950 flex flex-col justify-between"
            id="fullscreen-player"
          >
            {/* Header */}
            <div className="p-4 flex items-center justify-between border-b border-neutral-900 bg-neutral-900/30">
              <button
                onClick={() => setIsExpanded(false)}
                className="p-2 text-neutral-400 hover:text-neutral-100 rounded-full hover:bg-neutral-900 cursor-pointer"
              >
                <ChevronDown className="w-6 h-6" />
              </button>
              <div className="text-center">
                <span className="text-xs uppercase font-semibold text-violet-400 tracking-wider">
                  {currentSong.album}
                </span>
                <h3 className="text-xs text-neutral-400 truncate max-w-xs">
                  {currentSong.artist}
                </h3>
              </div>
              <button
                onClick={() => onToggleFavorite(currentSong.id)}
                className="p-2 text-neutral-400 hover:text-red-500 rounded-full hover:bg-neutral-900 cursor-pointer"
              >
                <Heart className={`w-6 h-6 ${isFav ? 'fill-red-500 text-red-500' : ''}`} />
              </button>
            </div>

            {/* Quick Multi-Tab Switcher */}
            <div className="flex justify-center bg-neutral-900/10 py-2 border-b border-neutral-900">
              <div className="flex bg-neutral-900 p-1 rounded-full space-x-1">
                <button
                  onClick={() => setActiveTab('cover')}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    activeTab === 'cover' ? 'bg-violet-600 text-white shadow-md' : 'text-neutral-400 hover:text-neutral-200'
                  }`}
                >
                  <Music2 className="w-3.5 h-3.5 inline mr-1" /> Cover
                </button>
                <button
                  onClick={() => setActiveTab('lyrics')}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    activeTab === 'lyrics' ? 'bg-violet-600 text-white shadow-md' : 'text-neutral-400 hover:text-neutral-200'
                  }`}
                >
                  <ListMusic className="w-3.5 h-3.5 inline mr-1" /> {t.lyrics}
                </button>
                <button
                  onClick={() => setActiveTab('eq')}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    activeTab === 'eq' ? 'bg-violet-600 text-white shadow-md' : 'text-neutral-400 hover:text-neutral-200'
                  }`}
                >
                  <Sliders className="w-3.5 h-3.5 inline mr-1" /> {t.equalizer}
                </button>
              </div>
            </div>

            {/* Middle Stage */}
            <div className="flex-1 flex flex-col justify-center items-center px-6 py-4 overflow-hidden">
              <AnimatePresence mode="wait">
                {activeTab === 'cover' && (
                  <motion.div
                    key="cover"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="flex flex-col items-center space-y-6"
                  >
                    <div className="relative group">
                      <div className="absolute inset-0 bg-violet-600/20 rounded-full filter blur-2xl animate-pulse" />
                      <motion.img
                        animate={{ rotate: isPlaying ? 360 : 0 }}
                        transition={{ repeat: Infinity, duration: 25, ease: 'linear' }}
                        src={currentSong.coverUrl}
                        alt={currentSong.title}
                        className="relative w-64 h-64 md:w-80 md:h-80 rounded-full object-cover border-4 border-neutral-800 shadow-2xl"
                        referrerPolicy="no-referrer"
                      />
                      {/* Vinyl center cutout emulation */}
                      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-12 h-12 bg-neutral-950 border-4 border-neutral-900 rounded-full" />
                    </div>

                    <div className="text-center space-y-2">
                      <h2 className="text-xl md:text-2xl font-bold text-neutral-100 font-sans tracking-tight">
                        {currentSong.title}
                      </h2>
                      <p className="text-sm md:text-base text-violet-400">
                        {currentSong.artist} — {currentSong.album}
                      </p>
                    </div>
                  </motion.div>
                )}

                {activeTab === 'lyrics' && (
                  <motion.div
                    key="lyrics"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="w-full max-w-md h-full flex flex-col"
                  >
                    {parsedLyrics.length > 0 ? (
                      <div
                        ref={lyricsContainerRef}
                        className="flex-1 overflow-y-auto space-y-5 px-4 py-8 no-scrollbar scroll-smooth"
                        style={{ maxHeight: '420px' }}
                      >
                        {parsedLyrics.map((lyric, idx) => (
                          <p
                            key={idx}
                            onClick={() => lyric.time >= 0 && onSeek(lyric.time)}
                            className={`text-center font-sans font-medium text-lg md:text-xl transition-all duration-300 py-1 hover:text-white cursor-pointer ${
                              idx === currentLyricIdx
                                ? 'text-violet-400 scale-105 font-bold drop-shadow-[0_0_8px_rgba(139,92,246,0.3)]'
                                : 'text-neutral-500 font-normal hover:scale-[1.02]'
                            }`}
                          >
                            {lyric.text}
                          </p>
                        ))}
                      </div>
                    ) : (
                      <div className="flex-1 flex flex-col items-center justify-center text-center space-y-3">
                        <ListMusic className="w-12 h-12 text-neutral-600" />
                        <p className="text-sm text-neutral-400">{t.noLyrics}</p>
                      </div>
                    )}
                  </motion.div>
                )}

                {activeTab === 'eq' && (
                  <motion.div
                    key="eq"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="w-full max-w-md"
                  >
                    <EqualizerPanel
                      bands={bands}
                      onBandChange={onBandChange}
                      onPresetSelect={onPresetSelect}
                      lang={lang}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Bottom Controls Panel */}
            <div className="p-6 bg-neutral-900/50 border-t border-neutral-900 space-y-6">
              {/* Progress Slider */}
              <div className="space-y-2">
                <div className="relative">
                  <input
                    type="range"
                    min="0"
                    max={duration || 1}
                    value={currentTime}
                    onChange={(e) => onSeek(Number(e.target.value))}
                    className="w-full accent-violet-500 bg-neutral-800 h-1.5 rounded-lg cursor-pointer transition-all hover:h-2"
                  />
                </div>
                <div className="flex justify-between text-xs font-mono text-neutral-400">
                  <span>{formatTime(currentTime)}</span>
                  <span>{formatTime(duration)}</span>
                </div>
              </div>

              {/* Central Audio Action Bar */}
              <div className="flex items-center justify-between">
                {/* Shuffle */}
                <button
                  onClick={onToggleShuffle}
                  className={`p-2 rounded-full hover:bg-neutral-800 transition-all cursor-pointer ${
                    isShuffle ? 'text-violet-400 bg-violet-950/40' : 'text-neutral-500 hover:text-neutral-300'
                  }`}
                  title={t.shuffle}
                >
                  <Shuffle className="w-5 h-5" />
                </button>

                {/* Skip Back */}
                <button
                  onClick={onPrev}
                  className="p-3 text-neutral-300 hover:text-white hover:bg-neutral-800 rounded-full transition-all active:scale-95 cursor-pointer"
                >
                  <SkipBack className="w-6 h-6 fill-neutral-300" />
                </button>

                {/* Play/Pause Main */}
                <button
                  onClick={onPlayPause}
                  className="p-5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white rounded-full transition-all active:scale-90 cursor-pointer shadow-lg shadow-violet-500/20"
                >
                  {isPlaying ? (
                    <Pause className="w-8 h-8 fill-white text-white" />
                  ) : (
                    <Play className="w-8 h-8 fill-white text-white translate-x-0.5" />
                  )}
                </button>

                {/* Skip Forward */}
                <button
                  onClick={onNext}
                  className="p-3 text-neutral-300 hover:text-white hover:bg-neutral-800 rounded-full transition-all active:scale-95 cursor-pointer"
                >
                  <SkipForward className="w-6 h-6 fill-neutral-300" />
                </button>

                {/* Repeat */}
                <button
                  onClick={onToggleRepeat}
                  className={`p-2 rounded-full hover:bg-neutral-800 transition-all cursor-pointer relative ${
                    isRepeat !== 'none' ? 'text-violet-400 bg-violet-950/40' : 'text-neutral-500 hover:text-neutral-300'
                  }`}
                  title={t.repeat}
                >
                  <Repeat className="w-5 h-5" />
                  {isRepeat === 'one' && (
                    <span className="absolute top-1 right-1 text-[8px] bg-violet-500 text-white rounded-full px-1 py-0.5 scale-75">
                      1
                    </span>
                  )}
                </button>
              </div>

              {/* Volume & Sleep Timer Utilities */}
              <div className="flex items-center justify-between space-x-6 text-neutral-400 pt-2">
                {/* Volume Slider */}
                <div className="flex items-center space-x-2 flex-1">
                  <Volume2 className="w-4 h-4 text-neutral-500" />
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={volume}
                    onChange={(e) => onVolumeChange(Number(e.target.value))}
                    className="w-full accent-violet-500 bg-neutral-800 h-1 rounded-lg cursor-pointer"
                  />
                </div>

                {/* Playback Rate */}
                <div className="flex items-center space-x-2">
                  <Gauge className="w-4 h-4 text-neutral-500" />
                  <select
                    value={playbackRate}
                    onChange={(e) => onPlaybackRateChange(Number(e.target.value))}
                    className="bg-neutral-800 text-xs font-mono font-bold text-neutral-300 rounded-lg p-1.5 border border-neutral-700 outline-none cursor-pointer"
                  >
                    <option value="0.5">0.5x</option>
                    <option value="1.0">1.0x</option>
                    <option value="1.25">1.25x</option>
                    <option value="1.5">1.5x</option>
                    <option value="2.0">2.0x</option>
                  </select>
                </div>

                {/* Sleep Timer button */}
                <div className="relative">
                  <button
                    onClick={() => setShowTimerMenu(!showTimerMenu)}
                    className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-full border text-xs transition-colors cursor-pointer ${
                      sleepTimer !== null
                        ? 'border-violet-500 bg-violet-950/30 text-violet-300'
                        : 'border-neutral-700 hover:border-neutral-500 text-neutral-400'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" />
                    <span>
                      {sleepTimer !== null ? `${sleepTimer}m` : t.sleepTimer}
                    </span>
                  </button>

                  {/* Sleep Timer Popup */}
                  <AnimatePresence>
                    {showTimerMenu && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute bottom-10 right-0 z-55 w-40 bg-neutral-900 border border-neutral-800 rounded-xl shadow-xl p-2"
                      >
                        <h5 className="text-[10px] text-center uppercase font-bold text-neutral-500 tracking-wider mb-1.5">
                          {t.setTimer}
                        </h5>
                        <div className="space-y-1">
                          {[null, 5, 15, 30, 45, 60].map((mins) => (
                            <button
                              key={mins ?? 'off'}
                              onClick={() => {
                                onSetSleepTimer(mins);
                                setShowTimerMenu(false);
                              }}
                              className="w-full text-left text-xs hover:bg-neutral-800 p-2 rounded-lg text-neutral-300 hover:text-white transition-colors cursor-pointer"
                            >
                              {mins === null ? t.off : `${mins} ${t.mins}`}
                            </button>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
