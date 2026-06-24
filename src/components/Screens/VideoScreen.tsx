/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Video as VideoType } from '../../types';
import { Play, Star, Clock, Search, PlayCircle } from 'lucide-react';
import { translations } from '../../utils/translations';

interface VideoScreenProps {
  videos: VideoType[];
  favorites: string[]; // video IDs
  lang: 'en' | 'bn';
  onPlayVideo: (video: VideoType) => void;
}

export default function VideoScreen({
  videos,
  favorites,
  lang,
  onPlayVideo,
}: VideoScreenProps) {
  const t = translations[lang];
  const [activeSubTab, setActiveSubTab] = useState<'all' | 'recent' | 'favorites'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const formatDuration = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const filteredVideos = videos.filter((v) =>
    v.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const favoriteVideos = filteredVideos.filter(
    (v) => favorites.includes(v.id) || v.isFavorite
  );

  const recentVideos = filteredVideos.filter((v) => v.lastPlayed).sort((a, b) => (b.lastPlayed || 0) - (a.lastPlayed || 0));

  const currentList = {
    all: filteredVideos,
    recent: recentVideos,
    favorites: favoriteVideos,
  }[activeSubTab];

  return (
    <div className="space-y-6 pb-12">
      {/* Search and Tabs */}
      <div className="space-y-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-neutral-500" />
          <input
            type="text"
            placeholder={t.search}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-neutral-900 border border-neutral-800 rounded-2xl text-xs text-neutral-200 outline-none focus:border-violet-600 transition-colors"
          />
        </div>

        {/* Tab switchers */}
        <div className="flex border-b border-neutral-850 justify-between items-center text-xs md:text-sm pt-2">
          <button
            onClick={() => setActiveSubTab('all')}
            className={`flex-1 text-center py-2.5 font-semibold transition-all border-b-2 cursor-pointer ${
              activeSubTab === 'all'
                ? 'border-violet-500 text-violet-400'
                : 'border-transparent text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <PlayCircle className="w-3.5 h-3.5 inline mr-1.5" />
            {t.allVideos}
          </button>
          <button
            onClick={() => setActiveSubTab('recent')}
            className={`flex-1 text-center py-2.5 font-semibold transition-all border-b-2 cursor-pointer ${
              activeSubTab === 'recent'
                ? 'border-violet-500 text-violet-400'
                : 'border-transparent text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <Clock className="w-3.5 h-3.5 inline mr-1.5" />
            {t.recentVideos}
          </button>
          <button
            onClick={() => setActiveSubTab('favorites')}
            className={`flex-1 text-center py-2.5 font-semibold transition-all border-b-2 cursor-pointer ${
              activeSubTab === 'favorites'
                ? 'border-violet-500 text-violet-400'
                : 'border-transparent text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <Star className="w-3.5 h-3.5 inline mr-1.5" />
            {t.favoriteVideos}
          </button>
        </div>
      </div>

      {/* Grid List */}
      {currentList.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {currentList.map((video) => (
            <motion.div
              key={video.id}
              whileHover={{ y: -3 }}
              onClick={() => onPlayVideo(video)}
              className="bg-neutral-900 border border-neutral-800/80 rounded-2xl overflow-hidden cursor-pointer transition-all hover:bg-neutral-850 group flex flex-col justify-between"
            >
              <div className="relative aspect-video overflow-hidden">
                <img
                  src={video.thumbnailUrl}
                  alt={video.title}
                  className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
                  referrerPolicy="no-referrer"
                />
                <span className="absolute bottom-2 right-2 bg-black/75 px-1.5 py-0.5 rounded text-[10px] font-mono font-bold text-neutral-300">
                  {formatDuration(video.duration)}
                </span>
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Play className="w-12 h-12 text-white fill-white" />
                </div>
              </div>
              <div className="p-3 text-left">
                <h4 className="text-xs font-bold text-neutral-200 truncate group-hover:text-violet-400 transition-colors">
                  {video.title}
                </h4>
                <div className="flex justify-between items-center text-[10px] text-neutral-500 mt-1 font-mono">
                  <span>{video.playCount} playbacks</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 text-neutral-500 text-xs">
          {lang === 'bn' ? 'কোনো ভিডিও পাওয়া যায়নি।' : 'No videos found.'}
        </div>
      )}
    </div>
  );
}
