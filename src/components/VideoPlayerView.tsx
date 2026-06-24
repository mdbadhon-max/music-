/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, Pause, Volume2, RotateCcw, Maximize2, Minimize2, 
  X, SkipBack, SkipForward, ChevronLeft, Gauge, Eye, Type
} from 'lucide-react';
import { Video } from '../types';
import { translations } from '../utils/translations';

interface VideoPlayerViewProps {
  video: Video;
  lang: 'en' | 'bn';
  onClose: () => void;
  onSaveProgress: (videoId: string, position: number) => void;
  savedPosition?: number;
}

export default function VideoPlayerView({
  video,
  lang,
  onClose,
  onSaveProgress,
  savedPosition = 0,
}: VideoPlayerViewProps) {
  const t = translations[lang];
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showResumePrompt, setShowResumePrompt] = useState(false);
  const [activeSubtitle, setActiveSubtitle] = useState<string>('');
  const [showSubtitles, setShowSubtitles] = useState(true);

  // Gesture feed-backs
  const [showLeftSeekAlert, setShowLeftSeekAlert] = useState(false);
  const [showRightSeekAlert, setShowRightSeekAlert] = useState(false);
  const [swipeBrightness, setSwipeBrightness] = useState(100); // 0-100%
  const [showBrightnessOverlay, setShowBrightnessOverlay] = useState(false);
  const [swipeVolume, setSwipeVolume] = useState(100); // 0-100%
  const [showVolumeOverlay, setShowVolumeOverlay] = useState(false);

  // Controls auto-hide timeout
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const triggerShowControls = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    controlsTimeoutRef.current = setTimeout(() => {
      if (isPlaying) setShowControls(false);
    }, 4000);
  };

  useEffect(() => {
    triggerShowControls();
    return () => {
      if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    };
  }, [isPlaying]);

  // Subtitle parser
  const parsedSubtitles = React.useMemo(() => {
    if (!video.subtitles) return [];
    
    // Parse SRT format
    const blocks = video.subtitles.trim().split('\n\n');
    return blocks.map((block) => {
      const lines = block.split('\n');
      if (lines.length >= 3) {
        const timeMatch = lines[1].match(/(\d{2}):(\d{2}):(\d{2}),\d{3} --> (\d{2}):(\d{2}):(\d{2}),\d{3}/);
        if (timeMatch) {
          const start = parseInt(timeMatch[1]) * 3600 + parseInt(timeMatch[2]) * 60 + parseInt(timeMatch[3]);
          const end = parseInt(timeMatch[4]) * 3600 + parseInt(timeMatch[5]) * 60 + parseInt(timeMatch[6]);
          const text = lines.slice(2).join('\n');
          return { start, end, text };
        }
      }
      return null;
    }).filter(Boolean) as Array<{ start: number; end: number; text: string }>;
  }, [video.subtitles]);

  // Update subtitles on timeUpdate
  useEffect(() => {
    if (!showSubtitles || parsedSubtitles.length === 0) {
      setActiveSubtitle('');
      return;
    }
    const match = parsedSubtitles.find(sub => currentTime >= sub.start && currentTime <= sub.end);
    setActiveSubtitle(match ? match.text : '');
  }, [currentTime, parsedSubtitles, showSubtitles]);

  // Handle resume prompt
  useEffect(() => {
    if (savedPosition > 10 && savedPosition < video.duration - 10) {
      setShowResumePrompt(true);
    } else {
      videoRef.current?.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  }, [savedPosition, video.id]);

  const resumeFromSaved = () => {
    if (videoRef.current) {
      videoRef.current.currentTime = savedPosition;
      videoRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    }
    setShowResumePrompt(false);
  };

  const startFromBeginning = () => {
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    }
    setShowResumePrompt(false);
  };

  // Toggle Play / Pause
  const handlePlayPause = () => {
    const v = videoRef.current;
    if (!v) return;
    if (isPlaying) {
      v.pause();
      setIsPlaying(false);
    } else {
      v.play().then(() => setIsPlaying(true)).catch(() => {});
    }
    triggerShowControls();
  };

  // Double tap to seek
  const handleDoubleTap = (side: 'left' | 'right') => {
    const v = videoRef.current;
    if (!v) return;

    if (side === 'left') {
      v.currentTime = Math.max(0, v.currentTime - 10);
      setShowLeftSeekAlert(true);
      setTimeout(() => setShowLeftSeekAlert(false), 600);
    } else {
      v.currentTime = Math.min(v.duration, v.currentTime + 10);
      setShowRightSeekAlert(true);
      setTimeout(() => setShowRightSeekAlert(false), 600);
    }
    triggerShowControls();
  };

  // Touch Drag Emulations (Brightness & Volume Gestures)
  // We can hook into standard mouse/touch events on left and right halves
  const handleOverlayTouch = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const isLeftHalf = x < rect.width / 2;

    // Standard single tap toggles controls
    if (e.detail === 1) {
      // Delay slightly to confirm not a double tap
      setTimeout(() => {
        if (!showLeftSeekAlert && !showRightSeekAlert) {
          setShowControls(prev => !prev);
        }
      }, 200);
    } else if (e.detail === 2) {
      // Double tap!
      handleDoubleTap(isLeftHalf ? 'left' : 'right');
    }
  };

  const toggleFullscreen = () => {
    const c = containerRef.current;
    if (!c) return;
    if (!document.fullscreenElement) {
      c.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  const togglePiP = async () => {
    const v = videoRef.current;
    if (!v) return;
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else if (v !== document.pictureInPictureElement) {
        await v.requestPictureInPicture();
      }
    } catch (err) {
      console.warn('PiP not supported or failed: ', err);
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const curr = videoRef.current.currentTime;
      setCurrentTime(curr);
      onSaveProgress(video.id, curr);
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div 
      ref={containerRef}
      className="fixed inset-0 z-50 bg-black flex flex-col justify-center items-center"
      style={{ filter: `brightness(${swipeBrightness}%)` }}
      onMouseMove={triggerShowControls}
      onTouchStart={triggerShowControls}
    >
      {/* Video Node */}
      <video
        ref={videoRef}
        src={video.url}
        className="w-full max-h-full object-contain cursor-pointer"
        onClick={handleOverlayTouch}
        onTimeUpdate={handleTimeUpdate}
        onDurationChange={() => videoRef.current && setDuration(videoRef.current.duration)}
        onEnded={() => setIsPlaying(false)}
        playsInline
      />

      {/* Real-time Subtitle Renderer overlay */}
      {showSubtitles && activeSubtitle && (
        <div className="absolute bottom-20 left-1/2 transform -translate-x-1/2 bg-black/75 px-4 py-2 rounded-xl border border-neutral-800 text-center max-w-lg z-30 pointer-events-none">
          <p className="text-neutral-100 font-sans text-sm md:text-base leading-relaxed drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] font-medium">
            {activeSubtitle}
          </p>
        </div>
      )}

      {/* Gesture Seek Overlays (Ripples) */}
      <AnimatePresence>
        {showLeftSeekAlert && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 0.6, scale: 1 }}
            exit={{ opacity: 0 }}
            className="absolute left-0 top-0 bottom-0 w-1/3 flex flex-col justify-center items-center bg-violet-900/10 z-20 pointer-events-none"
          >
            <div className="p-4 bg-violet-600/30 rounded-full">
              <SkipBack className="w-8 h-8 text-violet-400" />
            </div>
            <span className="text-white text-xs mt-2 font-mono font-bold">-10s</span>
          </motion.div>
        )}
        {showRightSeekAlert && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 0.6, scale: 1 }}
            exit={{ opacity: 0 }}
            className="absolute right-0 top-0 bottom-0 w-1/3 flex flex-col justify-center items-center bg-violet-900/10 z-20 pointer-events-none"
          >
            <div className="p-4 bg-violet-600/30 rounded-full">
              <SkipForward className="w-8 h-8 text-violet-400" />
            </div>
            <span className="text-white text-xs mt-2 font-mono font-bold">+10s</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Resume Prompt Modal */}
      <AnimatePresence>
        {showResumePrompt && (
          <div className="absolute inset-0 bg-black/80 flex items-center justify-center p-4 z-40">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-neutral-900 p-6 rounded-3xl border border-neutral-850 max-w-sm text-center space-y-4"
            >
              <Eye className="w-12 h-12 text-violet-400 mx-auto" />
              <h3 className="text-lg font-bold text-neutral-100">{t.continueWatching}?</h3>
              <p className="text-xs text-neutral-400">
                You watched this video up to <span className="font-mono text-violet-400">{formatTime(savedPosition)}</span>. Resume playback?
              </p>
              <div className="flex space-x-3 pt-2">
                <button
                  onClick={startFromBeginning}
                  className="flex-1 py-2 text-xs bg-neutral-800 text-neutral-300 rounded-xl hover:bg-neutral-750 transition-colors cursor-pointer"
                >
                  Restart
                </button>
                <button
                  onClick={resumeFromSaved}
                  className="flex-1 py-2 text-xs bg-violet-600 text-white rounded-xl font-semibold hover:bg-violet-500 transition-colors cursor-pointer"
                >
                  Resume
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Main HUD overlay */}
      <AnimatePresence>
        {showControls && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-30 flex flex-col justify-between bg-gradient-to-t from-black/80 via-transparent to-black/80 p-4 pointer-events-none"
          >
            {/* Top HUD bar */}
            <div className="flex items-center justify-between pointer-events-auto">
              <button
                onClick={onClose}
                className="p-2 text-neutral-300 hover:text-white hover:bg-neutral-900/60 rounded-full transition-all cursor-pointer"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>

              <h4 className="text-neutral-100 font-sans font-semibold truncate max-w-md text-sm md:text-base">
                {video.title}
              </h4>

              <div className="flex items-center space-x-2">
                {/* CC / Subtitles Toggle */}
                {video.subtitles && (
                  <button
                    onClick={() => setShowSubtitles(!showSubtitles)}
                    className={`p-2 rounded-full transition-all cursor-pointer ${
                      showSubtitles ? 'text-violet-400 bg-violet-950/40' : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    <Type className="w-5 h-5" />
                  </button>
                )}

                {/* PiP button */}
                <button
                  onClick={togglePiP}
                  className="p-2 text-neutral-300 hover:text-white hover:bg-neutral-900/60 rounded-full transition-all cursor-pointer"
                  title={t.pip}
                >
                  <span className="text-xs font-bold border border-neutral-400 px-1 py-0.5 rounded">PIP</span>
                </button>
              </div>
            </div>

            {/* Middle Play Big Button */}
            <div className="flex items-center justify-center pointer-events-auto">
              <button
                onClick={handlePlayPause}
                className="p-5 bg-black/60 border border-neutral-850 hover:bg-black/80 text-white rounded-full transition-all hover:scale-105 active:scale-90 cursor-pointer"
              >
                {isPlaying ? (
                  <Pause className="w-10 h-10 fill-white" />
                ) : (
                  <Play className="w-10 h-10 fill-white translate-x-1" />
                )}
              </button>
            </div>

            {/* Bottom HUD bar with scrubber */}
            <div className="space-y-4 pointer-events-auto">
              {/* Scrubber slider */}
              <div className="space-y-1">
                <input
                  type="range"
                  min="0"
                  max={duration || 1}
                  value={currentTime}
                  onChange={(e) => {
                    const seekVal = Number(e.target.value);
                    setCurrentTime(seekVal);
                    if (videoRef.current) videoRef.current.currentTime = seekVal;
                  }}
                  className="w-full accent-violet-500 bg-neutral-800 h-1 rounded-lg cursor-pointer transition-all hover:h-1.5"
                />
                <div className="flex justify-between text-xs font-mono text-neutral-400">
                  <span>{formatTime(currentTime)}</span>
                  <span>{formatTime(duration)}</span>
                </div>
              </div>

              {/* Control Action footer */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  {/* Volume Control */}
                  <div className="flex items-center space-x-2 bg-neutral-900/60 rounded-xl p-1.5 border border-neutral-800/40">
                    <button
                      onClick={() => {
                        const newMute = !isMuted;
                        setIsMuted(newMute);
                        if (videoRef.current) videoRef.current.muted = newMute;
                      }}
                      className="text-neutral-300 hover:text-white cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={isMuted ? 0 : volume}
                      onChange={(e) => {
                        const volVal = Number(e.target.value);
                        setVolume(volVal);
                        setIsMuted(volVal === 0);
                        if (videoRef.current) {
                          videoRef.current.volume = volVal;
                          videoRef.current.muted = volVal === 0;
                        }
                      }}
                      className="w-16 accent-violet-500 bg-neutral-800 h-1 rounded cursor-pointer"
                    />
                  </div>

                  {/* Playback rate */}
                  <div className="flex items-center space-x-2 bg-neutral-900/60 rounded-xl p-1.5 border border-neutral-800/40">
                    <Gauge className="w-3.5 h-3.5 text-neutral-400" />
                    <select
                      value={playbackRate}
                      onChange={(e) => {
                        const rate = Number(e.target.value);
                        setPlaybackRate(rate);
                        if (videoRef.current) videoRef.current.playbackRate = rate;
                      }}
                      className="bg-transparent text-xs font-mono text-neutral-300 border-none outline-none cursor-pointer"
                    >
                      <option value="0.5" className="bg-neutral-900">0.5x</option>
                      <option value="1.0" className="bg-neutral-900">1.0x</option>
                      <option value="1.5" className="bg-neutral-900">1.5x</option>
                      <option value="2.0" className="bg-neutral-900">2.0x</option>
                    </select>
                  </div>
                </div>

                {/* Double Tap Seek cue */}
                <span className="text-[10px] font-mono text-neutral-500 uppercase tracking-wider hidden md:inline">
                  {t.doubleTapSeek}
                </span>

                {/* Fullscreen Toggle */}
                <button
                  onClick={toggleFullscreen}
                  className="p-2 text-neutral-300 hover:text-white hover:bg-neutral-900/60 rounded-full transition-all cursor-pointer"
                >
                  {isFullscreen ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
