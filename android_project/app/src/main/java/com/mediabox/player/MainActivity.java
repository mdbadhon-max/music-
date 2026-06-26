package com.mediabox.player;

import android.Manifest;
import android.content.ComponentName;
import android.content.ContentResolver;
import android.content.Context;
import android.content.Intent;
import android.content.ServiceConnection;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.IBinder;
import android.provider.MediaStore;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.ImageButton;
import android.widget.ImageView;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import androidx.media3.common.MediaItem;
import androidx.media3.common.Player;
import androidx.media3.exoplayer.ExoPlayer;
import androidx.media3.ui.PlayerView;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import java.util.ArrayList;
import java.util.List;

public class MainActivity extends AppCompatActivity {

    private static final int PERMISSION_REQUEST_CODE = 123;
    
    // UI elements
    private Button btnTabMusic, btnTabVideo;
    private RecyclerView mediaRecyclerView;
    private TextView emptyView, songTitle, songArtist;
    private ImageButton btnPlayPause, btnNext, btnPrev, btnCloseVideo;
    private FrameLayout videoPlayerContainer;
    private PlayerView videoPlayerView;
    private ImageView songArt;

    // Service & Player states
    private MediaPlaybackService playbackService;
    private boolean isBound = false;
    private ExoPlayer videoPlayer;
    private boolean isMusicTab = true;

    // Local Data Scan Lists
    private final List<MediaFile> musicList = new ArrayList<>();
    private final List<MediaFile> videoList = new ArrayList<>();
    private MediaAdapter adapter;

    // Model representing a local media file
    public static class MediaFile {
        public String title;
        public String path;
        public String duration;
        public String artistOrSize;
        public boolean isVideo;

        public MediaFile(String title, String path, String duration, String artistOrSize, boolean isVideo) {
            this.title = title;
            this.path = path;
            this.duration = duration;
            this.artistOrSize = artistOrSize;
            this.isVideo = isVideo;
        }
    }

