# Keep JavaScriptInterface methods for WebView bridge
-keepclassmembers class com.alsakib.freewifibangladesh.MainActivity$AndroidBridge {
    @android.webkit.JavascriptInterface <methods>;
}
-keepattributes JavascriptInterface
