/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Song, Video } from '../types';

export const DEFAULT_SONGS: Song[] = [
  {
    id: 'sh-1',
    title: 'Acoustic Serenade',
    artist: 'SoundHelix Artist A',
    album: 'Serendipity Sessions',
    duration: 372,
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    coverUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400&auto=format&fit=crop&q=80',
    isFavorite: true,
    lyrics: `[00:00] (Instrumental Intro)
[00:15] Welcome to the acoustic serenade
[00:22] A gentle breeze begins to blow
[00:30] Let the melodies surround you
[00:37] As the sun begins to set
[00:45] Follow the rhythm of your heart
[00:52] In the silence of the night
[01:00] (Acoustic Guitar Solo)
[01:30] Time is slowing down around us
[01:37] Every note is a story told
[01:45] Whispers of a peaceful shadow
[01:52] Underneath the sky of gold
[02:00] Welcome to the acoustic serenade
[02:15] Sleep now, the day is done...`,
    playCount: 12,
    lastPlayed: Date.now() - 3600000,
  },
  {
    id: 'sh-2',
    title: 'Neon Horizon',
    artist: 'SoundHelix Artist B',
    album: 'Synthwave Dreams',
    duration: 423,
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    coverUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=400&auto=format&fit=crop&q=80',
    isFavorite: false,
    lyrics: `[00:00] (Synthwave Beats)
[00:30] Riding into the neon horizon
[00:38] Speeding through the digital grid
[00:46] Cybernetic dreams of tomorrow
[00:54] Underneath the violet light
[01:02] Electric vibes are taking over
[01:10] No turning back, we ride tonight
[01:25] (Synthesizer Interlude)
[02:10] In the grid, we are forever
[02:18] Neon memories in our soul
[02:26] Speeding through the infinite space
[02:34] Let the synthwave take control...`,
    playCount: 8,
    lastPlayed: Date.now() - 12000000,
  },
  {
    id: 'sh-3',
    title: 'Midnight Whispers',
    artist: 'SoundHelix Artist C',
    album: 'Chill Lo-Fi Cafe',
    duration: 324,
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    coverUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&auto=format&fit=crop&q=80',
    isFavorite: true,
    lyrics: `[00:00] (Rain sounds and Lo-Fi keys)
[00:20] Whispers in the midnight rain
[00:28] Cups of coffee keeping us warm
[00:36] Let the static heal your pain
[00:44] Safe inside from the thunder storm
[00:52] Lo-fi loops repeat and play
[01:00] Wishing we could stay this way
[01:40] (Saxophone Interlude)
[02:30] Whispers in the midnight rain
[02:38] Echoes in the quiet street
[02:46] Watching clouds roll by again
[02:54] To the rhythm of the beat...`,
    playCount: 15,
    lastPlayed: Date.now() - 500000,
  },
  {
    id: 'sh-4',
    title: 'Ethereal Flight',
    artist: 'SoundHelix Artist D',
    album: 'Ambient Spaces',
    duration: 302,
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
    coverUrl: 'https://images.unsplash.com/photo-1494232410401-ad00d5433cfa?w=400&auto=format&fit=crop&q=80',
    isFavorite: false,
    lyrics: `[00:00] (Ethereal Ambient Pad)
[01:00] Floating in the cosmic sea
[01:15] Stars are guiding us away
[01:30] Drifting past the galaxy
[01:45] Seeking an eternal day
[02:00] Floating, dreaming, being free...`,
    playCount: 4,
  }
];

export const DEFAULT_VIDEOS: Video[] = [
  {
    id: 'v-1',
    title: 'Big Buck Bunny (Cartoon Movie)',
    duration: 596,
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=600&auto=format&fit=crop&q=80',
    isFavorite: true,
    subtitles: `1
00:00:01,000 --> 00:00:05,000
[Optimistic orchestral intro music playing]

2
00:00:06,000 --> 00:00:10,000
Once upon a time in a beautiful sunny forest...

3
00:00:11,000 --> 00:00:15,000
A giant, lovable rabbit named Big Buck Bunny wakes up.

4
00:00:18,000 --> 00:00:23,000
He steps outside his home to enjoy the butterflies and flowers.

5
00:00:24,000 --> 00:00:30,000
But three mischievous forest rodents are about to ruin his peace.

6
00:00:35,000 --> 00:00:40,000
Watch Bunny plan his ultimate, clever revenge!`,
    playCount: 22,
    lastPlayed: Date.now() - 86400000,
  },
  {
    id: 'v-2',
    title: 'Sintel (CGI Fantasy Quest)',
    duration: 888,
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&auto=format&fit=crop&q=80',
    isFavorite: false,
    subtitles: `1
00:00:02,000 --> 00:00:07,000
Sintel, a lonely warrior, walks through a harsh blizzard.

2
00:00:08,000 --> 00:00:12,000
She recalls her best friend, a little baby dragon named Scales.

3
00:00:13,000 --> 00:00:18,000
Scales was snatched away by a giant elder dragon.

4
00:00:20,000 --> 00:00:25,000
Her quest takes her across ancient, dangerous lands.

5
00:00:30,000 --> 00:00:36,000
Will Sintel find Scales and complete her emotional search?`,
    playCount: 14,
    lastPlayed: Date.now() - 172800000,
  },
  {
    id: 'v-3',
    title: 'Tears of Steel (Sci-Fi Cyberpunk)',
    duration: 734,
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?w=600&auto=format&fit=crop&q=80',
    isFavorite: false,
    subtitles: `1
00:00:01,000 --> 00:00:05,000
[Synthesized ambient bass playing]

2
00:00:06,000 --> 00:00:11,000
Amsterdam, in a high-tech dystopian future.

3
00:00:12,000 --> 00:00:18,000
A group of young scientists tries to save the world from giant robot drones.

4
00:00:19,000 --> 00:00:24,000
They must recreate a bittersweet memory in virtual reality.

5
00:00:25,000 --> 00:00:30,000
The fate of humanity lies in a choice made many years ago.`,
    playCount: 5,
  }
];
