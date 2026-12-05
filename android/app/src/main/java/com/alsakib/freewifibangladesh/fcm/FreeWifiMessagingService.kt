package com.alsakib.freewifibangladesh.fcm

import android.app.NotificationChannel
import android.app.NotificationManager
import android.content.Context
import android.os.Build
import androidx.core.app.NotificationCompat
import com.alsakib.freewifibangladesh.R
import com.google.firebase.messaging.FirebaseMessagingService
import com.google.firebase.messaging.RemoteMessage

class FreeWifiMessagingService : FirebaseMessagingService() {

    override fun onMessageReceived(message: RemoteMessage) {
        super.onMessageReceived(message)
        val title = message.notification?.title ?: message.data["title"] ?: getString(R.string.app_name)
        val body = message.notification?.body ?: message.data["body"] ?: return
        val category = message.data["category"] ?: "verified_nearby"

        val manager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        ensureChannels(manager)

        val notification = NotificationCompat.Builder(this, category)
            .setSmallIcon(android.R.drawable.ic_dialog_info)
            .setContentTitle(title)
            .setContentText(body)
            .setAutoCancel(true)
            .setPriority(NotificationCompat.PRIORITY_DEFAULT)
            .build()

        manager.notify(System.currentTimeMillis().toInt(), notification)
    }

    private fun ensureChannels(manager: NotificationManager) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
        val channels = listOf(
            NotificationChannel("verified_nearby", "Verified Nearby Hotspots", NotificationManager.IMPORTANCE_DEFAULT),
            NotificationChannel("area_update", "Selected District Updates", NotificationManager.IMPORTANCE_LOW),
            NotificationChannel("availability", "Hotspot Availability", NotificationManager.IMPORTANCE_DEFAULT),
            NotificationChannel("security_warning", "Security Warnings", NotificationManager.IMPORTANCE_HIGH),
            NotificationChannel("connection", "Connection Status", NotificationManager.IMPORTANCE_LOW)
        )
        channels.forEach { manager.createNotificationChannel(it) }
    }
}
