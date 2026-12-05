package com.alsakib.freewifibangladesh.wifi

import android.content.Context
import android.content.Intent
import android.net.ConnectivityManager
import android.net.Network
import android.net.NetworkCapabilities
import android.net.NetworkRequest
import android.net.Uri
import android.net.wifi.WifiConfiguration
import android.net.wifi.WifiManager
import android.net.wifi.WifiNetworkSpecifier
import android.net.wifi.WifiNetworkSuggestion
import android.os.Build
import android.provider.Settings
import kotlinx.coroutines.suspendCancellableCoroutine
import org.json.JSONObject
import kotlin.coroutines.resume

class WifiConnectorManager(private val context: Context) {

    private val connectivityManager =
        context.getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager
    private val wifiManager =
        context.applicationContext.getSystemService(Context.WIFI_SERVICE) as WifiManager

    private var activeCallback: ConnectivityManager.NetworkCallback? = null

    suspend fun connectToNetwork(
        ssid: String,
        securityType: String,
        authorizedPassword: String?
    ): JSONObject {
        disconnect()

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            return connectAndroid10Plus(ssid, securityType, authorizedPassword)
        }
        return connectLegacy(ssid, securityType, authorizedPassword)
    }

    private suspend fun connectAndroid10Plus(
        ssid: String,
        securityType: String,
        authorizedPassword: String?
    ): JSONObject {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) {
            return JSONObject().put("phase", "failed")
        }

        // Register WifiNetworkSuggestion for seamless OS re-discovery of public hotspots
        val suggestionBuilder = WifiNetworkSuggestion.Builder().setSsid(ssid)
        if (securityType == "wpa2_authorized" && !authorizedPassword.isNullOrBlank()) {
            suggestionBuilder.setWpa2Passphrase(authorizedPassword)
        }
        wifiManager.addNetworkSuggestions(listOf(suggestionBuilder.build()))

        val specifierBuilder = WifiNetworkSpecifier.Builder().setSsid(ssid)
        if (securityType == "wpa2_authorized" && !authorizedPassword.isNullOrBlank()) {
            specifierBuilder.setWpa2Passphrase(authorizedPassword)
        }

        val request = NetworkRequest.Builder()
            .addTransportType(NetworkCapabilities.TRANSPORT_WIFI)
            .setNetworkSpecifier(specifierBuilder.build())
            .build()

        return suspendCancellableCoroutine { cont ->
            var completed = false
            val callback = object : ConnectivityManager.NetworkCallback() {
                override fun onAvailable(network: Network) {
                    connectivityManager.bindProcessToNetwork(network)
                    if (completed) return
                    completed = true
                    val caps = connectivityManager.getNetworkCapabilities(network)
                    val captivePortal =
                        caps?.hasCapability(NetworkCapabilities.NET_CAPABILITY_CAPTIVE_PORTAL) == true

                    val res = JSONObject()
                    res.put("ssid", ssid)
                    res.put("phase", if (captivePortal) "captive_portal_required" else "connected")
                    if (captivePortal) {
                        res.put("captivePortalUrl", "http://connectivitycheck.gstatic.com/generate_204")
                    }
                    cont.resume(res)
                }

                override fun onUnavailable() {
                    if (completed) return
                    completed = true
                    val res = JSONObject()
                    res.put("ssid", ssid)
                    res.put("phase", "failed")
                    res.put(
                        "errorMessage",
                        "User cancelled system approval or the hotspot is out of range."
                    )
                    cont.resume(res)
                }
            }

            activeCallback = callback
            connectivityManager.requestNetwork(request, callback, 25000)

            cont.invokeOnCancellation {
                disconnect()
            }
        }
    }

    @Suppress("DEPRECATION")
    private fun connectLegacy(
        ssid: String,
        securityType: String,
        authorizedPassword: String?
    ): JSONObject {
        val conf = WifiConfiguration().apply {
            SSID = "\"$ssid\""
            if (securityType == "wpa2_authorized" && !authorizedPassword.isNullOrBlank()) {
                preSharedKey = "\"$authorizedPassword\""
            } else {
                allowedKeyManagement.set(WifiConfiguration.KeyMgmt.NONE)
            }
        }
        val netId = wifiManager.addNetwork(conf)
        val ok = netId != -1 && wifiManager.enableNetwork(netId, true)
        return JSONObject().apply {
            put("ssid", ssid)
            put("phase", if (ok) "connected" else "failed")
            if (!ok) {
                put("errorMessage", "Unable to initiate Wi-Fi association on legacy API.")
            }
        }
    }

    fun disconnect(): Boolean {
        activeCallback?.let { cb ->
            try {
                connectivityManager.unregisterNetworkCallback(cb)
            } catch (_: Exception) {
            }
        }
        activeCallback = null
        connectivityManager.bindProcessToNetwork(null)
        return true
    }

    fun openWifiSettings() {
        val intent = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            Intent(Settings.Panel.ACTION_WIFI)
        } else {
            Intent(Settings.ACTION_WIFI_SETTINGS)
        }
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        context.startActivity(intent)
    }

    fun openLocationSettings() {
        val intent = Intent(Settings.ACTION_LOCATION_SOURCE_SETTINGS)
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        context.startActivity(intent)
    }

    fun openCaptivePortal(url: String?) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            val net = connectivityManager.boundNetworkForProcess ?: connectivityManager.activeNetwork
            if (net != null) {
                connectivityManager.startCaptivePortalApp(net)
                return
            }
        }
        val target = url ?: "http://connectivitycheck.gstatic.com/generate_204"
        val browserIntent = Intent(Intent.ACTION_VIEW, Uri.parse(target))
        browserIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        context.startActivity(browserIntent)
    }
}
