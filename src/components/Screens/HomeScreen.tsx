/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { Play, Heart, Flame, Clock, PlayCircle, Star } from 'lucide-react';
import { Song, Video } from '../../types';
import { translations } from '../../utils/translations';

interface HomeScreenProps {
  songs: Song[];
  videos: Video[];
  recentlyPlayed: string[]; // ids of songs
  favorites: string[]; // ids of songs/videos
  videoProgress: Record<string, number>;
  lang: 'en' | 'bn';
  onPlaySong: (song: Song) => void;
  onPlayVideo: (video: Video) => void;
}

export default function HomeScreen({
  songs,
  videos,
  recentlyPlayed,
  favorites,
  videoProgress,
  lang,
  onPlaySong,
  onPlayVideo,
}: HomeScreenProps) {
  const t = translations[lang];

  // Get recently played songs
  const recentSongs = recentlyPlayed
    .map((id) => songs.find((s) => s.id === id))
    .filter(Boolean) as Song[];

  // Favorite songs
  const favoriteSongs = songs.filter((s) => favorites.includes(s.id) || s.isFavorite);

  // Trending videos (sort by playCount desc)
  const trendingVideos = [...videos].sort((a, b) => b.playCount - a.playCount);

  // Videos with active progress (continue watching)
  const continueWatchingVideos = videos.filter(
    (v) => videoProgress[v.id] && videoProgress[v.id] > 10 && videoProgress[v.id] < v.duration - 10
  );

  const getGreeting = () => {
    const hr = new Date().getHours();
    if (lang === 'bn') {
      if (hr < 12) return 'শুভ সকাল!';
      if (hr < 17) return 'শুভ দুপুর!';
      return 'শুভ সন্ধ্যা!';
    } else {
      if (hr < 12) return 'Good Morning!';
      if (hr < 18) return 'Good Afternoon!';
      return 'Good Evening!';
    }
  };

  const formatDuration = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-violet-900/60 via-indigo-900/40 to-neutral-900 border border-neutral-800 p-6 shadow-xl">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <PlayCircle className="w-40 h-40 text-violet-400" />
        </div>
        <div className="relative space-y-2 max-w-md">
          <span className="text-xs font-mono font-bold text-violet-400 uppercase tracking-wider">
            {t.appName}
          </span>
          <h1 className="text-3xl font-extrabold text-neutral-100 font-sans tracking-tight">
            {getGreeting()}
          </h1>
          <p className="text-xs text-neutral-400">
            {lang === 'bn' ? 'আজকে আপনার মিডিয়াবক্স প্লেয়ারে কী বাজাতে চান?' : 'What would you like to listen to or watch today on MediaBox?'}
          </p>
        </div>
      </div>

      {/* 1. RECENTLY PLAYED */}
      {recentSongs.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center space-x-2">
            <Clock className="w-5 h-5 text-violet-400" />
            <h3 className="text-lg font-bold text-neutral-200 tracking-tight font-sans">
              {t.recentlyPlayed}
            </h3>
          </div>

          <div className="flex space-x-4 overflow-x-auto pb-2 scrollbar-none">
            {recentSongs.slice(0, 5).map((song) => (
              <motion.div
                key={song.id}
                whileHover={{ y: -4 }}
                onClick={() => onPlaySong(song)}
                className="flex-shrink-0 w-36 bg-neutral-900 hover:bg-neutral-850 p-3 rounded-2xl border border-neutral-800/60 cursor-pointer transition-all space-y-2 shadow-md"
              >
                <div className="relative group">
                  <img
                    src={song.coverUrl}
                    alt={song.title}
                    className="w-full h-30 object-cover rounded-xl border border-neutral-800"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl flex items-center justify-center">
                    <Play className="w-8 h-8 text-white fill-white" />
                  </div>
                </div>
                <div className="text-left">
                  <h4 className="text-xs font-semibold text-neutral-200 truncate">{song.title}</h4>
                  <p className="text-[10px] text-neutral-500 truncate">{song.artist}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* 2. CONTINUE WATCHING (VIDEOS) */}
      {continueWatchingVideos.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center space-x-2">
            <PlayCircle className="w-5 h-5 text-emerald-400" />
            <h3 className="text-lg font-bold text-neutral-200 tracking-tight font-sans">
              {t.continueWatching}
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {continueWatchingVideos.map((video) => {
              const progress = videoProgress[video.id] || 0;
              const percent = (progress / video.duration) * 100;
              return (
                <motion.div
                  key={video.id}
                  whileHover={{ scale: 1.01 }}
                  onClick={() => onPlayVideo(video)}
                  className="flex bg-neutral-900 hover:bg-neutral-850 border border-neutral-800/80 rounded-2xl overflow-hidden p-3 items-center space-x-4 cursor-pointer transition-all shadow-md relative group"
                >
                  <img
                    src={video.thumbnailUrl}
                    alt={video.title}
                    className="w-24 h-16 object-cover rounded-xl border border-neutral-800"
                    referrerPolicy="no-referrer"
                  />
                  <div className="flex-1 overflow-hidden space-y-1">
                    <h4 className="text-xs font-bold text-neutral-200 truncate group-hover:text-violet-400 transition-colors">
                      {video.title}
                    </h4>
                    <p className="text-[10px] text-neutral-500 font-mono">
                      {formatDuration(progress)} / {formatDuration(video.duration)}
                    </p>
                    {/* Progress Bar */}
                    <div className="w-full h-1 bg-neutral-800 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500" style={{ width: `${percent}%` }} />
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. TRENDING VIDEOS */}
      <div className="space-y-4">
        <div className="flex items-center space-x-2">
          <Flame className="w-5 h-5 text-red-400" />
          <h3 className="text-lg font-bold text-neutral-200 tracking-tight font-sans">
            {t.trendingVideos}
          </h3>
        </div>

        <div className="flex space-x-4 overflow-x-auto pb-2 scrollbar-none">
          {trendingVideos.map((video) => (
            <motion.div
              key={video.id}
              whileHover={{ y: -4 }}
              onClick={() => onPlayVideo(video)}
              className="flex-shrink-0 w-56 bg-neutral-900 hover:bg-neutral-850 p-3 rounded-2xl border border-neutral-800/60 cursor-pointer transition-all space-y-3 shadow-md"
            >
              <div className="relative group">
                <img
                  src={video.thumbnailUrl}
                  alt={video.title}
                  className="w-full h-28 object-cover rounded-xl border border-neutral-850"
                  referrerPolicy="no-referrer"
                />
                <span className="absolute bottom-1.5 right-1.5 bg-black/75 px-1.5 py-0.5 rounded text-[10px] font-mono font-bold text-neutral-300">
                  {formatDuration(video.duration)}
                </span>
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl flex items-center justify-center">
                  <Play className="w-10 h-10 text-white fill-white" />
                </div>
              </div>
              <div className="text-left space-y-1">
                <h4 className="text-xs font-bold text-neutral-200 truncate group-hover:text-violet-400 transition-all">
                  {video.title}
                </h4>
                <div className="flex justify-between items-center text-[10px] text-neutral-500 font-mono">
                  <span>{video.playCount} views</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* 4. FAVORITE SONGS */}
      <div className="space-y-4">
        <div className="flex items-center space-x-2">
          <Star className="w-5 h-5 text-amber-400" />
          <h3 className="text-lg font-bold text-neutral-200 tracking-tight font-sans">
            {t.favoriteSongs}
          </h3>
        </div>

        {favoriteSongs.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {favoriteSongs.slice(0, 6).map((song) => (
              <motion.div
                key={song.id}
                whileHover={{ x: 2 }}
                onClick={() => onPlaySong(song)}
                className="flex items-center space-x-3 bg-neutral-900 hover:bg-neutral-850 p-2.5 rounded-2xl border border-neutral-800/50 cursor-pointer transition-all shadow-sm"
              >
                <img
                  src={song.coverUrl}
                  alt={song.title}
                  className="w-11 h-11 rounded-xl object-cover border border-neutral-800"
                  referrerPolicy="no-referrer"
                />
                <div className="flex-1 overflow-hidden">
                  <h4 className="text-xs font-semibold text-neutral-200 truncate">{song.title}</h4>
                  <p className="text-[10px] text-neutral-500 truncate">{song.artist}</p>
                </div>
                <span className="text-[10px] font-mono text-neutral-500 pr-2">
                  {formatDuration(song.duration)}
                </span>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="bg-neutral-900/40 border border-neutral-850 p-8 rounded-2xl text-center">
            <p className="text-xs text-neutral-500">
              {lang === 'bn' ? 'প্রিয় গানে যোগ করা কোনো গান এখনও নেই।' : 'No songs favorited yet. Tap the heart on any song to save it here.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
