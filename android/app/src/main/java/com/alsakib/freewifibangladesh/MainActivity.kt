package com.alsakib.freewifibangladesh

import android.Manifest
import android.annotation.SuppressLint
import android.content.pm.PackageManager
import android.os.Build
import android.os.Bundle
import android.webkit.GeolocationPermissions
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.ContextCompat
import androidx.webkit.WebViewAssetLoader
import com.alsakib.freewifibangladesh.wifi.WifiConnectorManager
import com.alsakib.freewifibangladesh.wifi.WifiScannerManager
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.launch
import org.json.JSONObject

class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView
    private lateinit var scannerManager: WifiScannerManager
    private lateinit var connectorManager: WifiConnectorManager
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Main)

    private val permissionLauncher = registerForActivityResult(
        ActivityResultContracts.RequestMultiplePermissions()
    ) { _ ->
        // Notify WebView of updated permission state
        webView.evaluateJavascript("window.dispatchEvent(new Event('fwb-permissions-updated'));", null)
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        scannerManager = WifiScannerManager(this)
        connectorManager = WifiConnectorManager(this)

        webView = WebView(this)
        setContentView(webView)

        val assetLoader = WebViewAssetLoader.Builder()
            .addPathHandler("/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()

        webView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            setGeolocationEnabled(true)
        }

        webView.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(
                view: WebView,
                request: WebResourceRequest
            ): WebResourceResponse? {
                return assetLoader.shouldInterceptRequest(request.url)
            }
        }

        webView.webChromeClient = object : WebChromeClient() {
            override fun onGeolocationPermissionsShowPrompt(
                origin: String?,
                callback: GeolocationPermissions.Callback?
            ) {
                callback?.invoke(origin, true, false)
            }
        }

        webView.addJavascriptInterface(AndroidBridge(), "FreeWifiAndroidNativeHost")

        webView.loadUrl("https://appassets.androidplatform.net/index.html")
    }

    fun requestAppPermissionsInternal() {
        val perms = mutableListOf(
            Manifest.permission.ACCESS_FINE_LOCATION,
            Manifest.permission.ACCESS_COARSE_LOCATION
        )
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            perms.add(Manifest.permission.NEARBY_WIFI_DEVICES)
            perms.add(Manifest.permission.POST_NOTIFICATIONS)
        }
        permissionLauncher.launch(perms.toTypedArray())
    }

    inner class AndroidBridge {
        @JavascriptInterface
        fun getPermissionStatusJson(): String {
            val locGranted = ContextCompat.checkSelfPermission(
                this@MainActivity,
                Manifest.permission.ACCESS_FINE_LOCATION
            ) == PackageManager.PERMISSION_GRANTED
            val nearbyGranted = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                ContextCompat.checkSelfPermission(
                    this@MainActivity,
                    Manifest.permission.NEARBY_WIFI_DEVICES
                ) == PackageManager.PERMISSION_GRANTED
            } else {
                true
            }
            val notifGranted = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                ContextCompat.checkSelfPermission(
                    this@MainActivity,
                    Manifest.permission.POST_NOTIFICATIONS
                ) == PackageManager.PERMISSION_GRANTED
            } else {
                true
            }
            return JSONObject().apply {
                put("platform", "android_native")
                put("locationPermission", if (locGranted) "granted" else "denied")
                put("locationServicesEnabled", scannerManager.isLocationServicesEnabled())
                put("nearbyWifiPermission", if (nearbyGranted) "granted" else "denied")
                put("notificationsPermission", if (notifGranted) "granted" else "denied")
                put("wifiEnabled", scannerManager.isWifiEnabled())
            }.toString()
        }

        @JavascriptInterface
        fun requestPermissions() {
            runOnUiThread { requestAppPermissionsInternal() }
        }

        @JavascriptInterface
        fun scanWifiBlocking(): String {
            var json = "{\"networks\":[]}"
            val latch = java.util.concurrent.CountDownLatch(1)
            scope.launch(Dispatchers.IO) {
                try {
                    json = scannerManager.scanNearbyNetworks().toString()
                } finally {
                    latch.countDown()
                }
            }
            latch.await()
            return json
        }

        @JavascriptInterface
        fun connectBlocking(ssid: String, securityType: String, password: String?): String {
            var json = "{\"phase\":\"failed\"}"
            val latch = java.util.concurrent.CountDownLatch(1)
            scope.launch(Dispatchers.IO) {
                try {
                    json = connectorManager.connectToNetwork(ssid, securityType, password).toString()
                } finally {
                    latch.countDown()
                }
            }
            latch.await()
            return json
        }

        @JavascriptInterface
        fun disconnect(): Boolean = connectorManager.disconnect()

        @JavascriptInterface
        fun openWifiSettings() = connectorManager.openWifiSettings()

        @JavascriptInterface
        fun openLocationSettings() = connectorManager.openLocationSettings()

        @JavascriptInterface
        fun openCaptivePortal(url: String?) = connectorManager.openCaptivePortal(url)
    }

    override fun onDestroy() {
        connectorManager.disconnect()
        scope.cancel()
        super.onDestroy()
    }
}
