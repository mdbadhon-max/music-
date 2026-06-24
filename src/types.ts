/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: number; // in seconds
  url: string;
  coverUrl: string;
  isFavorite: boolean;
  lyrics?: string;
  isLocal?: boolean;
  playCount: number;
  lastPlayed?: number;
}

export interface Video {
  id: string;
  title: string;
  duration: number; // in seconds
  url: string;
  thumbnailUrl: string;
  isFavorite: boolean;
  isLocal?: boolean;
  lastPosition?: number; // for continue watching
  subtitles?: string; // .srt or WebVTT content
  subtitlesUrl?: string;
  playCount: number;
  lastPlayed?: number;
}

export interface Playlist {
  id: string;
  name: string;
  songIds: string[];
  createdAt: number;
}

export interface FolderItem {
  id: string;
  name: string;
  type: 'folder' | 'audio' | 'video';
  path: string;
  size?: string;
  duration?: string;
  mediaId?: string; // links to real Song or Video ID
}

export interface EqualizerBand {
  frequency: number;
  gain: number; // -12 to +12 dB
}

export interface AppSettings {
  theme: 'light' | 'dark';
  language: 'en' | 'bn';
  appLock: boolean;
  lockPasscode?: string;
  isLocked?: boolean;
  cacheSize: string; // e.g. "4.2 MB"
}

export interface AppPermissions {
  media: 'granted' | 'denied' | 'prompt';
  notification: 'granted' | 'denied' | 'prompt';
  backgroundPlayback: 'granted' | 'denied' | 'prompt';
}

export type ScreenType = 'home' | 'music' | 'video' | 'library' | 'settings';
