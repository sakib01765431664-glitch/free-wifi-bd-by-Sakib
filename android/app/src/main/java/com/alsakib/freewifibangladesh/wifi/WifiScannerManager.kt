package com.alsakib.freewifibangladesh.wifi

import android.Manifest
import android.annotation.SuppressLint
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.PackageManager
import android.location.LocationManager
import android.net.wifi.ScanResult
import android.net.wifi.WifiManager
import android.os.Build
import androidx.core.content.ContextCompat
import kotlinx.coroutines.suspendCancellableCoroutine
import org.json.JSONArray
import org.json.JSONObject
import kotlin.coroutines.resume

class WifiScannerManager(private val context: Context) {

    private val wifiManager: WifiManager =
        context.applicationContext.getSystemService(Context.WIFI_SERVICE) as WifiManager

    fun isWifiEnabled(): Boolean = wifiManager.isWifiEnabled

    fun isLocationServicesEnabled(): Boolean {
        val lm = context.getSystemService(Context.LOCATION_SERVICE) as? LocationManager ?: return false
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            lm.isLocationEnabled
        } else {
            @Suppress("DEPRECATION")
            lm.isProviderEnabled(LocationManager.GPS_PROVIDER) ||
                lm.isProviderEnabled(LocationManager.NETWORK_PROVIDER)
        }
    }

    fun hasRequiredScanPermissions(): Boolean {
        val fineLocation = ContextCompat.checkSelfPermission(
            context,
            Manifest.permission.ACCESS_FINE_LOCATION
        ) == PackageManager.PERMISSION_GRANTED

        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            val nearbyWifi = ContextCompat.checkSelfPermission(
                context,
                Manifest.permission.NEARBY_WIFI_DEVICES
            ) == PackageManager.PERMISSION_GRANTED
            fineLocation || nearbyWifi
        } else {
            fineLocation
        }
    }

    @SuppressLint("MissingPermission")
    suspend fun scanNearbyNetworks(): JSONObject {
        val result = JSONObject()
        if (!hasRequiredScanPermissions()) {
            result.put("networks", JSONArray())
            result.put("error", "Location or Nearby Wi-Fi permission is required by Android OS.")
            return result
        }
        if (!isWifiEnabled()) {
            result.put("networks", JSONArray())
            result.put("error", "Wi-Fi is turned off. Please enable Wi-Fi to scan nearby networks.")
            return result
        }
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU && !isLocationServicesEnabled()) {
            result.put("networks", JSONArray())
            result.put("error", "Location services (GPS) must be enabled for Android Wi-Fi scanning.")
            return result
        }

        return suspendCancellableCoroutine { cont ->
            var resumed = false
            val receiver = object : BroadcastReceiver() {
                override fun onReceive(ctx: Context?, intent: Intent?) {
                    if (resumed) return
                    resumed = true
                    try {
                        context.unregisterReceiver(this)
                    } catch (_: Exception) {
                    }
                    val success = intent?.getBooleanExtra(WifiManager.EXTRA_RESULTS_UPDATED, false) ?: false
                    val scanList = wifiManager.scanResults ?: emptyList()
                    val payload = JSONObject()
                    payload.put("networks", formatScanResults(scanList))
                    if (!success) {
                        payload.put(
                            "throttledNotice",
                            "Android Wi-Fi scan throttling (max 4 scans per 2 minutes) active; displaying latest cached OS scan results."
                        )
                    }
                    cont.resume(payload)
                }
            }

            val filter = IntentFilter(WifiManager.SCAN_RESULTS_AVAILABLE_ACTION)
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                context.registerReceiver(receiver, filter, Context.RECEIVER_NOT_EXPORTED)
            } else {
                @Suppress("DEPRECATION")
                context.registerReceiver(receiver, filter)
            }

            cont.invokeOnCancellation {
                try {
                    context.unregisterReceiver(receiver)
                } catch (_: Exception) {
                }
            }

            @Suppress("DEPRECATION")
            val started = wifiManager.startScan()
            if (!started && !resumed) {
                resumed = true
                try {
                    context.unregisterReceiver(receiver)
                } catch (_: Exception) {
                }
                val fallback = JSONObject()
                fallback.put("networks", formatScanResults(wifiManager.scanResults ?: emptyList()))
                fallback.put(
                    "throttledNotice",
                    "Android scan rate limit reached (4 scans / 2 min). Showing most recent OS scan buffer."
                )
                cont.resume(fallback)
            }
        }
    }

    private fun formatScanResults(results: List<ScanResult>): JSONArray {
        val arr = JSONArray()
        for (sr in results) {
            val ssid = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                sr.wifiSsid?.toString()?.removePrefix("\"")?.removeSuffix("\"") ?: ""
            } else {
                @Suppress("DEPRECATION")
                sr.SSID ?: ""
            }
            if (ssid.isBlank()) continue

            val caps = sr.capabilities ?: ""
            val isOpen = !caps.contains("WPA", ignoreCase = true) &&
                !caps.contains("WEP", ignoreCase = true) &&
                !caps.contains("EAP", ignoreCase = true) &&
                !caps.contains("SAE", ignoreCase = true)

            val obj = JSONObject()
            obj.put("ssid", ssid)
            obj.put("bssid", sr.BSSID ?: "")
            obj.put("levelDbm", sr.level)
            obj.put("frequencyMhz", sr.frequency)
            obj.put("capabilities", caps)
            obj.put("isOpen", isOpen)
            obj.put("timestampMs", System.currentTimeMillis())
            arr.put(obj)
        }
        return arr
    }
}
