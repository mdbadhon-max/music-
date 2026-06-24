/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Home, Music, Play, Folder, Settings, ShieldAlert, Wifi, Battery, 
  Smartphone, Monitor, Sparkles, Key, CheckCircle, Bell, Disc 
} from 'lucide-react';

import { Song, Video, Playlist, FolderItem, EqualizerBand, AppSettings, AppPermissions, ScreenType } from './types';
import { DEFAULT_SONGS, DEFAULT_VIDEOS } from './data/defaultMedia';
import { translations } from './utils/translations';

// Import Screen Modules
import HomeScreen from './components/Screens/HomeScreen';
import MusicScreen from './components/Screens/MusicScreen';
import VideoScreen from './components/Screens/VideoScreen';
import LibraryScreen from './components/Screens/LibraryScreen';
import SettingsScreen from './components/Screens/SettingsScreen';

// Import Utilities / overlays
import AudioPlayerView from './components/AudioPlayerView';
import VideoPlayerView from './components/VideoPlayerView';
import PermissionDialogs from './components/PermissionDialogs';

const INITIAL_BANDS: EqualizerBand[] = [
  { frequency: 60, gain: 0 },
  { frequency: 230, gain: 0 },
  { frequency: 910, gain: 0 },
  { frequency: 4000, gain: 0 },
  { frequency: 14000, gain: 0 },
];

