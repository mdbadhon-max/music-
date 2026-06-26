package com.mediabox.player;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.os.Binder;
import android.os.Build;
import android.os.IBinder;
import androidx.core.app.NotificationCompat;
import androidx.media3.common.MediaItem;
import androidx.media3.exoplayer.ExoPlayer;

/**
 * Service to handle background music playback using Jetpack Media3 ExoPlayer.
 * Highly robust and suitable for high-performance audio playback.
 */
public class MediaPlaybackService extends Service {

    private final IBinder binder = new LocalBinder();
    private ExoPlayer exoPlayer;
    private static final String CHANNEL_ID = "MediaBoxPlaybackChannel";
    private static final int NOTIFICATION_ID = 101;

    public class LocalBinder extends Binder {
        MediaPlaybackService getService() {
            return MediaPlaybackService.this;
        }
    }

    @Override
    public void onCreate() {
        super.onCreate();
        
        // Initialize Jetpack ExoPlayer
        exoPlayer = new ExoPlayer.Builder(this).build();
        
        // Create foreground notification channel
        createNotificationChannel();
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        // Start as foreground service to keep playing when app is closed
        startForeground(NOTIFICATION_ID, getPlaybackNotification("MediaBox Active", "Ready to play"));
        return START_NOT_STICKY;
    }

    public ExoPlayer getPlayer() {
        return exoPlayer;
    }

    public void playMedia(String path, String title) {
        if (exoPlayer != null) {
            MediaItem mediaItem = MediaItem.fromUri(path);
            exoPlayer.setMediaItem(mediaItem);
            exoPlayer.prepare();
            exoPlayer.play();
            
            // Update notification
            NotificationManager manager = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
            if (manager != null) {
                manager.notify(NOTIFICATION_ID, getPlaybackNotification(title, "Playing local media"));
            }
        }
    }

    private void createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel channel = new NotificationChannel(
                    CHANNEL_ID,
                    "MediaBox Active Playback",
                    NotificationManager.IMPORTANCE_LOW
            );
            channel.setDescription("Shows notification control for current playback");
            NotificationManager manager = getSystemService(NotificationManager.class);
            if (manager != null) {
                manager.createNotificationChannel(channel);
            }
        }
    }

    private Notification getPlaybackNotification(String title, String text) {
        Intent notificationIntent = new Intent(this, MainActivity.class);
        PendingIntent pendingIntent = PendingIntent.getActivity(
                this, 
                0, 
                notificationIntent, 
                PendingIntent.FLAG_IMMUTABLE
        );

        return new NotificationCompat.Builder(this, CHANNEL_ID)
                .setContentTitle(title)
                .setContentText(text)
                .setSmallIcon(android.R.drawable.ic_media_play)
                .setContentIntent(pendingIntent)
                .setOngoing(true)
                .build();
    }

    @Override
    public IBinder onBind(Intent intent) {
        return binder;
    }

    @Override
    public void onDestroy() {
        if (exoPlayer != null) {
            exoPlayer.release();
            exoPlayer = null;
        }
        super.onDestroy();
    }
}