    private final ServiceConnection serviceConnection = new ServiceConnection() {
        @Override
        public void onServiceConnected(ComponentName name, IBinder service) {
            MediaPlaybackService.LocalBinder binder = (MediaPlaybackService.LocalBinder) service;
            playbackService = binder.getService();
            isBound = true;
            setupPlayerListeners();
        }

        @Override
        public void onServiceDisconnected(ComponentName name) {
            isBound = false;
        }
    };

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);

        // Bind UI
        btnTabMusic = findViewById(R.id.btn_tab_music);
        btnTabVideo = findViewById(R.id.btn_tab_video);
        mediaRecyclerView = findViewById(R.id.media_recycler_view);
        emptyView = findViewById(R.id.empty_view);
        songTitle = findViewById(R.id.song_title);
        songArtist = findViewById(R.id.song_artist);
        songArt = findViewById(R.id.song_art);
        btnPlayPause = findViewById(R.id.btn_play_pause);
        btnNext = findViewById(R.id.btn_next);
        btnPrev = findViewById(R.id.btn_prev);
        videoPlayerContainer = findViewById(R.id.video_player_container);
        videoPlayerView = findViewById(R.id.video_player_view);
        btnCloseVideo = findViewById(R.id.btn_close_video);

        // Setup Recycler View
        mediaRecyclerView.setLayoutManager(new LinearLayoutManager(this));
        adapter = new MediaAdapter(new ArrayList<>());
        mediaRecyclerView.setAdapter(adapter);

        // Start & bind Background Playback Service
        Intent serviceIntent = new Intent(this, MediaPlaybackService.class);
        startService(serviceIntent);
        bindService(serviceIntent, serviceConnection, Context.BIND_AUTO_CREATE);

        // Click listeners for tabs
        btnTabMusic.setOnClickListener(v -> switchTab(true));
        btnTabVideo.setOnClickListener(v -> switchTab(false));

        // Click listeners for controller
        btnPlayPause.setOnClickListener(v -> togglePlayback());
        btnCloseVideo.setOnClickListener(v -> stopAndHideVideoPlayer());

        // Check and request Storage permissions
        checkPermissionsAndLoadMedia();
    }

    private void setupPlayerListeners() {
        if (playbackService != null && playbackService.getPlayer() != null) {
            playbackService.getPlayer().addListener(new Player.Listener() {
                @Override
                public void onIsPlayingChanged(boolean isPlaying) {
                    btnPlayPause.setImageResource(isPlaying ? 
                            android.R.drawable.ic_media_pause : android.R.drawable.ic_media_play);
                }
            });
        }
    }

    private void checkPermissionsAndLoadMedia() {
        String[] permissions;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            permissions = new String[]{
                    Manifest.permission.READ_MEDIA_AUDIO,
                    Manifest.permission.READ_MEDIA_VIDEO,
                    Manifest.permission.POST_NOTIFICATIONS
            };
        } else {
            permissions = new String[]{
                    Manifest.permission.READ_EXTERNAL_STORAGE,
                    Manifest.permission.WRITE_EXTERNAL_STORAGE
            };
        }

        boolean allGranted = true;
        for (String perm : permissions) {
            if (ContextCompat.checkSelfPermission(this, perm) != PackageManager.PERMISSION_GRANTED) {
                allGranted = false;
                break;
            }
        }

        if (allGranted) {
            loadLocalMedia();
        } else {
            ActivityCompat.requestPermissions(this, permissions, PERMISSION_REQUEST_CODE);
        }
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, @NonNull String[] permissions, @NonNull int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == PERMISSION_REQUEST_CODE) {
            if (grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED) {
                loadLocalMedia();
            } else {
                Toast.makeText(this, "Permission denied. App cannot read local media files.", Toast.LENGTH_LONG).show();
            }
        }
    }

    private void loadLocalMedia() {
        musicList.clear();
        videoList.clear();

        ContentResolver contentResolver = getContentResolver();

        // 1. Scan Music Files
        Uri audioUri = MediaStore.Audio.Media.EXTERNAL_CONTENT_URI;
        Cursor audioCursor = contentResolver.query(audioUri, null, null, null, null);
        if (audioCursor != null && audioCursor.moveToFirst()) {
            int titleCol = audioCursor.getColumnIndex(MediaStore.Audio.Media.TITLE);
            int pathCol = audioCursor.getColumnIndex(MediaStore.Audio.Media.DATA);
            int artistCol = audioCursor.getColumnIndex(MediaStore.Audio.Media.ARTIST);
            int durationCol = audioCursor.getColumnIndex(MediaStore.Audio.Media.DURATION);

            do {
                String title = audioCursor.getString(titleCol);
                String path = audioCursor.getString(pathCol);
                String artist = audioCursor.getString(artistCol);
                long durationMs = audioCursor.getLong(durationCol);
                String duration = formatDuration(durationMs);

                musicList.add(new MediaFile(title, path, duration, artist, false));
            } while (audioCursor.moveToNext());
            audioCursor.close();
        }

        // 2. Scan Video Files
        Uri videoUri = MediaStore.Video.Media.EXTERNAL_CONTENT_URI;
        Cursor videoCursor = contentResolver.query(videoUri, null, null, null, null);
        if (videoCursor != null && videoCursor.moveToFirst()) {
            int titleCol = videoCursor.getColumnIndex(MediaStore.Video.Media.TITLE);
            int pathCol = videoCursor.getColumnIndex(MediaStore.Video.Media.DATA);
            int sizeCol = videoCursor.getColumnIndex(MediaStore.Video.Media.SIZE);
            int durationCol = videoCursor.getColumnIndex(MediaStore.Video.Media.DURATION);

            do {
                String title = videoCursor.getString(titleCol);
                String path = videoCursor.getString(pathCol);
                long size = videoCursor.getLong(sizeCol);
                long durationMs = videoCursor.getLong(durationCol);
                String sizeMb = String.format("%.2f MB", size / (1024.0 * 1024.0));
                String duration = formatDuration(durationMs);

                videoList.add(new MediaFile(title, path, duration, sizeMb, true));
            } while (videoCursor.moveToNext());
            videoCursor.close();
        }

        // Initially show Music
        switchTab(true);
    }

    private String formatDuration(long ms) {
        long sec = (ms / 1000) % 60;
        long min = (ms / (1000 * 60)) % 60;
        return String.format("%02d:%02d", min, sec);
    }

    private void switchTab(boolean musicTab) {
        this.isMusicTab = musicTab;
        if (musicTab) {
            btnTabMusic.setBackgroundColor(ContextCompat.getColor(this, R.color.primary_color));
            btnTabMusic.setTextColor(ContextCompat.getColor(this, R.color.white));
            btnTabVideo.setBackgroundColor(ContextCompat.getColor(this, R.color.card_dark));
            btnTabVideo.setTextColor(ContextCompat.getColor(this, R.color.text_secondary));
            
            adapter.updateList(musicList);
        } else {
            btnTabVideo.setBackgroundColor(ContextCompat.getColor(this, R.color.primary_color));
            btnTabVideo.setTextColor(ContextCompat.getColor(this, R.color.white));
            btnTabMusic.setBackgroundColor(ContextCompat.getColor(this, R.color.card_dark));
            btnTabMusic.setTextColor(ContextCompat.getColor(this, R.color.text_secondary));
            
            adapter.updateList(videoList);
        }

        emptyView.setVisibility(adapter.getItemCount() == 0 ? View.VISIBLE : View.GONE);
    }

    private void togglePlayback() {
        if (isBound && playbackService != null && playbackService.getPlayer() != null) {
            ExoPlayer player = playbackService.getPlayer();
            if (player.isPlaying()) {
                player.pause();
            } else {
                player.play();
            }
        }
    }

    private void playMusicItem(MediaFile file) {
        stopAndHideVideoPlayer();
        
        if (isBound && playbackService != null) {
            playbackService.playMedia(file.path, file.title);
            songTitle.setText(file.title);
            songArtist.setText(file.artistOrSize);
            songArt.setImageResource(android.R.drawable.ic_media_play);
            songArt.setBackgroundColor(ContextCompat.getColor(this, R.color.primary_color));
        }
    }

    private void playVideoItem(MediaFile file) {
        // Stop background music
        if (isBound && playbackService != null && playbackService.getPlayer() != null) {
            playbackService.getPlayer().pause();
        }

        // Set up local video player inside the main layout
        if (videoPlayer == null) {
            videoPlayer = new ExoPlayer.Builder(this).build();
            videoPlayerView.setPlayer(videoPlayer);
        }

        videoPlayerContainer.setVisibility(View.VISIBLE);
        
        MediaItem mediaItem = MediaItem.fromUri(file.path);
        videoPlayer.setMediaItem(mediaItem);
        videoPlayer.prepare();
        videoPlayer.play();

        songTitle.setText(file.title);
        songArtist.setText("Playing Video");
        songArt.setImageResource(android.R.drawable.presence_video_online);
        songArt.setBackgroundColor(ContextCompat.getColor(this, R.color.secondary_color));
    }

    private void stopAndHideVideoPlayer() {
        if (videoPlayer != null) {
            videoPlayer.stop();
            videoPlayer.release();
            videoPlayer = null;
        }
        videoPlayerContainer.setVisibility(View.GONE);
    }

    @Override
    protected void onDestroy() {
        super.onDestroy();
        if (isBound) {
            unbindService(serviceConnection);
            isBound = false;
        }
        stopAndHideVideoPlayer();
    }

    // RecyclerView Adapter
    private class MediaAdapter extends RecyclerView.Adapter<MediaAdapter.ViewHolder> {
        private final List<MediaFile> list;

        public MediaAdapter(List<MediaFile> list) {
            this.list = list;
        }

        public void updateList(List<MediaFile> newList) {
            this.list.clear();
            this.list.addAll(newList);
            notifyDataSetChanged();
        }

        @NonNull
        @Override
        public ViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
            View view = LayoutInflater.from(parent.getContext()).inflate(R.layout.item_media, parent, false);
            return new ViewHolder(view);
        }

        @Override
        public void onBindViewHolder(@NonNull ViewHolder holder, int position) {
            MediaFile file = list.get(position);
            holder.title.setText(file.title);
            holder.subtitle.setText(file.artistOrSize);
            holder.duration.setText(file.duration);
            
            if (file.isVideo) {
                holder.icon.setImageResource(android.R.drawable.presence_video_online);
                holder.icon.setBackgroundColor(ContextCompat.getColor(MainActivity.this, R.color.secondary_color));
            } else {
                holder.icon.setImageResource(android.R.drawable.ic_media_play);
                holder.icon.setBackgroundColor(ContextCompat.getColor(MainActivity.this, R.color.primary_color));
            }

            holder.itemView.setOnClickListener(v -> {
                if (file.isVideo) {
                    playVideoItem(file);
                } else {
                    playMusicItem(file);
                }
            });
        }

        @Override
        public int getItemCount() {
            return list.size();
        }

        class ViewHolder extends RecyclerView.ViewHolder {
            TextView title, subtitle, duration;
            ImageView icon;

            public ViewHolder(@NonNull View itemView) {
                super(itemView);
                title = itemView.findViewById(R.id.item_title);
                subtitle = itemView.findViewById(R.id.item_subtitle);
                duration = itemView.findViewById(R.id.item_duration);
                icon = itemView.findViewById(R.id.item_icon);
            }
        }
    }
}
