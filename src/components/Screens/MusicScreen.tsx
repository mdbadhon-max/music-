/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Music, Disc, Users, ListMusic, Search, Play, Plus, 
  FolderHeart, Calendar, Trash2 
} from 'lucide-react';
import { Song, Playlist } from '../../types';
import { translations } from '../../utils/translations';

interface MusicScreenProps {
  songs: Song[];
  playlists: Playlist[];
  lang: 'en' | 'bn';
  onPlaySong: (song: Song) => void;
  onPlayQueue: (songs: Song[]) => void;
  onCreatePlaylist: (name: string) => void;
  onAddToPlaylist: (playlistId: string, songId: string) => void;
  onDeletePlaylist: (playlistId: string) => void;
}

export default function MusicScreen({
  songs,
  playlists,
  lang,
  onPlaySong,
  onPlayQueue,
  onCreatePlaylist,
  onAddToPlaylist,
  onDeletePlaylist,
}: MusicScreenProps) {
  const t = translations[lang];
  const [activeSubTab, setActiveSubTab] = useState<'songs' | 'albums' | 'artists' | 'playlists'>('songs');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [selectedSongForPlaylist, setSelectedSongForPlaylist] = useState<Song | null>(null);

  const formatDuration = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  // Filter songs by search query
  const filteredSongs = songs.filter(
    (s) =>
      s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.artist.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.album.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Group songs by Album
  const albums = songs.reduce<Record<string, Song[]>>((acc, song) => {
    if (!acc[song.album]) acc[song.album] = [];
    acc[song.album].push(song);
    return acc;
  }, {});

  // Group songs by Artist
  const artists = songs.reduce<Record<string, Song[]>>((acc, song) => {
    if (!acc[song.artist]) acc[song.artist] = [];
    acc[song.artist].push(song);
    return acc;
  }, {});

  const handleCreatePlaylistSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPlaylistName.trim()) {
      onCreatePlaylist(newPlaylistName.trim());
      setNewPlaylistName('');
      setShowCreateDialog(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Search and Sub-navigation header */}
      <div className="space-y-4">
        {/* Search Bar */}
        <div className="relative pointer-events-auto">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-neutral-500" />
          <input
            type="text"
            placeholder={t.search}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-neutral-900 border border-neutral-800 rounded-2xl text-xs text-neutral-200 outline-none focus:border-violet-600 transition-colors"
          />
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-neutral-850 justify-between items-center text-xs md:text-sm pt-2">
          <button
            onClick={() => setActiveSubTab('songs')}
            className={`flex-1 text-center py-2.5 font-semibold transition-all border-b-2 cursor-pointer ${
              activeSubTab === 'songs'
                ? 'border-violet-500 text-violet-400'
                : 'border-transparent text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <Music className="w-3.5 h-3.5 inline mr-1.5" />
            {t.allSongs}
          </button>
          <button
            onClick={() => setActiveSubTab('albums')}
            className={`flex-1 text-center py-2.5 font-semibold transition-all border-b-2 cursor-pointer ${
              activeSubTab === 'albums'
                ? 'border-violet-500 text-violet-400'
                : 'border-transparent text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <Disc className="w-3.5 h-3.5 inline mr-1.5" />
            {t.albums}
          </button>
          <button
            onClick={() => setActiveSubTab('artists')}
            className={`flex-1 text-center py-2.5 font-semibold transition-all border-b-2 cursor-pointer ${
              activeSubTab === 'artists'
                ? 'border-violet-500 text-violet-400'
                : 'border-transparent text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <Users className="w-3.5 h-3.5 inline mr-1.5" />
            {t.artists}
          </button>
          <button
            onClick={() => setActiveSubTab('playlists')}
            className={`flex-1 text-center py-2.5 font-semibold transition-all border-b-2 cursor-pointer ${
              activeSubTab === 'playlists'
                ? 'border-violet-500 text-violet-400'
                : 'border-transparent text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <ListMusic className="w-3.5 h-3.5 inline mr-1.5" />
            {t.playlists}
          </button>
        </div>
      </div>

      {/* Screen Views */}
      <div className="space-y-4">
        {/* VIEW: SONGS */}
        {activeSubTab === 'songs' && (
          <div className="space-y-3">
            {filteredSongs.length > 0 ? (
              filteredSongs.map((song) => (
                <div
                  key={song.id}
                  onClick={() => onPlaySong(song)}
                  className="flex items-center justify-between p-2.5 bg-neutral-900/60 hover:bg-neutral-850/80 rounded-2xl border border-neutral-800/40 cursor-pointer transition-all group"
                >
                  <div className="flex items-center space-x-3 overflow-hidden flex-1">
                    <div className="relative flex-shrink-0">
                      <img
                        src={song.coverUrl}
                        alt={song.title}
                        className="w-11 h-11 rounded-xl object-cover border border-neutral-850"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl flex items-center justify-center">
                        <Play className="w-4 h-4 text-white fill-white" />
                      </div>
                    </div>
                    <div className="overflow-hidden">
                      <h4 className="text-xs font-bold text-neutral-200 truncate group-hover:text-violet-400 transition-colors">
                        {song.title}
                      </h4>
                      <p className="text-[10px] text-neutral-500 truncate">
                        {song.artist} • {song.album}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 pr-1" onClick={(e) => e.stopPropagation()}>
                    <span className="text-[10px] font-mono text-neutral-500">
                      {formatDuration(song.duration)}
                    </span>
                    <button
                      onClick={() => setSelectedSongForPlaylist(song)}
                      className="p-1.5 text-neutral-400 hover:text-violet-400 rounded-full hover:bg-neutral-800 transition-colors cursor-pointer"
                      title="Add to Playlist"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12 text-neutral-500 text-xs">
                {t.emptyLibrary}
              </div>
            )}
          </div>
        )}

        {/* VIEW: ALBUMS */}
        {activeSubTab === 'albums' && (
          <div className="grid grid-cols-2 gap-4">
            {Object.keys(albums).map((albumName) => {
              const albumSongs = albums[albumName];
              const firstSong = albumSongs[0];
              return (
                <div
                  key={albumName}
                  onClick={() => onPlayQueue(albumSongs)}
                  className="bg-neutral-900 border border-neutral-800/80 p-3 rounded-2xl hover:bg-neutral-850 transition-all cursor-pointer text-left space-y-2 group shadow-sm"
                >
                  <div className="relative">
                    <img
                      src={firstSong.coverUrl}
                      alt={albumName}
                      className="w-full h-32 object-cover rounded-xl border border-neutral-800"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl flex items-center justify-center">
                      <Play className="w-10 h-10 text-white fill-white" />
                    </div>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-neutral-200 truncate">{albumName}</h4>
                    <p className="text-[10px] text-neutral-500 truncate">
                      {firstSong.artist} • {albumSongs.length} {albumSongs.length === 1 ? 'song' : 'songs'}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* VIEW: ARTISTS */}
        {activeSubTab === 'artists' && (
          <div className="grid grid-cols-2 gap-4">
            {Object.keys(artists).map((artistName) => {
              const artistSongs = artists[artistName];
              const firstSong = artistSongs[0];
              return (
                <div
                  key={artistName}
                  onClick={() => onPlayQueue(artistSongs)}
                  className="bg-neutral-900 border border-neutral-800/80 p-4 rounded-2xl hover:bg-neutral-850 transition-all cursor-pointer text-center space-y-3 group shadow-sm flex flex-col items-center"
                >
                  <div className="relative">
                    <img
                      src={firstSong.coverUrl}
                      alt={artistName}
                      className="w-24 h-24 rounded-full object-cover border-2 border-neutral-800"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-full flex items-center justify-center">
                      <Play className="w-8 h-8 text-white fill-white" />
                    </div>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-neutral-200 truncate">{artistName}</h4>
                    <p className="text-[10px] text-neutral-500">
                      {artistSongs.length} {artistSongs.length === 1 ? 'track' : 'tracks'}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* VIEW: PLAYLISTS */}
        {activeSubTab === 'playlists' && (
          <div className="space-y-4">
            <button
              onClick={() => setShowCreateDialog(true)}
              className="w-full py-3 px-4 bg-violet-600 hover:bg-violet-500 border border-violet-500 rounded-2xl flex items-center justify-center text-xs font-bold text-white cursor-pointer transition-colors space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>{t.createPlaylist}</span>
            </button>

            <div className="space-y-3">
              {playlists.map((playlist) => {
                const playlistSongs = playlist.songIds
                  .map((id) => songs.find((s) => s.id === id))
                  .filter(Boolean) as Song[];
                return (
                  <div
                    key={playlist.id}
                    onClick={() => playlistSongs.length > 0 && onPlayQueue(playlistSongs)}
                    className="flex items-center justify-between p-3 bg-neutral-900 hover:bg-neutral-850 rounded-2xl border border-neutral-800/50 cursor-pointer transition-all"
                  >
                    <div className="flex items-center space-x-3 overflow-hidden flex-1">
                      <div className="p-3 bg-violet-950/40 rounded-xl border border-violet-800/30">
                        <ListMusic className="w-5 h-5 text-violet-400" />
                      </div>
                      <div className="overflow-hidden">
                        <h4 className="text-xs font-bold text-neutral-200 truncate">{playlist.name}</h4>
                        <p className="text-[10px] text-neutral-500">
                          {playlistSongs.length} {playlistSongs.length === 1 ? 'song' : 'songs'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => onDeletePlaylist(playlist.id)}
                        className="p-1.5 text-neutral-500 hover:text-red-400 rounded-full hover:bg-neutral-800/80 transition-colors cursor-pointer"
                        title="Delete Playlist"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* dialog: CREATE PLAYLIST */}
      {showCreateDialog && (
        <div className="fixed inset-0 z-55 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-neutral-900 border border-neutral-800 p-6 rounded-3xl w-full max-w-sm space-y-4">
            <h3 className="text-sm font-bold text-neutral-100">{t.createPlaylist}</h3>
            <form onSubmit={handleCreatePlaylistSubmit} className="space-y-4">
              <input
                type="text"
                placeholder={t.playlistName}
                value={newPlaylistName}
                onChange={(e) => setNewPlaylistName(e.target.value)}
                required
                className="w-full px-4 py-2.5 bg-neutral-800 text-xs text-neutral-100 border border-neutral-700 rounded-xl outline-none focus:border-violet-600 transition-colors"
                autoFocus
              />
              <div className="flex space-x-3 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateDialog(false)}
                  className="px-4 py-2 text-xs text-neutral-400 hover:text-neutral-200 cursor-pointer"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs bg-violet-600 hover:bg-violet-500 text-white rounded-xl font-bold cursor-pointer"
                >
                  {t.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* dialog: SELECT PLAYLIST TO ADD SONG */}
      {selectedSongForPlaylist && (
        <div className="fixed inset-0 z-55 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-neutral-900 border border-neutral-800 p-6 rounded-3xl w-full max-w-sm space-y-4">
            <div className="text-center">
              <h3 className="text-sm font-bold text-neutral-100">Add to Playlist</h3>
              <p className="text-[10px] text-neutral-400 mt-1">Select playlist for "{selectedSongForPlaylist.title}"</p>
            </div>

            <div className="space-y-2 max-h-48 overflow-y-auto">
              {playlists.map((playlist) => (
                <button
                  key={playlist.id}
                  onClick={() => {
                    onAddToPlaylist(playlist.id, selectedSongForPlaylist.id);
                    setSelectedSongForPlaylist(null);
                  }}
                  className="w-full text-left p-2.5 bg-neutral-800 hover:bg-neutral-750 text-xs text-neutral-200 rounded-xl transition-all border border-neutral-750 cursor-pointer"
                >
                  {playlist.name}
                </button>
              ))}
            </div>

            <div className="flex justify-center pt-2">
              <button
                onClick={() => setSelectedSongForPlaylist(null)}
                className="px-4 py-2 text-xs text-neutral-400 hover:text-neutral-200 cursor-pointer"
              >
                {t.cancel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