export default function App() {
  // --- Persistent Local States ---
  const [songs, setSongs] = useState<Song[]>(() => {
    const local = localStorage.getItem('mediabox_songs');
    return local ? JSON.parse(local) : DEFAULT_SONGS;
  });

  const [videos, setVideos] = useState<Video[]>(() => {
    const local = localStorage.getItem('mediabox_videos');
    return local ? JSON.parse(local) : DEFAULT_VIDEOS;
  });

  const [recentlyPlayed, setRecentlyPlayed] = useState<string[]>(() => {
    const local = localStorage.getItem('mediabox_recently_played');
    return local ? JSON.parse(local) : [];
  });

  const [favorites, setFavorites] = useState<string[]>(() => {
    const local = localStorage.getItem('mediabox_favorites');
    return local ? JSON.parse(local) : ['sh-1', 'sh-3', 'v-1'];
  });

  const [playlists, setPlaylists] = useState<Playlist[]>(() => {
    const local = localStorage.getItem('mediabox_playlists');
    return local ? JSON.parse(local) : [
      { id: 'p-1', name: 'My Chill Vibes', songIds: ['sh-1', 'sh-3'], createdAt: Date.now() }
    ];
  });

  const [videoProgress, setVideoProgress] = useState<Record<string, number>>(() => {
    const local = localStorage.getItem('mediabox_video_progress');
    return local ? JSON.parse(local) : {};
  });

  const [settings, setSettings] = useState<AppSettings>(() => {
    const local = localStorage.getItem('mediabox_settings');
    return local ? JSON.parse(local) : {
      theme: 'dark',
      language: 'en',
      appLock: false,
      isLocked: false,
      cacheSize: '4.8 MB',
    };
  });

  const [permissions, setPermissions] = useState<AppPermissions>(() => {
    const local = localStorage.getItem('mediabox_permissions');
    return local ? JSON.parse(local) : {
      media: 'prompt',
      notification: 'prompt',
      backgroundPlayback: 'prompt',
    };
  });

  // --- UI Layout & Navigation States ---
  const [activeScreen, setActiveScreen] = useState<ScreenType>('home');
  const [viewMode, setViewMode] = useState<'mobile' | 'desktop'>('mobile');
  const [appLockedOnLaunch, setAppLockedOnLaunch] = useState(() => {
    const local = localStorage.getItem('mediabox_settings');
    if (local) {
      const parsed = JSON.parse(local);
      return parsed.appLock === true;
    }
    return false;
  });
  const [launchUnlockPIN, setLaunchUnlockPIN] = useState('');
  const [launchUnlockError, setLaunchUnlockError] = useState(false);

  // --- Audio Media Engine States ---
  const [currentSong, setCurrentSong] = useState<Song | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [playbackRate, setPlaybackRate] = useState(1.0);
  const [isShuffle, setIsShuffle] = useState(false);
  const [isRepeat, setIsRepeat] = useState<'none' | 'one' | 'all'>('none');
  const [currentQueue, setCurrentQueue] = useState<Song[]>([]);
  const [queueIndex, setQueueIndex] = useState(0);

  const [sleepTimerMinutes, setSleepTimerMinutes] = useState<number | null>(null);

  // --- Equalizer & Web Audio API States ---
  const [bands, setBands] = useState<EqualizerBand[]>(INITIAL_BANDS);

  // --- Active Video Overlay State ---
  const [activeVideo, setActiveVideo] = useState<Video | null>(null);

  // --- Refs ---
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const filtersRef = useRef<BiquadFilterNode[]>([]);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // --- Sync storage ---
  useEffect(() => {
    localStorage.setItem('mediabox_songs', JSON.stringify(songs));
  }, [songs]);

  useEffect(() => {
    localStorage.setItem('mediabox_videos', JSON.stringify(videos));
  }, [videos]);

  useEffect(() => {
    localStorage.setItem('mediabox_recently_played', JSON.stringify(recentlyPlayed));
  }, [recentlyPlayed]);

  useEffect(() => {
    localStorage.setItem('mediabox_favorites', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem('mediabox_playlists', JSON.stringify(playlists));
  }, [playlists]);

  useEffect(() => {
    localStorage.setItem('mediabox_video_progress', JSON.stringify(videoProgress));
  }, [videoProgress]);

  useEffect(() => {
    localStorage.setItem('mediabox_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('mediabox_permissions', JSON.stringify(permissions));
  }, [permissions]);

  // --- Sleep Timer Countdown Thread ---
  useEffect(() => {
    if (sleepTimerMinutes !== null && sleepTimerMinutes > 0) {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = setInterval(() => {
        setSleepTimerMinutes((prev) => {
          if (prev === null || prev <= 1) {
            // Sleep triggered! Pause Audio
            handlePause();
            clearInterval(timerIntervalRef.current!);
            return null;
          }
          return prev - 1;
        });
      }, 60000); // countdown every minute
    } else {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    }
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [sleepTimerMinutes]);

  // --- Audio initialization & Events ---
  useEffect(() => {
    const audio = new Audio();
    audioRef.current = audio;

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
    };

    const handleDurationChange = () => {
      setDuration(audio.duration || 0);
    };

    const handleAudioEnded = () => {
      handleSongEnded();
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('durationchange', handleDurationChange);
    audio.addEventListener('ended', handleAudioEnded);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('durationchange', handleDurationChange);
      audio.removeEventListener('ended', handleAudioEnded);
      audio.pause();
    };
  }, []);

  // Sync state modifications to actual HTML5 Audio node
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  // --- Web Audio API Equalizer Connection logic ---
  const initAudioEqualizer = () => {
    if (!audioRef.current || audioCtxRef.current) return;

    try {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtxClass();
      audioCtxRef.current = ctx;

      const source = ctx.createMediaElementSource(audioRef.current);

      // Create 5-band filter nodes
      const filterBands = [60, 230, 910, 4000, 14000];
      const filters = filterBands.map((freq) => {
        const filter = ctx.createBiquadFilter();
        filter.type = 'peaking';
        filter.frequency.value = freq;
        filter.Q.value = 1.0;
        filter.gain.value = 0; // Flat initial
        return filter;
      });

      filtersRef.current = filters;

      // Connect filters in chain
      let currentConnector = source;
      filters.forEach((filter) => {
        currentConnector.connect(filter);
        currentConnector = filter as any;
      });

      currentConnector.connect(ctx.destination as any);

      // Apply any loaded band gains
      bands.forEach((band, index) => {
        if (filtersRef.current[index]) {
          filtersRef.current[index].gain.value = band.gain;
        }
      });
    } catch (e) {
      console.warn('Web Audio Context Blocked or Not Supported: ', e);
    }
  };

  // --- Playback Actions ---
  const handlePlaySong = (song: Song) => {
    if (!audioRef.current) return;

    // Check media permission first
    if (permissions.media !== 'granted') {
      alert('Please grant media storage permission in settings/dialog to scan and play tracks!');
      return;
    }

    // Try to trigger AudioContext creation
    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    } else {
      initAudioEqualizer();
    }

    // Update queue to this song if not in queue
    const indexInQueue = currentQueue.findIndex((s) => s.id === song.id);
    if (indexInQueue !== -1) {
      setQueueIndex(indexInQueue);
    } else {
      setCurrentQueue([song]);
      setQueueIndex(0);
    }

    setCurrentSong(song);
    audioRef.current.src = song.url;
    audioRef.current.play()
      .then(() => {
        setIsPlaying(true);
        // Track recently played
        setRecentlyPlayed((prev) => {
          const filtered = prev.filter((id) => id !== song.id);
          return [song.id, ...filtered].slice(0, 10);
        });
        // Track playcount
        setSongs((prev) =>
          prev.map((s) => (s.id === song.id ? { ...s, playCount: s.playCount + 1, lastPlayed: Date.now() } : s))
        );
      })
      .catch((err) => {
        console.error('Audio playback error:', err);
      });
  };

  const handlePlayQueue = (songList: Song[]) => {
    if (songList.length === 0) return;
    setCurrentQueue(songList);
    setQueueIndex(0);
    handlePlaySong(songList[0]);
  };

  const handlePlayPause = () => {
    if (!audioRef.current || !currentSong) return;

    if (isPlaying) {
      handlePause();
    } else {
      if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume();
      }
      audioRef.current.play()
        .then(() => setIsPlaying(true))
        .catch((err) => console.error('Play error:', err));
    }
  };

  const handlePause = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  };

  const handleNext = () => {
    if (currentQueue.length === 0) return;

    let nextIdx = queueIndex + 1;
    if (isShuffle) {
      nextIdx = Math.floor(Math.random() * currentQueue.length);
    } else if (nextIdx >= currentQueue.length) {
      if (isRepeat === 'all') {
        nextIdx = 0;
      } else {
        return; // stop playback
      }
    }

    setQueueIndex(nextIdx);
    handlePlaySong(currentQueue[nextIdx]);
  };

  const handlePrev = () => {
    if (currentQueue.length === 0) return;

    let prevIdx = queueIndex - 1;
    if (prevIdx < 0) {
      if (isRepeat === 'all') {
        prevIdx = currentQueue.length - 1;
      } else {
        prevIdx = 0;
      }
    }

    setQueueIndex(prevIdx);
    handlePlaySong(currentQueue[prevIdx]);
  };

  const handleSongEnded = () => {
    if (isRepeat === 'one' && audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {});
    } else {
      handleNext();
    }
  };

  const handleSeek = (time: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  // --- Favorites Toggles ---
  const handleToggleFavorite = (mediaId: string) => {
    setFavorites((prev) => {
      if (prev.includes(mediaId)) {
        return prev.filter((id) => id !== mediaId);
      } else {
        return [...prev, mediaId];
      }
    });
  };

  // --- Playlist Actions ---
  const handleCreatePlaylist = (name: string) => {
    const newPlaylist: Playlist = {
      id: 'p-' + Date.now(),
      name,
      songIds: [],
      createdAt: Date.now(),
    };
    setPlaylists((prev) => [...prev, newPlaylist]);
  };

  const handleAddToPlaylist = (playlistId: string, songId: string) => {
    setPlaylists((prev) =>
      prev.map((pl) => {
        if (pl.id === playlistId) {
          if (!pl.songIds.includes(songId)) {
            return { ...pl, songIds: [...pl.songIds, songId] };
          }
        }
        return pl;
      })
    );
  };

  const handleDeletePlaylist = (playlistId: string) => {
    setPlaylists((prev) => prev.filter((pl) => pl.id !== playlistId));
  };

  // --- Equalizer Actions ---
  const handleBandChange = (idx: number, gain: number) => {
    setBands((prev) =>
      prev.map((band, i) => (i === idx ? { ...band, gain } : band))
    );

    // Apply directly to active node chain
    if (filtersRef.current[idx]) {
      filtersRef.current[idx].gain.value = gain;
    }
  };

  const handlePresetSelect = (presetName: string) => {
    const PRESETS: Record<string, number[]> = {
      Flat: [0, 0, 0, 0, 0],
      'Bass Boost': [8, 4, 0, 0, -2],
      Vocal: [-3, 0, 5, 4, 1],
      Pop: [3, 2, -1, 2, 4],
      Rock: [5, 3, -2, 1, 5],
      Classical: [4, 2, 0, 2, 3],
    };

    const gains = PRESETS[presetName] || [0, 0, 0, 0, 0];
    setBands((prev) =>
      prev.map((band, idx) => {
        const gain = gains[idx];
        if (filtersRef.current[idx]) {
          filtersRef.current[idx].gain.value = gain;
        }
        return { ...band, gain };
      })
    );
  };

  // --- Video Watching Actions ---
  const handlePlayVideo = (video: Video) => {
    // Check permission
    if (permissions.media !== 'granted') {
      alert('Please grant media storage permission first!');
      return;
    }
    // Pause any active music
    handlePause();
    // Launch Video Player
    setActiveVideo(video);
    // Update play count
    setVideos((prev) =>
      prev.map((v) => (v.id === video.id ? { ...v, playCount: v.playCount + 1, lastPlayed: Date.now() } : v))
    );
  };

  const handleSaveVideoProgress = (videoId: string, position: number) => {
    setVideoProgress((prev) => ({
      ...prev,
      [videoId]: position,
    }));
  };

  // --- Local File Scanner Integration ---
  const handleImportLocalFile = (file: File) => {
    const objectUrl = URL.createObjectURL(file);
    const isVideo = file.type.startsWith('video/');

    if (isVideo) {
      const newVideo: Video = {
        id: 'local-v-' + Date.now() + Math.floor(Math.random() * 100),
        title: file.name.replace(/\.[^/.]+$/, ""), // remove ext
        duration: 300, // mock duration as default
        url: objectUrl,
        thumbnailUrl: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=600&auto=format&fit=crop&q=80',
        isFavorite: false,
        isLocal: true,
        playCount: 1,
      };
      setVideos((prev) => [newVideo, ...prev]);
    } else {
      const newSong: Song = {
        id: 'local-s-' + Date.now() + Math.floor(Math.random() * 100),
        title: file.name.replace(/\.[^/.]+$/, ""),
        artist: 'Local File',
        album: 'My Scanned Device',
        duration: 240, // mock duration
        url: objectUrl,
        coverUrl: 'https://images.unsplash.com/photo-1487180144351-b8472da7a4c3?w=400&auto=format&fit=crop&q=80',
        isFavorite: false,
        isLocal: true,
        playCount: 1,
      };
      setSongs((prev) => [newSong, ...prev]);
    }
  };

  // --- Settings Actions ---
  const handleUpdateSettings = (updated: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...updated }));
  };

  const handleClearCache = () => {
    setSongs(DEFAULT_SONGS);
    setVideos(DEFAULT_VIDEOS);
    setRecentlyPlayed([]);
    setFavorites([]);
    setVideoProgress({});
    setPlaylists([
      { id: 'p-1', name: 'My Chill Vibes', songIds: ['sh-1', 'sh-3'], createdAt: Date.now() }
    ]);
  };

  // --- Security Passcode auth on Launch ---
  const handlePasscodeLaunchUnlockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (launchUnlockPIN === settings.lockPasscode) {
      setAppLockedOnLaunch(false);
      setLaunchUnlockError(false);
    } else {
      setLaunchUnlockError(true);
      setLaunchUnlockPIN('');
    }
  };

  // --- Render Screen Routing ---
  const renderScreen = () => {
    switch (activeScreen) {
      case 'home':
        return (
          <HomeScreen
            songs={songs}
            videos={videos}
            recentlyPlayed={recentlyPlayed}
            favorites={favorites}
            videoProgress={videoProgress}
            lang={settings.language}
            onPlaySong={handlePlaySong}
            onPlayVideo={handlePlayVideo}
          />
        );
      case 'music':
        return (
          <MusicScreen
            songs={songs}
            playlists={playlists}
            lang={settings.language}
            onPlaySong={handlePlaySong}
            onPlayQueue={handlePlayQueue}
            onCreatePlaylist={handleCreatePlaylist}
            onAddToPlaylist={handleAddToPlaylist}
            onDeletePlaylist={handleDeletePlaylist}
          />
        );
      case 'video':
        return (
          <VideoScreen
            videos={videos}
            favorites={favorites}
            lang={settings.language}
            onPlayVideo={handlePlayVideo}
          />
        );
      case 'library':
        return (
          <LibraryScreen
            songs={songs}
            videos={videos}
            lang={settings.language}
            hasLock={settings.appLock}
            onPlaySong={handlePlaySong}
            onPlayVideo={handlePlayVideo}
            onImportLocalFile={handleImportLocalFile}
          />
        );
      case 'settings':
        return (
          <SettingsScreen
            settings={settings}
            lang={settings.language}
            onUpdateSettings={handleUpdateSettings}
            onClearCache={handleClearCache}
          />
        );
    }
  };

  const t = translations[settings.language];

  // --- Top Navigation Frame Bar (Android Status Bar Emulation) ---
  const renderStatusBar = () => (
    <div className="flex justify-between items-center px-6 py-2.5 bg-neutral-950 text-neutral-300 select-none border-b border-neutral-900/50">
      <span className="text-[11px] font-bold font-mono">09:41</span>
      <div className="flex items-center space-x-2">
        <Wifi className="w-3.5 h-3.5" />
        <span className="text-[9px] font-extrabold font-mono uppercase tracking-wider">LTE</span>
        <Battery className="w-4 h-4 fill-neutral-300" />
      </div>
    </div>
  );

  return (
    <div className={`min-h-screen transition-colors duration-300 flex flex-col justify-center items-center ${
      settings.theme === 'dark' ? 'bg-neutral-950 text-neutral-100' : 'bg-neutral-100 text-neutral-900'
    }`}>
      {/* Device Mode Selector Overlay (Top bar of page) */}
      <div className="w-full max-w-7xl px-6 py-3 flex justify-between items-center border-b border-neutral-800/20 bg-neutral-950/20 backdrop-blur-sm z-30">
        <div className="flex items-center space-x-2">
          <Sparkles className="w-5 h-5 text-violet-500 animate-pulse" />
          <span className="font-sans font-bold text-sm tracking-tight text-neutral-300">
            {t.appName} Emulator
          </span>
        </div>

        <div className="flex bg-neutral-900 p-1 rounded-full border border-neutral-800 space-x-1">
          <button
            onClick={() => setViewMode('mobile')}
            className={`px-3 py-1.5 rounded-full text-[11px] font-bold transition-all flex items-center space-x-1 cursor-pointer ${
              viewMode === 'mobile' ? 'bg-violet-600 text-white shadow' : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Mobile Device</span>
          </button>
          <button
            onClick={() => setViewMode('desktop')}
            className={`px-3 py-1.5 rounded-full text-[11px] font-bold transition-all flex items-center space-x-1 cursor-pointer ${
              viewMode === 'desktop' ? 'bg-violet-600 text-white shadow' : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>Responsive Layout</span>
          </button>
        </div>
      </div>

      {/* --- RENDER STAGE --- */}
      <div className="w-full flex-1 flex justify-center items-center py-6 px-4 max-h-[85vh] md:max-h-[90vh]">
        {appLockedOnLaunch ? (
          /* Secure Launch App Lock Gate */
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-neutral-900 border border-neutral-800 p-8 rounded-3xl w-full max-w-sm text-center space-y-6 shadow-2xl"
          >
            <Key className="w-16 h-16 text-rose-500 mx-auto animate-bounce" />
            <div>
              <h3 className="text-xl font-bold text-neutral-100">{t.appName} Locked</h3>
              <p className="text-xs text-neutral-400 mt-1">Enter your App PIN to resume playing.</p>
            </div>
            <form onSubmit={handlePasscodeLaunchUnlockSubmit} className="space-y-4 max-w-xs mx-auto">
              <input
                type="password"
                placeholder="PIN"
                maxLength={4}
                required
                value={launchUnlockPIN}
                onChange={(e) => setLaunchUnlockPIN(e.target.value.replace(/\D/g, ''))}
                className="w-32 text-center text-2xl font-bold tracking-widest px-4 py-3 bg-neutral-800 border border-neutral-700 rounded-2xl text-neutral-100 outline-none focus:border-rose-500"
                autoFocus
              />
              {launchUnlockError && (
                <p className="text-xs text-rose-500 font-semibold">{t.incorrectPasscode}</p>
              )}
              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-rose-600 to-red-600 text-white rounded-2xl text-sm font-bold shadow-lg cursor-pointer"
              >
                Unlock MediaBox
              </button>
            </form>
          </motion.div>
        ) : (
          /* MAIN PLAYER APP CONTAINER */
          <div className={`${
            viewMode === 'mobile' 
              ? 'w-[375px] h-[720px] rounded-[40px] border-[10px] border-neutral-800 shadow-2xl overflow-hidden bg-neutral-950 flex flex-col relative' 
              : 'w-full max-w-4xl h-[700px] rounded-3xl border border-neutral-800 shadow-xl overflow-hidden bg-neutral-950 flex flex-col relative'
          }`}>
            {viewMode === 'mobile' && renderStatusBar()}

            {/* Inner Content Scroller */}
            <div className="flex-1 overflow-y-auto p-5 no-scrollbar pb-36">
              {renderScreen()}
            </div>

            {/* Collapsed / Floating Audio Player Panel (Bottom) */}
            <AudioPlayerView
              currentSong={currentSong}
              isPlaying={isPlaying}
              currentTime={currentTime}
              duration={duration}
              volume={volume}
              playbackRate={playbackRate}
              isShuffle={isShuffle}
              isRepeat={isRepeat}
              sleepTimer={sleepTimerMinutes}
              favorites={favorites}
              bands={bands}
              lang={settings.language}
              onPlayPause={handlePlayPause}
              onNext={handleNext}
              onPrev={handlePrev}
              onSeek={handleSeek}
              onVolumeChange={setVolume}
              onPlaybackRateChange={setPlaybackRate}
              onToggleShuffle={() => setIsShuffle(!isShuffle)}
              onToggleRepeat={() => {
                setIsRepeat((prev) => {
                  if (prev === 'none') return 'all';
                  if (prev === 'all') return 'one';
                  return 'none';
                });
              }}
              onToggleFavorite={handleToggleFavorite}
              onSetSleepTimer={setSleepTimerMinutes}
              onBandChange={handleBandChange}
              onPresetSelect={handlePresetSelect}
            />

            {/* Immersive Video Overlay Screen */}
            <AnimatePresence>
              {activeVideo && (
                <VideoPlayerView
                  video={activeVideo}
                  lang={settings.language}
                  onClose={() => {
                    setActiveVideo(null);
                    // Clear video node completely
                  }}
                  onSaveProgress={handleSaveVideoProgress}
                  savedPosition={videoProgress[activeVideo.id]}
                />
              )}
            </AnimatePresence>

            {/* Bottom Android Shell Tab Navigation */}
            <div className="absolute bottom-0 left-0 right-0 h-16 bg-neutral-900/90 backdrop-blur-md border-t border-neutral-800 flex justify-around items-center select-none z-30">
              <button
                onClick={() => setActiveScreen('home')}
                className={`flex flex-col items-center space-y-1.5 transition-colors cursor-pointer ${
                  activeScreen === 'home' ? 'text-violet-400' : 'text-neutral-500 hover:text-neutral-300'
                }`}
              >
                <Home className="w-5 h-5" />
                <span className="text-[9px] font-bold uppercase tracking-wider">{t.home}</span>
              </button>

              <button
                onClick={() => setActiveScreen('music')}
                className={`flex flex-col items-center space-y-1.5 transition-colors cursor-pointer ${
                  activeScreen === 'music' ? 'text-violet-400' : 'text-neutral-500 hover:text-neutral-300'
                }`}
              >
                <Music className="w-5 h-5" />
                <span className="text-[9px] font-bold uppercase tracking-wider">{t.music}</span>
              </button>

              <button
                onClick={() => setActiveScreen('video')}
                className={`flex flex-col items-center space-y-1.5 transition-colors cursor-pointer ${
                  activeScreen === 'video' ? 'text-violet-400' : 'text-neutral-500 hover:text-neutral-300'
                }`}
              >
                <Play className="w-5 h-5" />
                <span className="text-[9px] font-bold uppercase tracking-wider">{t.video}</span>
              </button>

              <button
                onClick={() => setActiveScreen('library')}
                className={`flex flex-col items-center space-y-1.5 transition-colors cursor-pointer ${
                  activeScreen === 'library' ? 'text-violet-400' : 'text-neutral-500 hover:text-neutral-300'
                }`}
              >
                <Folder className="w-5 h-5" />
                <span className="text-[9px] font-bold uppercase tracking-wider">{t.library}</span>
              </button>

              <button
                onClick={() => setActiveScreen('settings')}
                className={`flex flex-col items-center space-y-1.5 transition-colors cursor-pointer ${
                  activeScreen === 'settings' ? 'text-violet-400' : 'text-neutral-500 hover:text-neutral-300'
                }`}
              >
                <Settings className="w-5 h-5" />
                <span className="text-[9px] font-bold uppercase tracking-wider">{t.settings}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Android System Dialog Permissions Simulator overlay */}
      <PermissionDialogs
        permissions={permissions}
        onGrant={(key) => {
          setPermissions((prev) => ({ ...prev, [key]: 'granted' }));
        }}
        lang={settings.language}
      />
    </div>
  );
}
