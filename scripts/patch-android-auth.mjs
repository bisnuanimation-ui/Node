import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const androidManifestPath = path.resolve(root, 'android/app/src/main/AndroidManifest.xml');
const javaPackageDir = path.resolve(root, 'android/app/src/main/java/com/chromatypestudio/app');
const mainActivityPath = path.resolve(javaPackageDir, 'MainActivity.java');
const overlayServicePath = path.resolve(javaPackageDir, 'FloatingOverlayService.java');
const downloadHelperPath = path.resolve(javaPackageDir, 'GalleryDownloadHelper.java');
const jsBridgePath = path.resolve(javaPackageDir, 'ChromaTypeJsBridge.java');
const filePathsXmlPath = path.resolve(root, 'android/app/src/main/res/xml/file_paths.xml');

const filePathsXml = `<?xml version="1.0" encoding="utf-8"?>
<paths xmlns:android="http://schemas.android.com/apk/res/android">
    <external-path name="my_images" path="." />
    <external-files-path name="external_files" path="." />
    <files-path name="files" path="." />
    <cache-path name="shared_cache" path="." />
</paths>
`;

const updatedManifest = `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:tools="http://schemas.android.com/tools">

    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.SYSTEM_ALERT_WINDOW" />
    <uses-permission
        android:name="android.permission.PACKAGE_USAGE_STATS"
        tools:ignore="ProtectedPermissions" />
    <uses-permission
        android:name="android.permission.QUERY_ALL_PACKAGES"
        tools:ignore="QueryAllPackagesPermission" />
    <uses-permission android:name="android.permission.RECORD_AUDIO" />
    <uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />
    <uses-permission android:name="android.permission.READ_MEDIA_VIDEO" />
    <uses-permission android:name="android.permission.READ_MEDIA_IMAGES" />
    <uses-permission android:name="android.permission.READ_MEDIA_AUDIO" />
    <uses-permission
        android:name="android.permission.READ_EXTERNAL_STORAGE"
        android:maxSdkVersion="32" />
    <uses-permission
        android:name="android.permission.WRITE_EXTERNAL_STORAGE"
        android:maxSdkVersion="29" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_SPECIAL_USE" />
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />

    <queries>
        <intent>
            <action android:name="android.intent.action.TTS_SERVICE" />
        </intent>
        <intent>
            <action android:name="android.intent.action.MAIN" />
            <category android:name="android.intent.category.LAUNCHER" />
        </intent>
        <package android:name="com.lemon.lvoverseas" />
        <package android:name="com.capcut.editor" />
        <package android:name="com.camerasideas.instashot" />
        <package android:name="com.frontrow.vlog" />
        <package android:name="com.nexstreaming.app.kinemasterfree" />
        <package android:name="com.alightcreative.motion" />
        <package android:name="com.wondershare.filmorago" />
        <package android:name="com.videoeditorpro.android" />
    </queries>

    <application
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:supportsRtl="true"
        android:theme="@style/AppTheme"
        android:usesCleartextTraffic="true">

        <activity
            android:configChanges="orientation|keyboardHidden|keyboard|screenSize|locale|smallestScreenSize|screenLayout|uiMode|navigation|density"
            android:name=".MainActivity"
            android:label="@string/title_activity_main"
            android:theme="@style/AppTheme.NoActionBarLaunch"
            android:launchMode="singleTask"
            android:windowSoftInputMode="adjustResize"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <service
            android:name=".FloatingOverlayService"
            android:enabled="true"
            android:exported="false"
            android:foregroundServiceType="specialUse">
            <property
                android:name="android.app.PROPERTY_SPECIAL_USE_FGS_SUBTYPE"
                android:value="Floating studio mini window over connected video editing apps" />
        </service>

        <provider
            android:name="androidx.core.content.FileProvider"
            android:authorities="\${applicationId}.fileprovider"
            android:exported="false"
            android:grantUriPermissions="true">
            <meta-data
                android:name="android.support.FILE_PROVIDER_PATHS"
                android:resource="@xml/file_paths" />
        </provider>
    </application>
</manifest>
`;

const galleryDownloadHelperJava = `package com.chromatypestudio.app;

import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.media.MediaScannerConnection;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.os.Handler;
import android.os.Looper;
import android.provider.MediaStore;
import android.util.Base64;
import android.webkit.CookieManager;
import android.webkit.DownloadListener;
import android.webkit.URLUtil;
import android.webkit.WebView;
import android.widget.Toast;
import androidx.core.content.FileProvider;
import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.Arrays;
import java.util.Comparator;
import java.util.Locale;

public final class GalleryDownloadHelper {
    private static final Handler MAIN_HANDLER = new Handler(Looper.getMainLooper());
    private static final String MOBILE_UA =
        "Mozilla/5.0 (Linux; Android 14; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Mobile Safari/537.36";

    private GalleryDownloadHelper() {}

    public static void showToast(final Context ctx, final String msg, final boolean longToast) {
        MAIN_HANDLER.post(() -> Toast.makeText(
            ctx.getApplicationContext(),
            msg,
            longToast ? Toast.LENGTH_LONG : Toast.LENGTH_SHORT
        ).show());
    }

    public static String detectMimeFromUrl(String url, String fallbackMime) {
        if (url != null) {
            String clean = url.toLowerCase(Locale.US);
            int qIdx = clean.indexOf('?');
            if (qIdx >= 0) clean = clean.substring(0, qIdx);
            if (clean.endsWith(".mp4") || clean.endsWith(".m4v")) return "video/mp4";
            if (clean.endsWith(".webm")) return "video/webm";
            if (clean.endsWith(".mov")) return "video/quicktime";
            if (clean.endsWith(".mkv")) return "video/x-matroska";
            if (clean.endsWith(".mp3")) return "audio/mpeg";
            if (clean.endsWith(".m4a")) return "audio/mp4";
            if (clean.endsWith(".wav")) return "audio/wav";
            if (clean.endsWith(".ogg")) return "audio/ogg";
            if (clean.endsWith(".png")) return "image/png";
            if (clean.endsWith(".webp")) return "image/webp";
            if (clean.endsWith(".gif")) return "image/gif";
            if (clean.endsWith(".svg")) return "image/svg+xml";
            if (clean.endsWith(".jpg") || clean.endsWith(".jpeg")) return "image/jpeg";
            if (clean.endsWith(".pdf")) return "application/pdf";
            if (clean.endsWith(".zip")) return "application/zip";
            if (clean.endsWith(".apk")) return "application/vnd.android.package-archive";
        }
        return (fallbackMime != null && !fallbackMime.trim().isEmpty())
            ? fallbackMime.split(";")[0].trim()
            : "application/octet-stream";
    }

    public static String sanitizeFilename(String filename, String mimeType) {
        String ext = ".bin";
        if (mimeType != null) {
            String m = mimeType.toLowerCase(Locale.US);
            if (m.contains("webm")) ext = ".webm";
            else if (m.contains("quicktime")) ext = ".mov";
            else if (m.startsWith("video/")) ext = ".mp4";
            else if (m.contains("mpeg") || m.contains("mp3")) ext = ".mp3";
            else if (m.contains("wav")) ext = ".wav";
            else if (m.contains("ogg")) ext = ".ogg";
            else if (m.startsWith("audio/")) ext = ".m4a";
            else if (m.contains("png")) ext = ".png";
            else if (m.contains("webp")) ext = ".webp";
            else if (m.contains("gif")) ext = ".gif";
            else if (m.contains("svg")) ext = ".svg";
            else if (m.contains("jpeg") || m.contains("jpg") || m.startsWith("image/")) ext = ".jpg";
            else if (m.contains("pdf")) ext = ".pdf";
            else if (m.contains("zip")) ext = ".zip";
            else if (m.contains("android.package-archive")) ext = ".apk";
        }
        if (filename == null || filename.trim().isEmpty()) {
            return "chromatypestudio-" + System.currentTimeMillis() + ext;
        }
        String cleaned = filename.trim().replaceAll("[^a-zA-Z0-9._-]", "_");
        if (cleaned.length() > 72) {
            int dot = cleaned.lastIndexOf('.');
            String fExt = dot > 0 ? cleaned.substring(dot) : ext;
            cleaned = cleaned.substring(0, Math.min(56, cleaned.length())) + fExt;
        }
        if (!cleaned.contains(".")) {
            cleaned = cleaned + ext;
        }
        return cleaned;
    }

    public static boolean saveStreamToGallery(
        Context ctx,
        InputStream in,
        String filename,
        String mimeType
    ) {
        String safeMime = (mimeType == null || mimeType.trim().isEmpty())
            ? "application/octet-stream"
            : mimeType.split(";")[0].trim();
        String safeName = sanitizeFilename(filename, safeMime);
        byte[] buffer = new byte[16384];

        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                ContentResolver resolver = ctx.getContentResolver();
                ContentValues values = new ContentValues();
                values.put(MediaStore.MediaColumns.DISPLAY_NAME, safeName);
                values.put(MediaStore.MediaColumns.MIME_TYPE, safeMime);
                values.put(MediaStore.MediaColumns.IS_PENDING, 1);

                Uri collection;
                if (safeMime.startsWith("video/")) {
                    values.put(
                        MediaStore.MediaColumns.RELATIVE_PATH,
                        Environment.DIRECTORY_MOVIES + "/ChromaType"
                    );
                    collection = MediaStore.Video.Media.EXTERNAL_CONTENT_URI;
                } else if (safeMime.startsWith("image/")) {
                    values.put(
                        MediaStore.MediaColumns.RELATIVE_PATH,
                        Environment.DIRECTORY_PICTURES + "/ChromaType"
                    );
                    collection = MediaStore.Images.Media.EXTERNAL_CONTENT_URI;
                } else if (safeMime.startsWith("audio/")) {
                    values.put(
                        MediaStore.MediaColumns.RELATIVE_PATH,
                        Environment.DIRECTORY_MUSIC + "/ChromaType"
                    );
                    collection = MediaStore.Audio.Media.EXTERNAL_CONTENT_URI;
                } else {
                    values.put(
                        MediaStore.MediaColumns.RELATIVE_PATH,
                        Environment.DIRECTORY_DOWNLOADS + "/ChromaType"
                    );
                    collection = MediaStore.Downloads.EXTERNAL_CONTENT_URI;
                }

                Uri itemUri = resolver.insert(collection, values);
                if (itemUri == null) {
                    showToast(ctx, "ফোনে ফাইল তৈরি করা যায়নি", false);
                    return false;
                }

                try (OutputStream out = resolver.openOutputStream(itemUri)) {
                    if (out == null) {
                        resolver.delete(itemUri, null, null);
                        return false;
                    }
                    int read;
                    while ((read = in.read(buffer)) != -1) {
                        out.write(buffer, 0, read);
                    }
                    out.flush();
                }

                ContentValues doneValues = new ContentValues();
                doneValues.put(MediaStore.MediaColumns.IS_PENDING, 0);
                resolver.update(itemUri, doneValues, null, null);
            } else {
                String baseDirType = safeMime.startsWith("image/")
                    ? Environment.DIRECTORY_PICTURES
                    : safeMime.startsWith("video/")
                        ? Environment.DIRECTORY_MOVIES
                        : safeMime.startsWith("audio/")
                            ? Environment.DIRECTORY_MUSIC
                            : Environment.DIRECTORY_DOWNLOADS;
                File dir = new File(
                    Environment.getExternalStoragePublicDirectory(baseDirType),
                    "ChromaType"
                );
                if (!dir.exists()) {
                    dir.mkdirs();
                }
                File outFile = new File(dir, safeName);
                try (FileOutputStream fos = new FileOutputStream(outFile)) {
                    int read;
                    while ((read = in.read(buffer)) != -1) {
                        fos.write(buffer, 0, read);
                    }
                    fos.flush();
                }
                MediaScannerConnection.scanFile(
                    ctx.getApplicationContext(),
                    new String[] { outFile.getAbsolutePath() },
                    new String[] { safeMime },
                    null
                );
            }

            showToast(ctx, "ফোনে সেভ হয়েছে: " + safeName, true);
            return true;
        } catch (Exception e) {
            showToast(ctx, "সেভ করতে সমস্যা: " + e.getMessage(), false);
            return false;
        }
    }

    public static boolean saveBase64File(Context ctx, String base64Data, String filename, String mimeType) {
        try {
            String raw = base64Data == null ? "" : base64Data;
            int commaIdx = raw.indexOf(',');
            if (raw.startsWith("data:") && commaIdx >= 0) {
                raw = raw.substring(commaIdx + 1);
            }
            byte[] bytes = Base64.decode(raw, Base64.DEFAULT);
            try (ByteArrayInputStream bais = new ByteArrayInputStream(bytes)) {
                return saveStreamToGallery(ctx, bais, filename, mimeType);
            }
        } catch (Exception e) {
            showToast(ctx, "ফাইল ডিকোড করা যায়নি: " + e.getMessage(), false);
            return false;
        }
    }

    private static HttpURLConnection openFollowingRedirects(String targetUrl) throws Exception {
        String currentUrl = targetUrl;
        HttpURLConnection conn = null;
        for (int redirects = 0; redirects < 5; redirects++) {
            URL url = new URL(currentUrl);
            conn = (HttpURLConnection) url.openConnection();
            conn.setConnectTimeout(15000);
            conn.setReadTimeout(60000);
            conn.setInstanceFollowRedirects(false);
            conn.setRequestProperty("User-Agent", MOBILE_UA);
            String cookie = CookieManager.getInstance().getCookie(currentUrl);
            if (cookie != null && !cookie.isEmpty()) {
                conn.setRequestProperty("Cookie", cookie);
            }
            int code = conn.getResponseCode();
            if (code == HttpURLConnection.HTTP_MOVED_TEMP
                || code == HttpURLConnection.HTTP_MOVED_PERM
                || code == 307
                || code == 308) {
                String location = conn.getHeaderField("Location");
                conn.disconnect();
                if (location == null || location.trim().isEmpty()) break;
                currentUrl = new URL(url, location).toString();
                continue;
            }
            break;
        }
        return conn;
    }

    public static void downloadUrlAsync(
        final Context ctx,
        final String fileUrl,
        final String filename,
        final String mimeType
    ) {
        if (fileUrl == null || fileUrl.trim().isEmpty()) {
            return;
        }
        final String trimmedUrl = fileUrl.trim();
        if (trimmedUrl.startsWith("data:")) {
            new Thread(() -> saveBase64File(ctx, trimmedUrl, filename, mimeType)).start();
            return;
        }
        if (!trimmedUrl.startsWith("http://") && !trimmedUrl.startsWith("https://")) {
            return;
        }

        showToast(ctx, "ডাউনলোড শুরু হচ্ছে...", false);
        new Thread(() -> {
            HttpURLConnection conn = null;
            try {
                conn = openFollowingRedirects(trimmedUrl);
                if (conn == null || conn.getResponseCode() >= 400) {
                    showToast(ctx, "সার্ভার থেকে ফাইল পাওয়া যায়নি", false);
                    return;
                }

                String serverMime = conn.getContentType();
                String cleanServerMime = (serverMime != null && !serverMime.isEmpty())
                    ? serverMime.split(";")[0].trim()
                    : null;
                String resolvedMime = (mimeType != null && !mimeType.trim().isEmpty())
                    ? mimeType.split(";")[0].trim()
                    : detectMimeFromUrl(trimmedUrl, cleanServerMime);
                if ("application/octet-stream".equals(resolvedMime) && cleanServerMime != null) {
                    resolvedMime = cleanServerMime;
                }

                String resolvedName = filename;
                if (resolvedName == null || resolvedName.trim().isEmpty()) {
                    String disp = conn.getHeaderField("Content-Disposition");
                    resolvedName = URLUtil.guessFileName(trimmedUrl, disp, resolvedMime);
                }

                try (InputStream in = conn.getInputStream()) {
                    saveStreamToGallery(ctx, in, resolvedName, resolvedMime);
                }
            } catch (Exception e) {
                showToast(ctx, "ডাউনলোড ব্যর্থ: " + e.getMessage(), false);
            } finally {
                if (conn != null) {
                    conn.disconnect();
                }
            }
        }).start();
    }

    public static void shareTextLink(final Context ctx, final String urlOrText, final String title) {
        if (urlOrText == null || urlOrText.trim().isEmpty()) return;
        MAIN_HANDLER.post(() -> {
            try {
                Intent sendIntent = new Intent(Intent.ACTION_SEND);
                sendIntent.setType("text/plain");
                if (title != null && !title.trim().isEmpty()) {
                    sendIntent.putExtra(Intent.EXTRA_SUBJECT, title.trim());
                }
                sendIntent.putExtra(Intent.EXTRA_TEXT, urlOrText.trim());
                Intent chooser = Intent.createChooser(sendIntent, "শেয়ার করুন");
                chooser.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                ctx.startActivity(chooser);
            } catch (Exception e) {
                showToast(ctx, "শেয়ার করা যায়নি", false);
            }
        });
    }

    public static void shareUrlOrFileAsync(
        final Context ctx,
        final String fileUrl,
        final String filename,
        final String mimeType
    ) {
        if (fileUrl == null || fileUrl.trim().isEmpty()) return;
        final String trimmedUrl = fileUrl.trim();
        if (!trimmedUrl.startsWith("http://") && !trimmedUrl.startsWith("https://")) {
            shareTextLink(ctx, trimmedUrl, filename);
            return;
        }

        showToast(ctx, "শেয়ার করার জন্য ফাইল তৈরি হচ্ছে...", false);
        new Thread(() -> {
            HttpURLConnection conn = null;
            try {
                conn = openFollowingRedirects(trimmedUrl);
                if (conn == null || conn.getResponseCode() >= 400) {
                    shareTextLink(ctx, trimmedUrl, filename);
                    return;
                }

                long contentLength = conn.getContentLengthLong();
                if (contentLength > 35L * 1024L * 1024L) {
                    shareTextLink(ctx, trimmedUrl, filename);
                    return;
                }

                String serverMime = conn.getContentType();
                String cleanServerMime = (serverMime != null && !serverMime.isEmpty())
                    ? serverMime.split(";")[0].trim()
                    : null;
                String resolvedMime = (mimeType != null && !mimeType.trim().isEmpty())
                    ? mimeType.split(";")[0].trim()
                    : detectMimeFromUrl(trimmedUrl, cleanServerMime);
                if (resolvedMime.startsWith("text/html")) {
                    shareTextLink(ctx, trimmedUrl, filename);
                    return;
                }

                String resolvedName = (filename != null && !filename.trim().isEmpty())
                    ? sanitizeFilename(filename, resolvedMime)
                    : sanitizeFilename(
                        URLUtil.guessFileName(trimmedUrl, conn.getHeaderField("Content-Disposition"), resolvedMime),
                        resolvedMime
                    );

                File shareDir = new File(ctx.getCacheDir(), "shared");
                if (!shareDir.exists()) shareDir.mkdirs();
                File[] oldFiles = shareDir.listFiles();
                if (oldFiles != null && oldFiles.length > 5) {
                    Arrays.sort(oldFiles, Comparator.comparingLong(File::lastModified));
                    for (int i = 0; i < oldFiles.length - 4; i++) {
                        oldFiles[i].delete();
                    }
                }

                File outFile = new File(shareDir, resolvedName);
                long totalBytes = 0;
                byte[] buffer = new byte[16384];
                try (InputStream in = conn.getInputStream();
                     FileOutputStream fos = new FileOutputStream(outFile)) {
                    int read;
                    while ((read = in.read(buffer)) != -1) {
                        totalBytes += read;
                        if (totalBytes > 35L * 1024L * 1024L) {
                            throw new IllegalStateException("too_large");
                        }
                        fos.write(buffer, 0, read);
                    }
                    fos.flush();
                }

                final Uri contentUri = FileProvider.getUriForFile(
                    ctx.getApplicationContext(),
                    ctx.getPackageName() + ".fileprovider",
                    outFile
                );
                final String finalMime = resolvedMime;
                MAIN_HANDLER.post(() -> {
                    try {
                        Intent shareIntent = new Intent(Intent.ACTION_SEND);
                        shareIntent.setType(finalMime);
                        shareIntent.putExtra(Intent.EXTRA_STREAM, contentUri);
                        shareIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                        Intent chooser = Intent.createChooser(shareIntent, "শেয়ার করুন");
                        chooser.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                        ctx.startActivity(chooser);
                    } catch (Exception ex) {
                        shareTextLink(ctx, trimmedUrl, resolvedName);
                    }
                });
            } catch (Exception e) {
                shareTextLink(ctx, trimmedUrl, filename);
            } finally {
                if (conn != null) conn.disconnect();
            }
        }).start();
    }

    public static void attachWebViewDownloadListener(final Context ctx, WebView webView) {
        webView.setDownloadListener(new DownloadListener() {
            @Override
            public void onDownloadStart(
                String url,
                String userAgent,
                String contentDisposition,
                String mimetype,
                long contentLength
            ) {
                String guessed = URLUtil.guessFileName(url, contentDisposition, mimetype);
                downloadUrlAsync(ctx, url, guessed, mimetype);
            }
        });
    }
}
`;

const chromaTypeJsBridgeJava = `package com.chromatypestudio.app;

import android.app.Activity;
import android.app.ActivityManager;
import android.app.AlertDialog;
import android.app.AppOpsManager;
import android.app.Dialog;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.Process;
import android.provider.Settings;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;
import android.util.Base64;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.KeyEvent;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.CookieManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;
import java.io.BufferedReader;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import org.json.JSONArray;
import org.json.JSONObject;

public class ChromaTypeJsBridge {
    public static final String PREFS_NAME = "ChromaTypePrefs";
    public static final String KEY_CONNECTED_APPS = "connected_apps_json";
    public static final String KEY_ONLY_WHEN_CONNECTED = "overlay_only_when_connected";
    public static final String KEY_OVERLAY_PAUSED = "overlay_paused";

    public static final String UNIVERSAL_MEDIA_SCAN_JS =
        "(function(){var u=[];var seen={};function add(s){if(!s||typeof s!=='string')return;if(s.indexOf('//')===0)s=location.protocol+s;if(s.indexOf('http')!==0)return;if(!seen[s]){seen[s]=1;u.push(s);}}" +
        "document.querySelectorAll('video,audio,source').forEach(function(el){add(el.currentSrc||el.src||el.getAttribute('data-src'));});" +
        "document.querySelectorAll('img').forEach(function(el){add(el.currentSrc||el.src||el.getAttribute('data-src')||el.getAttribute('data-original'));});" +
        "document.querySelectorAll('a[href]').forEach(function(a){var h=a.href||'';if(a.hasAttribute('download')||/[.](mp4|webm|mov|m4v|mkv|mp3|m4a|wav|ogg|jpg|jpeg|png|webp|gif|pdf|zip|rar|7z|apk|docx?)([?]|$)/i.test(h)){add(h);}});" +
        "return JSON.stringify(u.slice(0,30));})();";

    private static final Set<String> KNOWN_VIDEO_EDITORS = new HashSet<>(Arrays.asList(
        "com.lemon.lvoverseas",
        "com.capcut.editor",
        "com.camerasideas.instashot",
        "com.frontrow.vlog",
        "com.nexstreaming.app.kinemasterfree",
        "com.alightcreative.motion",
        "com.wondershare.filmorago",
        "com.videoeditorpro.android",
        "com.cyberlink.powerdirector.DRA140225_01",
        "com.zhiliaoapp.musically",
        "com.instagram.android"
    ));

    private final Context context;
    private final WebView targetWebView;
    private TextToSpeech ttsEngine = null;
    private volatile boolean ttsReady = false;
    private volatile boolean modelDownloadCancelRequested = false;
    private final Map<String, File> pendingTtsWavFiles = Collections.synchronizedMap(new HashMap<>());

    public ChromaTypeJsBridge(Context context) {
        this(context, null);
    }

    public ChromaTypeJsBridge(Context context, WebView webView) {
        this.context = context;
        this.targetWebView = webView;
    }

    private void startNewTaskActivity(Intent intent) {
        if (!(context instanceof Activity)) {
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        }
        context.startActivity(intent);
    }

    @JavascriptInterface
    public boolean isNativeAndroid() {
        return true;
    }

    @JavascriptInterface
    public boolean hasOverlayPermission() {
        return Settings.canDrawOverlays(context);
    }

    @JavascriptInterface
    public void openOverlaySettings() {
        Intent intent = new Intent(
            Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
            Uri.parse("package:" + context.getPackageName())
        );
        startNewTaskActivity(intent);
    }

    @JavascriptInterface
    public boolean hasUsageStatsPermission() {
        return checkUsageStatsPermission(context);
    }

    public static boolean checkUsageStatsPermission(Context ctx) {
        try {
            AppOpsManager appOps = (AppOpsManager) ctx.getSystemService(Context.APP_OPS_SERVICE);
            if (appOps == null) return false;
            int mode;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                mode = appOps.unsafeCheckOpNoThrow(
                    AppOpsManager.OPSTR_GET_USAGE_STATS,
                    Process.myUid(),
                    ctx.getPackageName()
                );
            } else {
                mode = appOps.checkOpNoThrow(
                    AppOpsManager.OPSTR_GET_USAGE_STATS,
                    Process.myUid(),
                    ctx.getPackageName()
                );
            }
            return mode == AppOpsManager.MODE_ALLOWED;
        } catch (Exception e) {
            return false;
        }
    }

    @JavascriptInterface
    public void openUsageStatsSettings() {
        Intent intent = new Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS);
        try {
            intent.setData(Uri.parse("package:" + context.getPackageName()));
        } catch (Exception ignored) {
        }
        startNewTaskActivity(intent);
    }

    public static String getDefaultConnectedJson() {
        return new JSONArray(Arrays.asList(
            "com.lemon.lvoverseas",
            "com.capcut.editor",
            "com.nexstreaming.app.kinemasterfree",
            "com.camerasideas.instashot",
            "com.frontrow.vlog",
            "com.alightcreative.motion"
        )).toString();
    }

    @JavascriptInterface
    public String getInstalledAppsJson() {
        try {
            SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
            String connectedRaw = prefs.getString(KEY_CONNECTED_APPS, getDefaultConnectedJson());
            Set<String> connectedSet = new HashSet<>();
            JSONArray arr = new JSONArray(connectedRaw);
            for (int i = 0; i < arr.length(); i++) {
                connectedSet.add(arr.optString(i));
            }

            PackageManager pm = context.getPackageManager();
            Intent mainIntent = new Intent(Intent.ACTION_MAIN, null);
            mainIntent.addCategory(Intent.CATEGORY_LAUNCHER);
            List<ResolveInfo> resolved = pm.queryIntentActivities(mainIntent, 0);

            String selfPkg = context.getPackageName();
            Set<String> seen = new HashSet<>();
            List<JSONObject> items = new ArrayList<>();

            for (ResolveInfo ri : resolved) {
                if (ri.activityInfo == null) continue;
                String pkg = ri.activityInfo.packageName;
                if (pkg == null || pkg.equals(selfPkg) || seen.contains(pkg)) continue;
                if ("com.android.settings".equals(pkg) || "com.android.stk".equals(pkg) || "com.google.android.gms".equals(pkg)) continue;
                seen.add(pkg);

                boolean isKnownEditor = KNOWN_VIDEO_EDITORS.contains(pkg);

                CharSequence labelCs = ri.loadLabel(pm);
                String appName = labelCs != null ? labelCs.toString() : pkg;

                JSONObject obj = new JSONObject();
                obj.put("packageName", pkg);
                obj.put("appName", appName);
                obj.put("isKnownEditor", isKnownEditor);
                obj.put("isConnected", connectedSet.contains(pkg));
                items.add(obj);
            }

            Collections.sort(items, (a, b) -> {
                boolean ac = a.optBoolean("isConnected");
                boolean bc = b.optBoolean("isConnected");
                if (ac != bc) return ac ? -1 : 1;
                boolean ak = a.optBoolean("isKnownEditor");
                boolean bk = b.optBoolean("isKnownEditor");
                if (ak != bk) return ak ? -1 : 1;
                return a.optString("appName").compareToIgnoreCase(b.optString("appName"));
            });

            JSONArray out = new JSONArray();
            for (JSONObject item : items) {
                out.put(item);
            }
            return out.toString();
        } catch (Exception e) {
            return "[]";
        }
    }

    @JavascriptInterface
    public String getOverlayConfigJson() {
        try {
            SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
            JSONObject obj = new JSONObject();
            obj.put("connectedPackages", new JSONArray(prefs.getString(KEY_CONNECTED_APPS, getDefaultConnectedJson())));
            obj.put("onlyWhenConnected", prefs.getBoolean(KEY_ONLY_WHEN_CONNECTED, true));
            obj.put("paused", prefs.getBoolean(KEY_OVERLAY_PAUSED, false));
            obj.put("hasOverlay", hasOverlayPermission());
            obj.put("hasUsageStats", hasUsageStatsPermission());
            return obj.toString();
        } catch (Exception e) {
            return "{}";
        }
    }

    @JavascriptInterface
    public void setConnectedAppsJson(String packagesJson, boolean onlyWhenConnected, boolean paused) {
        try {
            JSONArray parsed = new JSONArray(packagesJson == null ? "[]" : packagesJson);
            SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
            prefs.edit()
                .putString(KEY_CONNECTED_APPS, parsed.toString())
                .putBoolean(KEY_ONLY_WHEN_CONNECTED, onlyWhenConnected)
                .putBoolean(KEY_OVERLAY_PAUSED, paused)
                .apply();

            if (Settings.canDrawOverlays(context)) {
                Intent refreshIntent = new Intent(context, FloatingOverlayService.class);
                refreshIntent.setAction(FloatingOverlayService.ACTION_REFRESH_CONFIG);
                context.startForegroundService(refreshIntent);
            }
        } catch (Exception ignored) {
        }
    }

    @JavascriptInterface
    public void startFloatingService() {
        if (!Settings.canDrawOverlays(context)) {
            openOverlaySettings();
            return;
        }
        Intent intent = new Intent(context, FloatingOverlayService.class);
        intent.setAction(FloatingOverlayService.ACTION_REFRESH_CONFIG);
        context.startForegroundService(intent);
    }

    @JavascriptInterface
    public void openMiniWindowNow() {
        if (!Settings.canDrawOverlays(context)) {
            openOverlaySettings();
            return;
        }
        Intent intent = new Intent(context, FloatingOverlayService.class);
        intent.setAction(FloatingOverlayService.ACTION_OPEN_MINI);
        context.startForegroundService(intent);
    }

    @JavascriptInterface
    public boolean launchAppByPackage(String packageName) {
        if (packageName == null || packageName.trim().isEmpty()) return false;
        String pkg = packageName.trim();
        try {
            if (Settings.canDrawOverlays(context)) {
                Intent svc = new Intent(context, FloatingOverlayService.class);
                svc.setAction(FloatingOverlayService.ACTION_REFRESH_CONFIG);
                context.startForegroundService(svc);
            }
            PackageManager pm = context.getPackageManager();
            Intent launchIntent = pm.getLaunchIntentForPackage(pkg);
            if (launchIntent == null) return false;
            launchIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            context.startActivity(launchIntent);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    @JavascriptInterface
    public void stopFloatingService() {
        Intent intent = new Intent(context, FloatingOverlayService.class);
        context.stopService(intent);
    }

    @JavascriptInterface
    public boolean canBrowseInOverlay() {
        return (context instanceof FloatingOverlayService) || (context instanceof Activity);
    }

    public static void configureFastBrowserWebSettings(WebView webView) {
        WebSettings ws = webView.getSettings();
        ws.setJavaScriptEnabled(true);
        ws.setDomStorageEnabled(true);
        ws.setDatabaseEnabled(true);
        ws.setUseWideViewPort(true);
        ws.setLoadWithOverviewMode(true);
        ws.setMediaPlaybackRequiresUserGesture(false);
        ws.setMixedContentMode(WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE);
        ws.setCacheMode(WebSettings.LOAD_DEFAULT);
        ws.setBuiltInZoomControls(true);
        ws.setDisplayZoomControls(false);
        String ua = ws.getUserAgentString();
        if (ua != null && ua.contains("; wv")) {
            ws.setUserAgentString(ua.replace("; wv", ""));
        }
    }

    public static boolean handleExternalOrSchemeUrl(Context ctx, String targetUrl) {
        if (targetUrl == null) return false;
        if (targetUrl.startsWith("http://") || targetUrl.startsWith("https://")) {
            return false;
        }
        try {
            Intent intent;
            if (targetUrl.startsWith("intent://")) {
                intent = Intent.parseUri(targetUrl, Intent.URI_INTENT_SCHEME);
            } else {
                intent = new Intent(Intent.ACTION_VIEW, Uri.parse(targetUrl));
            }
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            ctx.startActivity(intent);
            return true;
        } catch (Exception ignored) {
            return true;
        }
    }

    @JavascriptInterface
    public void openInAppBrowser(final String targetUrl) {
        if (targetUrl == null || targetUrl.trim().isEmpty()) return;
        final String url = targetUrl.trim();
        new Handler(Looper.getMainLooper()).post(() -> {
            if (context instanceof FloatingOverlayService) {
                ((FloatingOverlayService) context).browseUrlInMiniWindow(url);
                return;
            }
            if (!(context instanceof Activity)) return;
            Activity act = (Activity) context;
            if (act.isFinishing() || act.isDestroyed()) return;

            Dialog browserDialog = new Dialog(act, android.R.style.Theme_Black_NoTitleBar_Fullscreen);
            FrameLayout outerFrame = new FrameLayout(act);
            outerFrame.setBackgroundColor(Color.parseColor("#07090D"));

            LinearLayout rootLayout = new LinearLayout(act);
            rootLayout.setOrientation(LinearLayout.VERTICAL);
            rootLayout.setBackgroundColor(Color.parseColor("#07090D"));

            LinearLayout topBar = new LinearLayout(act);
            topBar.setOrientation(LinearLayout.HORIZONTAL);
            topBar.setGravity(Gravity.CENTER_VERTICAL);
            int pad = Math.round(TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, 10, act.getResources().getDisplayMetrics()));
            topBar.setPadding(pad, pad, pad, pad);
            topBar.setBackgroundColor(Color.parseColor("#11151F"));

            WebView webView = new WebView(act);
            configureFastBrowserWebSettings(webView);
            CookieManager.getInstance().setAcceptCookie(true);
            CookieManager.getInstance().setAcceptThirdPartyCookies(webView, true);
            GalleryDownloadHelper.attachWebViewDownloadListener(act, webView);

            ProgressBar progressBar = new ProgressBar(act, null, android.R.attr.progressBarStyleHorizontal);
            progressBar.setMax(100);
            progressBar.setIndeterminate(false);
            if (progressBar.getProgressDrawable() != null) {
                progressBar.getProgressDrawable().setColorFilter(Color.parseColor("#FF5733"), android.graphics.PorterDuff.Mode.SRC_IN);
            }

            TextView backBtn = new TextView(act);
            backBtn.setText("←");
            backBtn.setTextColor(Color.WHITE);
            backBtn.setTextSize(TypedValue.COMPLEX_UNIT_SP, 18);
            backBtn.setPadding(pad, 0, pad, 0);
            backBtn.setOnClickListener(v -> {
                if (webView.canGoBack()) webView.goBack();
                else browserDialog.dismiss();
            });
            topBar.addView(backBtn);

            TextView urlLabel = new TextView(act);
            urlLabel.setText(url);
            urlLabel.setTextColor(Color.parseColor("#CBD5E1"));
            urlLabel.setTextSize(TypedValue.COMPLEX_UNIT_SP, 12);
            urlLabel.setSingleLine(true);
            topBar.addView(urlLabel, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));

            TextView sharePageBtn = new TextView(act);
            sharePageBtn.setText("↗");
            sharePageBtn.setTextColor(Color.parseColor("#60A5FA"));
            sharePageBtn.setTextSize(TypedValue.COMPLEX_UNIT_SP, 17);
            sharePageBtn.setPadding(pad, 0, pad, 0);
            sharePageBtn.setOnClickListener(v -> {
                String current = webView.getUrl() != null ? webView.getUrl() : url;
                GalleryDownloadHelper.shareTextLink(act, current, webView.getTitle());
            });
            topBar.addView(sharePageBtn);

            TextView grabMediaBtn = new TextView(act);
            grabMediaBtn.setText("⬇");
            grabMediaBtn.setTextColor(Color.parseColor("#34D399"));
            grabMediaBtn.setTextSize(TypedValue.COMPLEX_UNIT_SP, 16);
            grabMediaBtn.setPadding(pad, 0, pad, 0);
            grabMediaBtn.setOnClickListener(v -> {
                webView.evaluateJavascript(UNIVERSAL_MEDIA_SCAN_JS, rawJson -> {
                    try {
                        String cleaned = rawJson;
                        if (cleaned != null && cleaned.length() >= 2 && cleaned.charAt(0) == 34 && cleaned.charAt(cleaned.length() - 1) == 34) {
                            cleaned = new org.json.JSONTokener(cleaned).nextValue().toString();
                        }
                        JSONArray arr = new JSONArray(cleaned == null ? "[]" : cleaned);
                        if (arr.length() == 0) {
                            GalleryDownloadHelper.showToast(act, "এই পেজে ছবি/ভিডিও/ফাইল পাওয়া যায়নি", false);
                            return;
                        }
                        String[] labels = new String[arr.length()];
                        final String[] urls = new String[arr.length()];
                        for (int i = 0; i < arr.length(); i++) {
                            urls[i] = arr.getString(i);
                            String tail = urls[i].substring(urls[i].lastIndexOf('/') + 1);
                            if (tail.contains("?")) tail = tail.substring(0, tail.indexOf('?'));
                            labels[i] = (i + 1) + ". " + (tail.isEmpty() ? urls[i] : tail);
                        }
                        new AlertDialog.Builder(act)
                            .setTitle("ডাউনলোড বা শেয়ার করুন")
                            .setItems(labels, (d, idx) -> {
                                String chosen = urls[idx];
                                String mime = GalleryDownloadHelper.detectMimeFromUrl(chosen, null);
                                new AlertDialog.Builder(act)
                                    .setTitle(labels[idx])
                                    .setItems(
                                        new String[] { "ফোনে ডাউনলোড করুন", "অন্য অ্যাপে শেয়ার করুন" },
                                        (d2, actionIdx) -> {
                                            if (actionIdx == 0) {
                                                GalleryDownloadHelper.downloadUrlAsync(act, chosen, null, mime);
                                            } else {
                                                GalleryDownloadHelper.shareUrlOrFileAsync(act, chosen, null, mime);
                                            }
                                        }
                                    )
                                    .setNegativeButton("বাতিল", null)
                                    .show();
                            })
                            .setNegativeButton("বন্ধ করুন", null)
                            .show();
                    } catch (Exception e) {
                        GalleryDownloadHelper.showToast(act, "মিডিয়া স্ক্যান করা যায়নি", false);
                    }
                });
            });
            topBar.addView(grabMediaBtn);

            TextView closeBtn = new TextView(act);
            closeBtn.setText("✕");
            closeBtn.setTextColor(Color.parseColor("#FF5733"));
            closeBtn.setTextSize(TypedValue.COMPLEX_UNIT_SP, 16);
            closeBtn.setPadding(pad, 0, pad, 0);
            closeBtn.setOnClickListener(v -> browserDialog.dismiss());
            topBar.addView(closeBtn);

            final FrameLayout fullscreenHolder = new FrameLayout(act);
            fullscreenHolder.setBackgroundColor(Color.BLACK);
            fullscreenHolder.setVisibility(View.GONE);
            final WebChromeClient.CustomViewCallback[] customCallback = new WebChromeClient.CustomViewCallback[1];

            webView.setWebChromeClient(new WebChromeClient() {
                @Override
                public void onProgressChanged(WebView view, int newProgress) {
                    progressBar.setProgress(newProgress);
                    progressBar.setVisibility(newProgress >= 100 ? View.GONE : View.VISIBLE);
                }

                @Override
                public void onShowCustomView(View view, CustomViewCallback callback) {
                    fullscreenHolder.removeAllViews();
                    fullscreenHolder.addView(view, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
                    fullscreenHolder.setVisibility(View.VISIBLE);
                    customCallback[0] = callback;
                }

                @Override
                public void onHideCustomView() {
                    fullscreenHolder.removeAllViews();
                    fullscreenHolder.setVisibility(View.GONE);
                    if (customCallback[0] != null) {
                        customCallback[0].onCustomViewHidden();
                        customCallback[0] = null;
                    }
                }
            });

            webView.setWebViewClient(new WebViewClient() {
                @Override
                public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                    String target = request != null && request.getUrl() != null ? request.getUrl().toString() : "";
                    return handleExternalOrSchemeUrl(act, target);
                }

                @Override
                public void onPageFinished(WebView view, String loadedUrl) {
                    if (loadedUrl != null) urlLabel.setText(loadedUrl);
                    progressBar.setVisibility(View.GONE);
                }
            });

            webView.setOnLongClickListener(v -> {
                WebView.HitTestResult hit = webView.getHitTestResult();
                if (hit != null && hit.getExtra() != null &&
                    (hit.getType() == WebView.HitTestResult.IMAGE_TYPE ||
                     hit.getType() == WebView.HitTestResult.SRC_IMAGE_ANCHOR_TYPE ||
                     hit.getType() == WebView.HitTestResult.SRC_ANCHOR_TYPE)) {
                    String hitUrl = hit.getExtra();
                    String mime = GalleryDownloadHelper.detectMimeFromUrl(hitUrl, hit.getType() == WebView.HitTestResult.IMAGE_TYPE ? "image/jpeg" : null);
                    new AlertDialog.Builder(act)
                        .setTitle("ফাইল / মিডিয়া")
                        .setItems(
                            new String[] { "ডাউনলোড করুন", "শেয়ার করুন" },
                            (d, idx) -> {
                                if (idx == 0) GalleryDownloadHelper.downloadUrlAsync(act, hitUrl, null, mime);
                                else GalleryDownloadHelper.shareUrlOrFileAsync(act, hitUrl, null, mime);
                            }
                        )
                        .setNegativeButton("বাতিল", null)
                        .show();
                    return true;
                }
                return false;
            });

            browserDialog.setOnKeyListener((d, keyCode, event) -> {
                if (keyCode == KeyEvent.KEYCODE_BACK && event.getAction() == KeyEvent.ACTION_UP) {
                    if (fullscreenHolder.getVisibility() == View.VISIBLE && customCallback[0] != null) {
                        customCallback[0].onCustomViewHidden();
                        return true;
                    }
                    if (webView.canGoBack()) {
                        webView.goBack();
                        return true;
                    }
                }
                return false;
            });

            webView.loadUrl(url);
            rootLayout.addView(topBar, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
            int pbHeight = Math.round(TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, 3, act.getResources().getDisplayMetrics()));
            rootLayout.addView(progressBar, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, pbHeight));
            rootLayout.addView(webView, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f));

            outerFrame.addView(rootLayout, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
            outerFrame.addView(fullscreenHolder, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

            browserDialog.setContentView(outerFrame);
            browserDialog.setOnDismissListener(d -> webView.destroy());
            browserDialog.show();
        });
    }

    @JavascriptInterface
    public String requestRemoteApi(String method, String pathAndQuery, String jsonBody) {
        HttpURLConnection conn = null;
        try {
            String safePath = (pathAndQuery == null || pathAndQuery.isEmpty()) ? "/api/health" : pathAndQuery;
            if (!safePath.startsWith("/")) {
                safePath = "/" + safePath;
            }
            URL url = new URL("https://chromatype-studio-2.ai.studio" + safePath);
            conn = (HttpURLConnection) url.openConnection();
            String safeMethod = "POST".equalsIgnoreCase(method) ? "POST" : "GET";
            conn.setRequestMethod(safeMethod);
            conn.setConnectTimeout(12000);
            conn.setReadTimeout(25000);
            conn.setRequestProperty("Accept", "application/json");
            if ("POST".equals(safeMethod)) {
                conn.setDoOutput(true);
                conn.setRequestProperty("Content-Type", "application/json; charset=UTF-8");
                byte[] bytes = (jsonBody == null ? "{}" : jsonBody).getBytes(StandardCharsets.UTF_8);
                try (OutputStream os = conn.getOutputStream()) {
                    os.write(bytes);
                }
            }
            int code = conn.getResponseCode();
            InputStream stream = (code >= 200 && code < 400) ? conn.getInputStream() : conn.getErrorStream();
            StringBuilder sb = new StringBuilder();
            if (stream != null) {
                try (BufferedReader br = new BufferedReader(new InputStreamReader(stream, StandardCharsets.UTF_8))) {
                    String line;
                    while ((line = br.readLine()) != null) {
                        sb.append(line).append((char) 10);
                    }
                }
            }
            JSONObject out = new JSONObject();
            out.put("status", code);
            out.put("contentType", conn.getContentType() != null ? conn.getContentType() : "application/json");
            out.put("body", sb.toString());
            return out.toString();
        } catch (Exception e) {
            try {
                JSONObject err = new JSONObject();
                err.put("status", 0);
                err.put("contentType", "application/json");
                err.put("body", "");
                err.put("error", e.getMessage() != null ? e.getMessage() : "network_error");
                return err.toString();
            } catch (Exception ignored) {
                return "{}";
            }
        } finally {
            if (conn != null) {
                conn.disconnect();
            }
        }
    }

    @JavascriptInterface
    public boolean saveBase64File(String base64Data, String filename, String mimeType) {
        return GalleryDownloadHelper.saveBase64File(context, base64Data, filename, mimeType);
    }

    @JavascriptInterface
    public boolean downloadUrlToGallery(String fileUrl, String filename, String mimeType) {
        GalleryDownloadHelper.downloadUrlAsync(context, fileUrl, filename, mimeType);
        return true;
    }

    @JavascriptInterface
    public void shareMediaUrl(String fileUrl, String filename, String mimeType) {
        GalleryDownloadHelper.shareUrlOrFileAsync(context, fileUrl, filename, mimeType);
    }

    private Voice selectBestOfflineVoice(String safeLang) {
        if (ttsEngine == null || !ttsReady) return null;
        try {
            Set<Voice> voices = ttsEngine.getVoices();
            if (voices == null || voices.isEmpty()) return null;
            String wantFull = safeLang.toLowerCase(Locale.US);
            String wantPrefix = wantFull.contains("-") ? wantFull.substring(0, wantFull.indexOf('-')) : wantFull;
            Voice best = null;
            int bestScore = -1;
            for (Voice v : voices) {
                if (v == null || v.getLocale() == null) continue;
                String vTag = v.getLocale().toLanguageTag().toLowerCase(Locale.US);
                String vLang = v.getLocale().getLanguage().toLowerCase(Locale.US);
                if (!vTag.startsWith(wantPrefix) && !vLang.equals(wantPrefix)) continue;

                int score = 0;
                if (!v.isNetworkConnectionRequired()) score += 60;
                if (vTag.equals(wantFull)) score += 25;
                if (v.getQuality() >= Voice.QUALITY_VERY_HIGH) score += 45;
                else if (v.getQuality() >= Voice.QUALITY_HIGH) score += 32;
                else if (v.getQuality() >= Voice.QUALITY_NORMAL) score += 18;
                String vName = v.getName() != null ? v.getName().toLowerCase(Locale.US) : "";
                if (vName.contains("neural") || vName.contains("natural") || vName.contains("wavenet")) score += 20;
                if (vName.contains("google") || vName.contains("-x-") || vName.contains("local")) score += 12;

                if (score > bestScore) {
                    bestScore = score;
                    best = v;
                }
            }
            if (best != null) {
                ttsEngine.setVoice(best);
            }
            return best;
        } catch (Exception ignored) {
            return null;
        }
    }

    private void dispatchJsCallback(String jsCall) {
        if (targetWebView == null) return;
        new Handler(Looper.getMainLooper()).post(() -> {
            try {
                targetWebView.evaluateJavascript(jsCall, null);
            } catch (Exception ignored) {
            }
        });
    }

    private void ensureTtsInitialized(Runnable onReady) {
        if (ttsEngine != null && ttsReady) {
            onReady.run();
            return;
        }
        if (ttsEngine == null) {
            ttsReady = false;
            ttsEngine = new TextToSpeech(context.getApplicationContext(), status -> {
                if (status == TextToSpeech.SUCCESS) {
                    ttsReady = true;
                    ttsEngine.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                        @Override
                        public void onStart(String utteranceId) {}

                        @Override
                        public void onDone(String utteranceId) {
                            File wavFile = pendingTtsWavFiles.remove(utteranceId);
                            if (wavFile != null && wavFile.exists()) {
                                new Thread(() -> {
                                    try (FileInputStream fis = new FileInputStream(wavFile);
                                         ByteArrayOutputStream bos = new ByteArrayOutputStream()) {
                                        byte[] buf = new byte[16384];
                                        int n;
                                        while ((n = fis.read(buf)) != -1) {
                                            bos.write(buf, 0, n);
                                        }
                                        String b64 = Base64.encodeToString(bos.toByteArray(), Base64.NO_WRAP);
                                        dispatchJsCallback(
                                            "window.__onChromaTtsWavReady && window.__onChromaTtsWavReady("
                                                + JSONObject.quote(utteranceId) + ","
                                                + JSONObject.quote(b64) + ");"
                                        );
                                    } catch (Exception e) {
                                        dispatchJsCallback(
                                            "window.__onChromaTtsWavError && window.__onChromaTtsWavError("
                                                + JSONObject.quote(utteranceId) + ");"
                                        );
                                    } finally {
                                        try { wavFile.delete(); } catch (Exception ignored) {}
                                    }
                                }).start();
                            }
                        }

                        @Override
                        public void onError(String utteranceId) {
                            File wavFile = pendingTtsWavFiles.remove(utteranceId);
                            if (wavFile != null) {
                                try { wavFile.delete(); } catch (Exception ignored) {}
                            }
                            dispatchJsCallback(
                                "window.__onChromaTtsWavError && window.__onChromaTtsWavError("
                                    + JSONObject.quote(utteranceId) + ");"
                            );
                        }
                    });
                    onReady.run();
                }
            });
        }
    }

    private String configureLanguageAndBestVoice(
        String langTag,
        String preferredVoiceName,
        float pitch,
        float rate
    ) {
        String safeLang = (langTag == null || langTag.trim().isEmpty()) ? "bn-BD" : langTag.trim();
        Locale targetLocale = Locale.forLanguageTag(safeLang);
        int langAvail = ttsEngine.setLanguage(targetLocale);
        if (langAvail == TextToSpeech.LANG_MISSING_DATA || langAvail == TextToSpeech.LANG_NOT_SUPPORTED) {
            if (safeLang.startsWith("bn")) {
                int fallbackBn = ttsEngine.setLanguage(Locale.forLanguageTag("bn-IN"));
                if (fallbackBn == TextToSpeech.LANG_MISSING_DATA || fallbackBn == TextToSpeech.LANG_NOT_SUPPORTED) {
                    ttsEngine.setLanguage(Locale.US);
                }
            } else if (safeLang.startsWith("hi")) {
                int fallbackHi = ttsEngine.setLanguage(Locale.forLanguageTag("hi-IN"));
                if (fallbackHi == TextToSpeech.LANG_MISSING_DATA || fallbackHi == TextToSpeech.LANG_NOT_SUPPORTED) {
                    ttsEngine.setLanguage(Locale.US);
                }
            } else {
                ttsEngine.setLanguage(Locale.US);
            }
        }
        boolean matchedSpecific = false;
        if (preferredVoiceName != null && !preferredVoiceName.trim().isEmpty()) {
            try {
                Set<Voice> voices = ttsEngine.getVoices();
                if (voices != null) {
                    for (Voice v : voices) {
                        if (v != null && preferredVoiceName.trim().equals(v.getName())) {
                            ttsEngine.setVoice(v);
                            matchedSpecific = true;
                            break;
                        }
                    }
                }
            } catch (Exception ignored) {
            }
        }
        if (!matchedSpecific) {
            selectBestOfflineVoice(safeLang);
        }
        ttsEngine.setPitch(Math.max(0.5f, Math.min(2.0f, pitch)));
        ttsEngine.setSpeechRate(Math.max(0.5f, Math.min(2.0f, rate)));
        return safeLang;
    }

    private void speakWithEngine(
        String cleanText,
        String langTag,
        String voiceName,
        float pitch,
        float rate,
        float volume
    ) {
        if (ttsEngine == null || !ttsReady) return;
        try {
            configureLanguageAndBestVoice(langTag, voiceName, pitch, rate);
            Bundle params = new Bundle();
            params.putFloat(TextToSpeech.Engine.KEY_PARAM_VOLUME, Math.max(0f, Math.min(1f, volume)));
            ttsEngine.speak(cleanText, TextToSpeech.QUEUE_FLUSH, params, "ct_tts_" + System.currentTimeMillis());
        } catch (Exception ignored) {
        }
    }

    @JavascriptInterface
    public boolean speakOfflineTts(
        String text,
        String langTag,
        float pitch,
        float rate,
        float volume
    ) {
        return speakOfflineTtsWithVoice(text, "", langTag, pitch, rate, volume);
    }

    @JavascriptInterface
    public boolean speakOfflineTtsWithVoice(
        String text,
        String voiceName,
        String langTag,
        float pitch,
        float rate,
        float volume
    ) {
        final String cleanText = text == null ? "" : text.trim();
        if (cleanText.isEmpty()) return false;
        new Handler(Looper.getMainLooper()).post(() -> {
            try {
                ensureTtsInitialized(() -> speakWithEngine(cleanText, langTag, voiceName, pitch, rate, volume));
            } catch (Exception ignored) {
            }
        });
        return true;
    }

    @JavascriptInterface
    public boolean synthesizeOfflineTtsToWav(
        String text,
        String langTag,
        float pitch,
        float rate,
        String requestId
    ) {
        return synthesizeOfflineTtsWithVoiceToWav(text, "", langTag, pitch, rate, requestId);
    }

    @JavascriptInterface
    public boolean synthesizeOfflineTtsWithVoiceToWav(
        String text,
        String voiceName,
        String langTag,
        float pitch,
        float rate,
        String requestId
    ) {
        final String cleanText = text == null ? "" : text.trim();
        final String safeId = (requestId == null || requestId.trim().isEmpty())
            ? ("tts_wav_" + System.currentTimeMillis())
            : requestId.trim();
        if (cleanText.isEmpty()) return false;
        new Handler(Looper.getMainLooper()).post(() -> {
            try {
                ensureTtsInitialized(() -> {
                    try {
                        configureLanguageAndBestVoice(langTag, voiceName, pitch, rate);
                        File outFile = new File(context.getCacheDir(), safeId + ".wav");
                        if (outFile.exists()) outFile.delete();
                        pendingTtsWavFiles.put(safeId, outFile);
                        Bundle params = new Bundle();
                        int rc = ttsEngine.synthesizeToFile(cleanText, params, outFile, safeId);
                        if (rc != TextToSpeech.SUCCESS) {
                            pendingTtsWavFiles.remove(safeId);
                            dispatchJsCallback(
                                "window.__onChromaTtsWavError && window.__onChromaTtsWavError("
                                    + JSONObject.quote(safeId) + ");"
                            );
                        }
                    } catch (Exception e) {
                        pendingTtsWavFiles.remove(safeId);
                        dispatchJsCallback(
                            "window.__onChromaTtsWavError && window.__onChromaTtsWavError("
                                + JSONObject.quote(safeId) + ");"
                        );
                    }
                });
            } catch (Exception ignored) {
            }
        });
        return true;
    }

    @JavascriptInterface
    public String getBestVoiceModelInfo(String langTag) {
        try {
            if (ttsEngine == null || !ttsReady) {
                return "Android Neural Offline TTS";
            }
            Voice v = selectBestOfflineVoice((langTag == null || langTag.isEmpty()) ? "bn-BD" : langTag);
            if (v != null) {
                String mode = v.isNetworkConnectionRequired() ? "Online" : "Offline";
                return v.getLocale().toLanguageTag() + " · " + v.getName() + " (" + mode + ")";
            }
        } catch (Exception ignored) {
        }
        return "Android Offline TTS";
    }

    @JavascriptInterface
    public String listOfflineVoiceModelsJson() {
        try {
            if (ttsEngine == null) {
                new Handler(Looper.getMainLooper()).post(() -> ensureTtsInitialized(() -> {}));
                return "[]";
            }
            if (!ttsReady) return "[]";
            Set<Voice> voices = ttsEngine.getVoices();
            if (voices == null) return "[]";
            JSONArray out = new JSONArray();
            for (Voice v : voices) {
                if (v == null || v.getLocale() == null) continue;
                String tag = v.getLocale().toLanguageTag();
                String low = tag.toLowerCase(Locale.US);
                if (!low.startsWith("bn") && !low.startsWith("en") && !low.startsWith("hi")) continue;
                JSONObject obj = new JSONObject();
                obj.put("name", v.getName());
                obj.put("lang", tag);
                obj.put("quality", v.getQuality());
                obj.put("offline", !v.isNetworkConnectionRequired());
                out.put(obj);
            }
            return out.toString();
        } catch (Exception e) {
            return "[]";
        }
    }

    @JavascriptInterface
    public boolean openVoiceModelDownloader() {
        try {
            Intent installIntent = new Intent(TextToSpeech.Engine.ACTION_INSTALL_TTS_DATA);
            startNewTaskActivity(installIntent);
            return true;
        } catch (Exception e) {
            try {
                Intent ttsSettings = new Intent("com.android.settings.TTS_SETTINGS");
                startNewTaskActivity(ttsSettings);
                return true;
            } catch (Exception ignored) {
                return false;
            }
        }
    }

    private HttpURLConnection openModelConnection(String urlStr) throws Exception {
        String current = urlStr;
        for (int i = 0; i < 6; i++) {
            URL url = new URL(current);
            HttpURLConnection conn = (HttpURLConnection) url.openConnection();
            conn.setConnectTimeout(20000);
            conn.setReadTimeout(60000);
            conn.setInstanceFollowRedirects(false);
            conn.setRequestProperty("User-Agent", "ChromaTypeStudio-Android/1.0");
            int code = conn.getResponseCode();
            if (code == HttpURLConnection.HTTP_MOVED_TEMP
                || code == HttpURLConnection.HTTP_MOVED_PERM
                || code == 307
                || code == 308) {
                String loc = conn.getHeaderField("Location");
                conn.disconnect();
                if (loc == null || loc.isEmpty()) break;
                current = new URL(url, loc).toString();
                continue;
            }
            return conn;
        }
        return null;
    }

    private long downloadSingleFileWithProgress(
        String fileUrl,
        File destFile,
        String modelId,
        boolean emitProgress
    ) throws Exception {
        HttpURLConnection conn = null;
        File partFile = new File(destFile.getParentFile(), destFile.getName() + ".part");
        try {
            conn = openModelConnection(fileUrl);
            if (conn == null || conn.getResponseCode() >= 400) {
                throw new Exception("HTTP " + (conn != null ? conn.getResponseCode() : 0));
            }
            long totalBytes = conn.getContentLengthLong();
            if (totalBytes > 0 && destFile.getParentFile() != null) {
                long usable = destFile.getParentFile().getUsableSpace();
                if (totalBytes + (64L * 1024L * 1024L) > usable) {
                    long neededMb = (totalBytes / (1024L * 1024L)) + 64L;
                    long freeMb = usable / (1024L * 1024L);
                    throw new Exception("Insufficient phone storage: needs " + neededMb + " MB free (available: " + freeMb + " MB)");
                }
            }
            long written = 0;
            long lastEmit = 0;
            byte[] buf = new byte[32768];
            try (InputStream in = conn.getInputStream();
                 FileOutputStream fos = new FileOutputStream(partFile)) {
                int read;
                while ((read = in.read(buf)) != -1) {
                    if (modelDownloadCancelRequested) {
                        throw new Exception("Download canceled");
                    }
                    fos.write(buf, 0, read);
                    written += read;
                    if (emitProgress && (written - lastEmit > 262144 || (totalBytes > 0 && written == totalBytes))) {
                        lastEmit = written;
                        int pct = totalBytes > 0 ? (int) Math.min(99, (written * 100L) / totalBytes) : 50;
                        dispatchJsCallback(
                            "window.__onChromaModelDownloadProgress && window.__onChromaModelDownloadProgress("
                                + JSONObject.quote(modelId) + "," + pct + "," + written + "," + totalBytes + ");"
                        );
                    }
                }
                fos.flush();
            }
            if (destFile.exists()) destFile.delete();
            if (!partFile.renameTo(destFile)) {
                throw new Exception("Rename failed");
            }
            return written;
        } finally {
            if (partFile.exists()) {
                try { partFile.delete(); } catch (Exception ignored) {}
            }
            if (conn != null) conn.disconnect();
        }
    }

    @JavascriptInterface
    public void cancelPiperModelDownload() {
        modelDownloadCancelRequested = true;
    }

    @JavascriptInterface
    public boolean downloadPiperModelFiles(
        String modelId,
        String onnxUrl,
        String configUrl,
        String onnxFilename,
        String configFilename
    ) {
        if (onnxUrl == null || onnxFilename == null || onnxFilename.trim().isEmpty()) {
            return false;
        }
        modelDownloadCancelRequested = false;
        final String safeOnnx = onnxFilename.replaceAll("[^a-zA-Z0-9._-]", "_");
        final String safeCfg = (configFilename == null || configFilename.trim().isEmpty())
            ? (safeOnnx + ".json")
            : configFilename.replaceAll("[^a-zA-Z0-9._-]", "_");
        new Thread(() -> {
            try {
                File dir = new File(context.getFilesDir(), "piper_models");
                if (!dir.exists()) dir.mkdirs();
                if (configUrl != null && !configUrl.trim().isEmpty()) {
                    downloadSingleFileWithProgress(configUrl.trim(), new File(dir, safeCfg), modelId, false);
                }
                long onnxBytes = downloadSingleFileWithProgress(onnxUrl.trim(), new File(dir, safeOnnx), modelId, true);
                dispatchJsCallback(
                    "window.__onChromaModelDownloadDone && window.__onChromaModelDownloadDone("
                        + JSONObject.quote(modelId) + ","
                        + JSONObject.quote(safeOnnx) + ","
                        + onnxBytes + ");"
                );
            } catch (Exception e) {
                dispatchJsCallback(
                    "window.__onChromaModelDownloadError && window.__onChromaModelDownloadError("
                        + JSONObject.quote(modelId) + ","
                        + JSONObject.quote(e.getMessage() != null ? e.getMessage() : "download_error") + ");"
                );
            }
        }).start();
        return true;
    }

    @JavascriptInterface
    public String listLocalPiperModelsJson() {
        try {
            File dir = new File(context.getFilesDir(), "piper_models");
            if (!dir.exists() || !dir.isDirectory()) return "[]";
            File[] files = dir.listFiles();
            if (files == null) return "[]";
            JSONArray arr = new JSONArray();
            for (File f : files) {
                if (f.isFile() && (f.getName().endsWith(".onnx") || f.getName().endsWith(".pth"))) {
                    JSONObject obj = new JSONObject();
                    obj.put("filename", f.getName());
                    obj.put("sizeBytes", f.length());
                    arr.put(obj);
                }
            }
            return arr.toString();
        } catch (Exception e) {
            return "[]";
        }
    }

    @JavascriptInterface
    public boolean deleteLocalPiperModel(String onnxFilename, String configFilename) {
        try {
            File dir = new File(context.getFilesDir(), "piper_models");
            boolean ok = false;
            if (onnxFilename != null && !onnxFilename.isEmpty()) {
                File f = new File(dir, onnxFilename.replaceAll("[^a-zA-Z0-9._-]", "_"));
                if (f.exists()) ok = f.delete();
            }
            if (configFilename != null && !configFilename.isEmpty()) {
                File c = new File(dir, configFilename.replaceAll("[^a-zA-Z0-9._-]", "_"));
                if (c.exists()) c.delete();
            }
            return ok;
        } catch (Exception e) {
            return false;
        }
    }

    @JavascriptInterface
    public String getDeviceHardwareCapabilitiesJson() {
        try {
            JSONObject obj = new JSONObject();
            obj.put("cpuCores", Runtime.getRuntime().availableProcessors());
            String abi = (Build.SUPPORTED_ABIS != null && Build.SUPPORTED_ABIS.length > 0)
                ? Build.SUPPORTED_ABIS[0]
                : "arm64-v8a";
            obj.put("abi", abi);
            obj.put("nnapiAvailable", Build.VERSION.SDK_INT >= Build.VERSION_CODES.P);
            obj.put("sdkInt", Build.VERSION.SDK_INT);

            ActivityManager am = (ActivityManager) context.getSystemService(Context.ACTIVITY_SERVICE);
            if (am != null) {
                ActivityManager.MemoryInfo mi = new ActivityManager.MemoryInfo();
                am.getMemoryInfo(mi);
                obj.put("totalRamMb", Math.round(mi.totalMem / (1024.0 * 1024.0)));
                obj.put("availRamMb", Math.round(mi.availMem / (1024.0 * 1024.0)));
            }
            File dir = context.getFilesDir();
            if (dir != null) {
                obj.put("freeStorageMb", Math.round(dir.getUsableSpace() / (1024.0 * 1024.0)));
            }
            return obj.toString();
        } catch (Exception e) {
            return "{}";
        }
    }

    @JavascriptInterface
    public void stopOfflineTts() {
        new Handler(Looper.getMainLooper()).post(() -> {
            try {
                if (ttsEngine != null) {
                    ttsEngine.stop();
                }
            } catch (Exception ignored) {
            }
        });
    }
}
`;

const floatingOverlayServiceJava = `package com.chromatypestudio.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.app.usage.UsageEvents;
import android.app.usage.UsageStats;
import android.app.usage.UsageStatsManager;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ServiceInfo;
import android.graphics.Color;
import android.graphics.PixelFormat;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.provider.Settings;
import android.util.DisplayMetrics;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.MotionEvent;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.CookieManager;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.ScrollView;
import android.widget.TextView;
import java.io.InputStream;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import org.json.JSONArray;

public class FloatingOverlayService extends Service {
    private static final String CHANNEL_ID = "chromatypestudio_overlay_channel";
    private static final int NOTIFICATION_ID = 1001;
    private static final String MINI_STUDIO_URL = "https://localhost/?mini=1";
    private static final String KEY_MINI_WIDTH = "mini_width_px";
    private static final String KEY_MINI_HEIGHT = "mini_height_px";
    private static final String KEY_MINI_X = "mini_pos_x";
    private static final String KEY_MINI_Y = "mini_pos_y";

    public static final String ACTION_REFRESH_CONFIG = "com.chromatypestudio.app.ACTION_REFRESH_CONFIG";
    public static final String ACTION_OPEN_MINI = "com.chromatypestudio.app.ACTION_OPEN_MINI";

    private WindowManager windowManager;
    private View orbView;
    private TextView orbTextView;
    private GradientDrawable orbBackground;
    private WindowManager.LayoutParams orbParams;

    private LinearLayout miniWindowView;
    private WebView miniWebView;
    private LinearLayout miniBrowserContainer;
    private WebView miniBrowserWebView;
    private TextView miniBrowserUrlLabel;
    private ProgressBar miniBrowserProgress;
    private ScrollView miniMediaScroll;
    private LinearLayout miniMediaList;
    private TextView miniStatusLabel;
    private WindowManager.LayoutParams miniParams;
    private boolean miniExpanded = false;
    private boolean miniLargerSize = false;

    private final Handler monitorHandler = new Handler(Looper.getMainLooper());
    private final Set<String> connectedPackages = new HashSet<>();
    private boolean onlyWhenConnected = true;
    private boolean paused = false;
    private String lastForegroundPackage = "";
    private boolean isConnectedAppActive = false;

    private final Runnable monitorRunnable = new Runnable() {
        @Override
        public void run() {
            pollForegroundApp();
            monitorHandler.postDelayed(this, 1200);
        }
    };

    @Override
    public void onCreate() {
        super.onCreate();
        startAsForegroundService();
        loadConfig();
        windowManager = (WindowManager) getSystemService(WINDOW_SERVICE);
        if (Settings.canDrawOverlays(this)) {
            createFloatingOrb();
            updateOrbVisibilityAndStyle();
        }
        monitorHandler.postDelayed(monitorRunnable, 800);
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        loadConfig();
        if (orbView == null && Settings.canDrawOverlays(this)) {
            createFloatingOrb();
        }
        updateOrbVisibilityAndStyle();

        if (intent != null && ACTION_OPEN_MINI.equals(intent.getAction())) {
            openMiniWindow();
        }
        return START_STICKY;
    }

    private void loadConfig() {
        SharedPreferences prefs = getSharedPreferences(ChromaTypeJsBridge.PREFS_NAME, MODE_PRIVATE);
        onlyWhenConnected = prefs.getBoolean(ChromaTypeJsBridge.KEY_ONLY_WHEN_CONNECTED, true);
        paused = prefs.getBoolean(ChromaTypeJsBridge.KEY_OVERLAY_PAUSED, false);
        connectedPackages.clear();
        try {
            JSONArray arr = new JSONArray(prefs.getString(ChromaTypeJsBridge.KEY_CONNECTED_APPS, ChromaTypeJsBridge.getDefaultConnectedJson()));
            for (int i = 0; i < arr.length(); i++) {
                String pkg = arr.optString(i, "").trim();
                if (!pkg.isEmpty()) {
                    connectedPackages.add(pkg);
                }
            }
        } catch (Exception ignored) {
        }
    }

    private void pollForegroundApp() {
        if (!ChromaTypeJsBridge.checkUsageStatsPermission(this)) {
            return;
        }
        try {
            UsageStatsManager usm = (UsageStatsManager) getSystemService(Context.USAGE_STATS_SERVICE);
            if (usm == null) return;

            long now = System.currentTimeMillis();
            String detectedPkg = "";
            UsageEvents events = usm.queryEvents(now - 6000, now);
            UsageEvents.Event event = new UsageEvents.Event();
            long latestTs = 0;
            while (events != null && events.hasNextEvent()) {
                events.getNextEvent(event);
                int type = event.getEventType();
                if (type == UsageEvents.Event.ACTIVITY_RESUMED || type == UsageEvents.Event.MOVE_TO_FOREGROUND) {
                    if (event.getTimeStamp() >= latestTs && event.getPackageName() != null) {
                        latestTs = event.getTimeStamp();
                        detectedPkg = event.getPackageName();
                    }
                }
            }

            if (detectedPkg.isEmpty()) {
                List<UsageStats> stats = usm.queryUsageStats(UsageStatsManager.INTERVAL_DAILY, now - 15000, now);
                if (stats != null) {
                    long recentTime = 0;
                    for (UsageStats s : stats) {
                        if (s.getLastTimeUsed() > recentTime) {
                            recentTime = s.getLastTimeUsed();
                            detectedPkg = s.getPackageName();
                        }
                    }
                }
            }

            if (!detectedPkg.isEmpty()) {
                lastForegroundPackage = detectedPkg;
            }
            isConnectedAppActive = !lastForegroundPackage.isEmpty() && connectedPackages.contains(lastForegroundPackage);
            updateOrbVisibilityAndStyle();
        } catch (Exception ignored) {
        }
    }

    private void updateOrbVisibilityAndStyle() {
        if (orbView == null || orbBackground == null) return;

        boolean shouldHide = paused || miniExpanded;
        if (!shouldHide && onlyWhenConnected) {
            // Show floating CT badge ONLY when a connected editor app (e.g. CapCut, KineMaster) is active
            if (!isConnectedAppActive) {
                shouldHide = true;
            }
        }

        orbView.setVisibility(shouldHide ? View.GONE : View.VISIBLE);

        int strokeColor = isConnectedAppActive ? Color.parseColor("#00E5FF") : Color.parseColor("#FF5733");
        orbBackground.setStroke(dp(2), strokeColor);
        if (orbTextView != null) {
            orbTextView.setTextColor(isConnectedAppActive ? Color.parseColor("#00E5FF") : Color.WHITE);
        }
        if (miniStatusLabel != null) {
            miniStatusLabel.setText(isConnectedAppActive ? "Connected" : "Mini");
            miniStatusLabel.setTextColor(
                isConnectedAppActive ? Color.parseColor("#34D399") : Color.parseColor("#9DA7B3")
            );
        }
    }

    private void startAsForegroundService() {
        NotificationManager manager = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        if (manager != null) {
            NotificationChannel channel = new NotificationChannel(
                CHANNEL_ID,
                "ChromaType Floating Studio",
                NotificationManager.IMPORTANCE_LOW
            );
            channel.setDescription("Floating mini-window over connected apps");
            manager.createNotificationChannel(channel);
        }

        Intent openIntent = new Intent(this, FloatingOverlayService.class);
        openIntent.setAction(ACTION_OPEN_MINI);
        PendingIntent pendingIntent = PendingIntent.getService(
            this,
            0,
            openIntent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        Notification notification = new Notification.Builder(this, CHANNEL_ID)
            .setContentTitle("ChromaType Mini Studio")
            .setContentText("ভাসমান মিনি-উইন্ডো চালু আছে — ট্যাপ করুন")
            .setSmallIcon(android.R.drawable.ic_media_play)
            .setContentIntent(pendingIntent)
            .setOngoing(true)
            .build();

        if (Build.VERSION.SDK_INT >= 34) {
            startForeground(
                NOTIFICATION_ID,
                notification,
                ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE
            );
        } else {
            startForeground(NOTIFICATION_ID, notification);
        }
    }

    private int dp(int value) {
        return Math.round(
            TypedValue.applyDimension(
                TypedValue.COMPLEX_UNIT_DIP,
                value,
                getResources().getDisplayMetrics()
            )
        );
    }

    private void createFloatingOrb() {
        if (!Settings.canDrawOverlays(this) || windowManager == null || orbView != null) {
            return;
        }

        TextView orb = new TextView(this);
        orb.setText("CT");
        orb.setTextColor(Color.WHITE);
        orb.setTextSize(TypedValue.COMPLEX_UNIT_SP, 13);
        orb.setTypeface(Typeface.DEFAULT_BOLD);
        orb.setGravity(Gravity.CENTER);

        orbBackground = new GradientDrawable();
        orbBackground.setShape(GradientDrawable.OVAL);
        orbBackground.setColor(Color.parseColor("#EE0B0E14"));
        orbBackground.setStroke(dp(2), Color.parseColor("#FF5733"));
        orb.setBackground(orbBackground);
        orb.setElevation(dp(10));

        int size = dp(48);
        orbParams = new WindowManager.LayoutParams(
            size,
            size,
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE,
            PixelFormat.TRANSLUCENT
        );
        orbParams.gravity = Gravity.TOP | Gravity.START;
        orbParams.x = dp(16);
        orbParams.y = dp(180);

        orb.setOnTouchListener(new View.OnTouchListener() {
            private int initialX;
            private int initialY;
            private float initialTouchX;
            private float initialTouchY;
            private boolean moved;

            @Override
            public boolean onTouch(View v, MotionEvent event) {
                switch (event.getAction()) {
                    case MotionEvent.ACTION_DOWN:
                        initialX = orbParams.x;
                        initialY = orbParams.y;
                        initialTouchX = event.getRawX();
                        initialTouchY = event.getRawY();
                        moved = false;
                        return true;
                    case MotionEvent.ACTION_MOVE:
                        int dx = Math.round(event.getRawX() - initialTouchX);
                        int dy = Math.round(event.getRawY() - initialTouchY);
                        if (Math.abs(dx) > 10 || Math.abs(dy) > 10) {
                            moved = true;
                        }
                        orbParams.x = initialX + dx;
                        orbParams.y = initialY + dy;
                        if (windowManager != null && orbView != null) {
                            windowManager.updateViewLayout(orbView, orbParams);
                        }
                        return true;
                    case MotionEvent.ACTION_UP:
                        if (!moved) {
                            openMiniWindow();
                        }
                        return true;
                    default:
                        return false;
                }
            }
        });

        orbTextView = orb;
        orbView = orb;
        windowManager.addView(orbView, orbParams);
    }

    private void openMiniWindow() {
        if (!Settings.canDrawOverlays(this) || windowManager == null) {
            return;
        }
        if (miniWindowView == null) {
            createMiniWindow();
        }
        miniExpanded = true;
        miniWindowView.setVisibility(View.VISIBLE);
        updateOrbVisibilityAndStyle();
    }

    private void minimizeMiniWindow() {
        miniExpanded = false;
        if (miniWindowView != null) {
            miniWindowView.setVisibility(View.GONE);
        }
        updateOrbVisibilityAndStyle();
    }

    private void createMiniWindow() {
        DisplayMetrics dm = getResources().getDisplayMetrics();
        SharedPreferences prefs = getSharedPreferences(ChromaTypeJsBridge.PREFS_NAME, MODE_PRIVATE);
        int defaultW = Math.min(dp(316), Math.round(dm.widthPixels * 0.88f));
        int defaultH = Math.min(dp(450), Math.round(dm.heightPixels * 0.66f));
        int minW = dp(220);
        int maxW = Math.max(minW, dm.widthPixels - dp(10));
        int minH = dp(250);
        int maxH = Math.max(minH, dm.heightPixels - dp(68));
        int widthPx = Math.max(minW, Math.min(maxW, prefs.getInt(KEY_MINI_WIDTH, defaultW)));
        int heightPx = Math.max(minH, Math.min(maxH, prefs.getInt(KEY_MINI_HEIGHT, defaultH)));

        miniWindowView = new LinearLayout(this);
        miniWindowView.setOrientation(LinearLayout.VERTICAL);

        GradientDrawable cardBg = new GradientDrawable();
        cardBg.setCornerRadius(dp(18));
        cardBg.setColor(Color.parseColor("#F50B0E14"));
        cardBg.setStroke(dp(1), Color.parseColor("#33FFFFFF"));
        miniWindowView.setBackground(cardBg);
        miniWindowView.setElevation(dp(14));
        miniWindowView.setClipToOutline(true);

        // Draggable Top Handle Bar
        LinearLayout headerBar = new LinearLayout(this);
        headerBar.setOrientation(LinearLayout.HORIZONTAL);
        headerBar.setGravity(Gravity.CENTER_VERTICAL);
        headerBar.setPadding(dp(12), dp(6), dp(8), dp(6));
        headerBar.setBackgroundColor(Color.parseColor("#FF141822"));
        LinearLayout.LayoutParams headerLp = new LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT,
            dp(40)
        );

        TextView titleView = new TextView(this);
        titleView.setText("ChromaType");
        titleView.setTextColor(Color.WHITE);
        titleView.setTextSize(TypedValue.COMPLEX_UNIT_SP, 12);
        titleView.setTypeface(Typeface.DEFAULT_BOLD);
        headerBar.addView(titleView);

        miniStatusLabel = new TextView(this);
        miniStatusLabel.setText(isConnectedAppActive ? "Connected" : "Mini");
        miniStatusLabel.setTextColor(
            isConnectedAppActive ? Color.parseColor("#34D399") : Color.parseColor("#9DA7B3")
        );
        miniStatusLabel.setTextSize(TypedValue.COMPLEX_UNIT_SP, 10);
        miniStatusLabel.setPadding(dp(6), 0, 0, 0);
        LinearLayout.LayoutParams statusLp = new LinearLayout.LayoutParams(
            0,
            ViewGroup.LayoutParams.WRAP_CONTENT,
            1f
        );
        headerBar.addView(miniStatusLabel, statusLp);

        TextView resizeBtn = createHeaderIconBtn("⤢", Color.parseColor("#CBD5E1"));
        resizeBtn.setOnClickListener(v -> toggleMiniSize());
        headerBar.addView(resizeBtn);

        TextView fullBtn = createHeaderIconBtn("↗", Color.parseColor("#FF5733"));
        fullBtn.setOnClickListener(v -> {
            minimizeMiniWindow();
            Intent launchIntent = new Intent(FloatingOverlayService.this, MainActivity.class);
            launchIntent.addFlags(
                Intent.FLAG_ACTIVITY_NEW_TASK |
                Intent.FLAG_ACTIVITY_REORDER_TO_FRONT |
                Intent.FLAG_ACTIVITY_SINGLE_TOP
            );
            startActivity(launchIntent);
        });
        headerBar.addView(fullBtn);

        TextView minBtn = createHeaderIconBtn("—", Color.WHITE);
        minBtn.setOnClickListener(v -> minimizeMiniWindow());
        headerBar.addView(minBtn);

        miniWindowView.addView(headerBar, headerLp);

        miniWebView = new WebView(this);
        WebSettings ws = miniWebView.getSettings();
        ws.setJavaScriptEnabled(true);
        ws.setDomStorageEnabled(true);
        ws.setJavaScriptCanOpenWindowsAutomatically(true);
        ws.setUseWideViewPort(true);
        ws.setLoadWithOverviewMode(true);
        String miniUa = ws.getUserAgentString();
        if (miniUa != null && miniUa.contains("; wv")) {
            ws.setUserAgentString(miniUa.replace("; wv", ""));
        }
        CookieManager.getInstance().setAcceptCookie(true);
        CookieManager.getInstance().setAcceptThirdPartyCookies(miniWebView, true);

        miniWebView.addJavascriptInterface(new ChromaTypeJsBridge(this), "AndroidNativeBridge");
        GalleryDownloadHelper.attachWebViewDownloadListener(this, miniWebView);
        miniWebView.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri uri = request != null ? request.getUrl() : null;
                if (uri != null && "localhost".equalsIgnoreCase(uri.getHost())) {
                    String reqPath = uri.getPath();
                    if (reqPath == null || !reqPath.startsWith("/api/")) {
                        if (reqPath == null || reqPath.isEmpty() || "/".equals(reqPath)) {
                            reqPath = "/index.html";
                        }
                        if (reqPath.startsWith("/")) {
                            reqPath = reqPath.substring(1);
                        }
                        try {
                            InputStream is = getAssets().open("public/" + reqPath);
                            return new WebResourceResponse(guessAssetMime(reqPath), "UTF-8", is);
                        } catch (Exception ignored) {
                            if (!reqPath.contains(".")) {
                                try {
                                    InputStream fallback = getAssets().open("public/index.html");
                                    return new WebResourceResponse("text/html", "UTF-8", fallback);
                                } catch (Exception ignored2) {
                                }
                            }
                        }
                    }
                }
                return super.shouldInterceptRequest(view, request);
            }
        });
        miniWebView.setBackgroundColor(Color.parseColor("#0B0E14"));
        miniWebView.loadUrl(MINI_STUDIO_URL);

        // Embedded Overlay Browser inside Mini-Window so search results open directly over CapCut
        miniBrowserContainer = new LinearLayout(this);
        miniBrowserContainer.setOrientation(LinearLayout.VERTICAL);
        miniBrowserContainer.setBackgroundColor(Color.parseColor("#07090D"));
        miniBrowserContainer.setVisibility(View.GONE);

        LinearLayout browserBar = new LinearLayout(this);
        browserBar.setOrientation(LinearLayout.HORIZONTAL);
        browserBar.setGravity(Gravity.CENTER_VERTICAL);
        browserBar.setPadding(dp(8), dp(4), dp(8), dp(4));
        browserBar.setBackgroundColor(Color.parseColor("#FF10141D"));

        TextView bBackBtn = createHeaderIconBtn("←", Color.WHITE);
        bBackBtn.setOnClickListener(v -> {
            if (miniMediaScroll != null && miniMediaScroll.getVisibility() == View.VISIBLE) {
                miniMediaScroll.setVisibility(View.GONE);
            } else if (miniBrowserWebView != null && miniBrowserWebView.canGoBack()) {
                miniBrowserWebView.goBack();
            } else {
                closeMiniBrowser();
            }
        });
        browserBar.addView(bBackBtn);

        miniBrowserUrlLabel = new TextView(this);
        miniBrowserUrlLabel.setTextColor(Color.parseColor("#CBD5E1"));
        miniBrowserUrlLabel.setTextSize(TypedValue.COMPLEX_UNIT_SP, 11);
        miniBrowserUrlLabel.setSingleLine(true);
        miniBrowserUrlLabel.setPadding(dp(6), 0, dp(6), 0);
        browserBar.addView(miniBrowserUrlLabel, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));

        TextView bShareBtn = createHeaderIconBtn("↗", Color.parseColor("#60A5FA"));
        bShareBtn.setOnClickListener(v -> {
            String curUrl = miniBrowserWebView != null && miniBrowserWebView.getUrl() != null
                ? miniBrowserWebView.getUrl()
                : (miniBrowserUrlLabel != null ? miniBrowserUrlLabel.getText().toString() : "");
            GalleryDownloadHelper.shareTextLink(FloatingOverlayService.this, curUrl, null);
        });
        browserBar.addView(bShareBtn);

        TextView bSaveBtn = createHeaderIconBtn("⬇", Color.parseColor("#34D399"));
        bSaveBtn.setOnClickListener(v -> scanAndShowMiniMediaList());
        browserBar.addView(bSaveBtn);

        TextView bCloseBtn = createHeaderIconBtn("✕", Color.parseColor("#FF5733"));
        bCloseBtn.setOnClickListener(v -> closeMiniBrowser());
        browserBar.addView(bCloseBtn);

        miniBrowserContainer.addView(browserBar, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dp(36)));

        miniBrowserProgress = new ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal);
        miniBrowserProgress.setMax(100);
        miniBrowserProgress.setVisibility(View.GONE);
        if (miniBrowserProgress.getProgressDrawable() != null) {
            miniBrowserProgress.getProgressDrawable().setColorFilter(Color.parseColor("#FF5733"), android.graphics.PorterDuff.Mode.SRC_IN);
        }
        miniBrowserContainer.addView(miniBrowserProgress, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dp(2)));

        miniMediaScroll = new ScrollView(this);
        miniMediaScroll.setBackgroundColor(Color.parseColor("#FF0E131B"));
        miniMediaScroll.setVisibility(View.GONE);
        miniMediaList = new LinearLayout(this);
        miniMediaList.setOrientation(LinearLayout.VERTICAL);
        miniMediaList.setPadding(dp(10), dp(8), dp(10), dp(8));
        miniMediaScroll.addView(miniMediaList);
        miniBrowserContainer.addView(miniMediaScroll, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dp(170)));

        miniBrowserWebView = new WebView(this);
        ChromaTypeJsBridge.configureFastBrowserWebSettings(miniBrowserWebView);
        CookieManager.getInstance().setAcceptCookie(true);
        CookieManager.getInstance().setAcceptThirdPartyCookies(miniBrowserWebView, true);
        GalleryDownloadHelper.attachWebViewDownloadListener(this, miniBrowserWebView);
        miniBrowserWebView.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onProgressChanged(WebView view, int newProgress) {
                if (miniBrowserProgress != null) {
                    miniBrowserProgress.setProgress(newProgress);
                    miniBrowserProgress.setVisibility(newProgress >= 100 ? View.GONE : View.VISIBLE);
                }
            }
        });
        miniBrowserWebView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                String target = request != null && request.getUrl() != null ? request.getUrl().toString() : "";
                return ChromaTypeJsBridge.handleExternalOrSchemeUrl(FloatingOverlayService.this, target);
            }

            @Override
            public void onPageFinished(WebView view, String loadedUrl) {
                if (miniBrowserUrlLabel != null && loadedUrl != null) {
                    miniBrowserUrlLabel.setText(loadedUrl);
                }
                if (miniBrowserProgress != null) {
                    miniBrowserProgress.setVisibility(View.GONE);
                }
            }
        });
        miniBrowserWebView.setOnLongClickListener(v -> {
            WebView.HitTestResult hit = miniBrowserWebView.getHitTestResult();
            if (hit != null && hit.getExtra() != null &&
                (hit.getType() == WebView.HitTestResult.IMAGE_TYPE ||
                 hit.getType() == WebView.HitTestResult.SRC_IMAGE_ANCHOR_TYPE)) {
                String mime = GalleryDownloadHelper.detectMimeFromUrl(hit.getExtra(), "image/jpeg");
                GalleryDownloadHelper.downloadUrlAsync(FloatingOverlayService.this, hit.getExtra(), null, mime);
                return true;
            }
            return false;
        });
        miniBrowserContainer.addView(miniBrowserWebView, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f));

        FrameLayout miniBodyFrame = new FrameLayout(this);
        miniBodyFrame.addView(miniWebView, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        miniBodyFrame.addView(miniBrowserContainer, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        LinearLayout.LayoutParams webLp = new LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT,
            0,
            1f
        );
        miniWindowView.addView(miniBodyFrame, webLp);

        // Bottom Custom Resize Bar (drag corner handle or tap - / + to make smaller/larger over CapCut)
        LinearLayout resizeBar = new LinearLayout(this);
        resizeBar.setOrientation(LinearLayout.HORIZONTAL);
        resizeBar.setGravity(Gravity.CENTER_VERTICAL);
        resizeBar.setPadding(dp(8), dp(2), dp(6), dp(2));
        resizeBar.setBackgroundColor(Color.parseColor("#FF141822"));

        TextView shrinkBtn = createHeaderIconBtn("−", Color.parseColor("#CBD5E1"));
        shrinkBtn.setOnClickListener(v -> stepMiniSize(-dp(28), -dp(44)));
        resizeBar.addView(shrinkBtn);

        TextView growBtn = createHeaderIconBtn("+", Color.parseColor("#CBD5E1"));
        growBtn.setOnClickListener(v -> stepMiniSize(dp(28), dp(44)));
        resizeBar.addView(growBtn);

        TextView resizeHint = new TextView(this);
        resizeHint.setText("টেনে ছোট/বড় করুন");
        resizeHint.setTextColor(Color.parseColor("#8B949E"));
        resizeHint.setTextSize(TypedValue.COMPLEX_UNIT_SP, 10);
        resizeHint.setGravity(Gravity.CENTER);
        resizeBar.addView(resizeHint, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));

        TextView cornerGrip = new TextView(this);
        cornerGrip.setText("◢");
        cornerGrip.setTextColor(Color.parseColor("#C8F904"));
        cornerGrip.setTextSize(TypedValue.COMPLEX_UNIT_SP, 15);
        cornerGrip.setGravity(Gravity.CENTER);
        resizeBar.addView(cornerGrip, new LinearLayout.LayoutParams(dp(42), dp(26)));

        miniWindowView.addView(resizeBar, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dp(28)));

        miniParams = new WindowManager.LayoutParams(
            widthPx,
            heightPx,
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
            WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL |
                WindowManager.LayoutParams.FLAG_WATCH_OUTSIDE_TOUCH,
            PixelFormat.TRANSLUCENT
        );
        miniParams.gravity = Gravity.TOP | Gravity.START;
        int defaultX = Math.max(dp(10), (dm.widthPixels - widthPx) / 2);
        int defaultY = dp(84);
        miniParams.x = Math.max(0, Math.min(dm.widthPixels - dp(80), prefs.getInt(KEY_MINI_X, defaultX)));
        miniParams.y = Math.max(0, Math.min(dm.heightPixels - dp(120), prefs.getInt(KEY_MINI_Y, defaultY)));
        miniParams.softInputMode = WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE;

        headerBar.setOnTouchListener(new View.OnTouchListener() {
            private int initX;
            private int initY;
            private float initTouchX;
            private float initTouchY;

            @Override
            public boolean onTouch(View v, MotionEvent event) {
                switch (event.getAction()) {
                    case MotionEvent.ACTION_DOWN:
                        initX = miniParams.x;
                        initY = miniParams.y;
                        initTouchX = event.getRawX();
                        initTouchY = event.getRawY();
                        return true;
                    case MotionEvent.ACTION_MOVE:
                        miniParams.x = Math.max(0, Math.min(dm.widthPixels - dp(60), initX + Math.round(event.getRawX() - initTouchX)));
                        miniParams.y = Math.max(0, Math.min(dm.heightPixels - dp(80), initY + Math.round(event.getRawY() - initTouchY)));
                        if (windowManager != null && miniWindowView != null) {
                            windowManager.updateViewLayout(miniWindowView, miniParams);
                        }
                        return true;
                    case MotionEvent.ACTION_UP:
                        saveMiniBounds();
                        return true;
                    default:
                        return false;
                }
            }
        });

        cornerGrip.setOnTouchListener(new View.OnTouchListener() {
            private int initW;
            private int initH;
            private float initTouchX;
            private float initTouchY;

            @Override
            public boolean onTouch(View v, MotionEvent event) {
                DisplayMetrics liveDm = getResources().getDisplayMetrics();
                int liveMinW = dp(220);
                int liveMaxW = Math.max(liveMinW, liveDm.widthPixels - dp(10));
                int liveMinH = dp(250);
                int liveMaxH = Math.max(liveMinH, liveDm.heightPixels - dp(68));
                switch (event.getAction()) {
                    case MotionEvent.ACTION_DOWN:
                        initW = miniParams.width;
                        initH = miniParams.height;
                        initTouchX = event.getRawX();
                        initTouchY = event.getRawY();
                        return true;
                    case MotionEvent.ACTION_MOVE:
                        int nextW = initW + Math.round(event.getRawX() - initTouchX);
                        int nextH = initH + Math.round(event.getRawY() - initTouchY);
                        miniParams.width = Math.max(liveMinW, Math.min(liveMaxW, nextW));
                        miniParams.height = Math.max(liveMinH, Math.min(liveMaxH, nextH));
                        if (windowManager != null && miniWindowView != null) {
                            windowManager.updateViewLayout(miniWindowView, miniParams);
                        }
                        return true;
                    case MotionEvent.ACTION_UP:
                        saveMiniBounds();
                        return true;
                    default:
                        return false;
                }
            }
        });

        miniWindowView.setVisibility(View.GONE);
        windowManager.addView(miniWindowView, miniParams);
    }

    private String guessAssetMime(String reqPath) {
        String lower = reqPath.toLowerCase(java.util.Locale.US);
        if (lower.endsWith(".html")) return "text/html";
        if (lower.endsWith(".js") || lower.endsWith(".mjs")) return "application/javascript";
        if (lower.endsWith(".css")) return "text/css";
        if (lower.endsWith(".json")) return "application/json";
        if (lower.endsWith(".svg")) return "image/svg+xml";
        if (lower.endsWith(".png")) return "image/png";
        if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
        if (lower.endsWith(".webp")) return "image/webp";
        if (lower.endsWith(".woff2")) return "font/woff2";
        return "application/octet-stream";
    }

    private void saveMiniBounds() {
        if (miniParams == null) return;
        getSharedPreferences(ChromaTypeJsBridge.PREFS_NAME, MODE_PRIVATE)
            .edit()
            .putInt(KEY_MINI_WIDTH, miniParams.width)
            .putInt(KEY_MINI_HEIGHT, miniParams.height)
            .putInt(KEY_MINI_X, miniParams.x)
            .putInt(KEY_MINI_Y, miniParams.y)
            .apply();
    }

    private void stepMiniSize(int deltaW, int deltaH) {
        if (windowManager == null || miniWindowView == null || miniParams == null) return;
        DisplayMetrics dm = getResources().getDisplayMetrics();
        int minW = dp(220);
        int maxW = Math.max(minW, dm.widthPixels - dp(10));
        int minH = dp(250);
        int maxH = Math.max(minH, dm.heightPixels - dp(68));
        miniParams.width = Math.max(minW, Math.min(maxW, miniParams.width + deltaW));
        miniParams.height = Math.max(minH, Math.min(maxH, miniParams.height + deltaH));
        windowManager.updateViewLayout(miniWindowView, miniParams);
        saveMiniBounds();
    }

    private void toggleMiniSize() {
        if (windowManager == null || miniWindowView == null || miniParams == null) return;
        miniLargerSize = !miniLargerSize;
        DisplayMetrics dm = getResources().getDisplayMetrics();
        if (miniLargerSize) {
            miniParams.width = Math.min(dp(356), Math.round(dm.widthPixels * 0.94f));
            miniParams.height = Math.min(dp(560), Math.round(dm.heightPixels * 0.78f));
        } else {
            miniParams.width = Math.min(dp(316), Math.round(dm.widthPixels * 0.88f));
            miniParams.height = Math.min(dp(450), Math.round(dm.heightPixels * 0.66f));
        }
        windowManager.updateViewLayout(miniWindowView, miniParams);
        saveMiniBounds();
    }

    private TextView createHeaderIconBtn(String text, int color) {
        TextView btn = new TextView(this);
        btn.setText(text);
        btn.setTextColor(color);
        btn.setTextSize(TypedValue.COMPLEX_UNIT_SP, 14);
        btn.setTypeface(Typeface.DEFAULT_BOLD);
        btn.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(dp(30), dp(30));
        lp.leftMargin = dp(4);
        btn.setLayoutParams(lp);
        return btn;
    }

    public void browseUrlInMiniWindow(final String targetUrl) {
        monitorHandler.post(() -> {
            if (targetUrl == null || targetUrl.trim().isEmpty()) return;
            openMiniWindow();
            if (miniBrowserContainer != null && miniBrowserWebView != null) {
                if (miniMediaScroll != null) {
                    miniMediaScroll.setVisibility(View.GONE);
                }
                if (miniBrowserUrlLabel != null) {
                    miniBrowserUrlLabel.setText(targetUrl.trim());
                }
                miniBrowserContainer.setVisibility(View.VISIBLE);
                miniBrowserWebView.loadUrl(targetUrl.trim());
            }
        });
    }

    private void closeMiniBrowser() {
        if (miniMediaScroll != null) {
            miniMediaScroll.setVisibility(View.GONE);
        }
        if (miniBrowserContainer != null) {
            miniBrowserContainer.setVisibility(View.GONE);
        }
        if (miniBrowserWebView != null) {
            miniBrowserWebView.loadUrl("about:blank");
        }
    }

    private void scanAndShowMiniMediaList() {
        if (miniBrowserWebView == null || miniMediaScroll == null || miniMediaList == null) return;
        miniBrowserWebView.evaluateJavascript(ChromaTypeJsBridge.UNIVERSAL_MEDIA_SCAN_JS, rawJson -> {
            try {
                String cleaned = rawJson;
                if (cleaned != null && cleaned.length() >= 2 && cleaned.charAt(0) == 34 && cleaned.charAt(cleaned.length() - 1) == 34) {
                    cleaned = new org.json.JSONTokener(cleaned).nextValue().toString();
                }
                JSONArray arr = new JSONArray(cleaned == null ? "[]" : cleaned);
                if (arr.length() == 0) {
                    GalleryDownloadHelper.showToast(FloatingOverlayService.this, "এই পেজে ছবি/ভিডিও/ফাইল পাওয়া যায়নি", false);
                    return;
                }
                miniMediaList.removeAllViews();
                for (int i = 0; i < arr.length(); i++) {
                    final String mediaUrl = arr.getString(i);
                    final String mime = GalleryDownloadHelper.detectMimeFromUrl(mediaUrl, null);
                    String tail = mediaUrl.substring(mediaUrl.lastIndexOf('/') + 1);
                    if (tail.contains("?")) tail = tail.substring(0, tail.indexOf('?'));

                    LinearLayout rowBox = new LinearLayout(FloatingOverlayService.this);
                    rowBox.setOrientation(LinearLayout.HORIZONTAL);
                    rowBox.setGravity(Gravity.CENTER_VERTICAL);
                    rowBox.setPadding(dp(4), dp(6), dp(4), dp(6));

                    TextView labelView = new TextView(FloatingOverlayService.this);
                    labelView.setText((i + 1) + ". " + (tail.isEmpty() ? mediaUrl : tail));
                    labelView.setTextColor(Color.parseColor("#E2E8F0"));
                    labelView.setTextSize(TypedValue.COMPLEX_UNIT_SP, 11);
                    labelView.setSingleLine(true);
                    rowBox.addView(labelView, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));

                    TextView dlBtn = new TextView(FloatingOverlayService.this);
                    dlBtn.setText("⬇ সেভ");
                    dlBtn.setTextColor(Color.parseColor("#34D399"));
                    dlBtn.setTextSize(TypedValue.COMPLEX_UNIT_SP, 11);
                    dlBtn.setPadding(dp(8), dp(4), dp(8), dp(4));
                    dlBtn.setOnClickListener(v -> {
                        GalleryDownloadHelper.downloadUrlAsync(FloatingOverlayService.this, mediaUrl, null, mime);
                        miniMediaScroll.setVisibility(View.GONE);
                    });
                    rowBox.addView(dlBtn);

                    TextView shBtn = new TextView(FloatingOverlayService.this);
                    shBtn.setText("↗ শেয়ার");
                    shBtn.setTextColor(Color.parseColor("#60A5FA"));
                    shBtn.setTextSize(TypedValue.COMPLEX_UNIT_SP, 11);
                    shBtn.setPadding(dp(8), dp(4), dp(4), dp(4));
                    shBtn.setOnClickListener(v -> {
                        GalleryDownloadHelper.shareUrlOrFileAsync(FloatingOverlayService.this, mediaUrl, null, mime);
                        miniMediaScroll.setVisibility(View.GONE);
                    });
                    rowBox.addView(shBtn);

                    miniMediaList.addView(rowBox);
                }
                miniMediaScroll.setVisibility(View.VISIBLE);
            } catch (Exception e) {
                GalleryDownloadHelper.showToast(FloatingOverlayService.this, "মিডিয়া স্ক্যান করা যায়নি", false);
            }
        });
    }

    @Override
    public void onDestroy() {
        super.onDestroy();
        monitorHandler.removeCallbacks(monitorRunnable);
        if (windowManager != null && orbView != null) {
            try {
                windowManager.removeView(orbView);
            } catch (Exception ignored) {
            }
            orbView = null;
        }
        if (windowManager != null && miniWindowView != null) {
            try {
                if (miniBrowserWebView != null) {
                    miniBrowserWebView.destroy();
                }
                if (miniWebView != null) {
                    miniWebView.destroy();
                }
                windowManager.removeView(miniWindowView);
            } catch (Exception ignored) {
            }
            miniWindowView = null;
        }
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }
}
`;

const mainActivityJava = `package com.chromatypestudio.app;

import android.Manifest;
import android.app.AlertDialog;
import android.app.Dialog;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Message;
import android.provider.Settings;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.CookieManager;
import android.webkit.PermissionRequest;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import androidx.activity.EdgeToEdge;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.BridgeWebChromeClient;
import java.util.ArrayList;
import java.util.List;

public class MainActivity extends BridgeActivity {
    private static final int REQ_MEDIA_PERMISSIONS = 2101;
    private static final int REQ_AUDIO_PERMISSION = 2102;
    private boolean storagePromptShown = false;
    private boolean awaitingMediaPermission = false;
    private boolean overlaySkipped = false;
    private boolean usageSkipped = false;
    private AlertDialog activePermissionDialog = null;
    private PermissionRequest pendingWebAudioRequest = null;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);

        if (this.bridge == null || this.bridge.getWebView() == null) {
            return;
        }

        WebView mainWebView = this.bridge.getWebView();
        WebSettings settings = mainWebView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setSupportMultipleWindows(true);
        settings.setJavaScriptCanOpenWindowsAutomatically(true);
        String baseUa = settings.getUserAgentString();
        if (baseUa != null && baseUa.contains("; wv")) {
            settings.setUserAgentString(baseUa.replace("; wv", ""));
        }

        CookieManager cookieManager = CookieManager.getInstance();
        cookieManager.setAcceptCookie(true);
        cookieManager.setAcceptThirdPartyCookies(mainWebView, true);

        mainWebView.addJavascriptInterface(new ChromaTypeJsBridge(this, mainWebView), "AndroidNativeBridge");
        GalleryDownloadHelper.attachWebViewDownloadListener(this, mainWebView);

        mainWebView.setWebChromeClient(new BridgeWebChromeClient(this.bridge) {
            @Override
            public void onPermissionRequest(final PermissionRequest request) {
                runOnUiThread(() -> {
                    if (request == null) return;
                    if (ContextCompat.checkSelfPermission(MainActivity.this, Manifest.permission.RECORD_AUDIO)
                        == PackageManager.PERMISSION_GRANTED) {
                        request.grant(request.getResources());
                    } else {
                        pendingWebAudioRequest = request;
                        ActivityCompat.requestPermissions(
                            MainActivity.this,
                            new String[] { Manifest.permission.RECORD_AUDIO },
                            REQ_AUDIO_PERMISSION
                        );
                    }
                });
            }
            @Override
            public boolean onCreateWindow(
                WebView view,
                boolean isDialog,
                boolean isUserGesture,
                Message resultMsg
            ) {
                if (resultMsg == null || !(resultMsg.obj instanceof WebView.WebViewTransport)) {
                    return false;
                }
                if (MainActivity.this.isFinishing() || MainActivity.this.isDestroyed()) {
                    return false;
                }

                Dialog popupDialog = new Dialog(
                    MainActivity.this,
                    android.R.style.Theme_DeviceDefault_Light_NoActionBar
                );
                WebView popupWebView = new WebView(MainActivity.this);
                WebSettings pSettings = popupWebView.getSettings();
                pSettings.setJavaScriptEnabled(true);
                pSettings.setDomStorageEnabled(true);
                pSettings.setUserAgentString(view.getSettings().getUserAgentString());

                CookieManager.getInstance().setAcceptThirdPartyCookies(popupWebView, true);
                popupWebView.setWebViewClient(new WebViewClient());
                popupWebView.setWebChromeClient(new WebChromeClient() {
                    @Override
                    public void onCloseWindow(WebView window) {
                        if (popupDialog.isShowing()) {
                            popupDialog.dismiss();
                        }
                    }
                });

                popupDialog.setContentView(
                    popupWebView,
                    new ViewGroup.LayoutParams(
                        ViewGroup.LayoutParams.MATCH_PARENT,
                        ViewGroup.LayoutParams.MATCH_PARENT
                    )
                );
                popupDialog.setOnDismissListener(d -> popupWebView.destroy());
                popupDialog.show();

                WebView.WebViewTransport transport = (WebView.WebViewTransport) resultMsg.obj;
                transport.setWebView(popupWebView);
                resultMsg.sendToTarget();
                return true;
            }
        });

        ensurePermissionsBeforeOpening();
    }

    @Override
    public void onResume() {
        super.onResume();
        ensurePermissionsBeforeOpening();
    }

    private List<String> getMissingMediaPermissions() {
        List<String> missing = new ArrayList<>();
        if (Build.VERSION.SDK_INT >= 33) {
            if (ContextCompat.checkSelfPermission(this, Manifest.permission.READ_MEDIA_VIDEO)
                != PackageManager.PERMISSION_GRANTED) {
                missing.add(Manifest.permission.READ_MEDIA_VIDEO);
            }
            if (ContextCompat.checkSelfPermission(this, Manifest.permission.READ_MEDIA_IMAGES)
                != PackageManager.PERMISSION_GRANTED) {
                missing.add(Manifest.permission.READ_MEDIA_IMAGES);
            }
            if (ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS)
                != PackageManager.PERMISSION_GRANTED) {
                missing.add(Manifest.permission.POST_NOTIFICATIONS);
            }
        } else if (Build.VERSION.SDK_INT >= 29) {
            if (ContextCompat.checkSelfPermission(this, Manifest.permission.READ_EXTERNAL_STORAGE)
                != PackageManager.PERMISSION_GRANTED) {
                missing.add(Manifest.permission.READ_EXTERNAL_STORAGE);
            }
        } else {
            if (ContextCompat.checkSelfPermission(this, Manifest.permission.READ_EXTERNAL_STORAGE)
                != PackageManager.PERMISSION_GRANTED) {
                missing.add(Manifest.permission.READ_EXTERNAL_STORAGE);
            }
            if (ContextCompat.checkSelfPermission(this, Manifest.permission.WRITE_EXTERNAL_STORAGE)
                != PackageManager.PERMISSION_GRANTED) {
                missing.add(Manifest.permission.WRITE_EXTERNAL_STORAGE);
            }
        }
        return missing;
    }

    private void ensurePermissionsBeforeOpening() {
        if (awaitingMediaPermission || this.bridge == null || this.bridge.getWebView() == null) {
            return;
        }
        WebView webView = this.bridge.getWebView();

        List<String> missingMedia = getMissingMediaPermissions();
        if (!missingMedia.isEmpty() && !storagePromptShown) {
            webView.setVisibility(View.INVISIBLE);
            showPermissionDialog(
                "গ্যালারি ও ভিডিও সেভ পারমিশন",
                "তৈরি করা ভিডিও সরাসরি ফোনের গ্যালারি ও CapCut-এ ডাউনলোড করতে মিডিয়া পারমিশন দিন।",
                "পারমিশন দিন",
                () -> {
                    storagePromptShown = true;
                    awaitingMediaPermission = true;
                    ActivityCompat.requestPermissions(
                        MainActivity.this,
                        missingMedia.toArray(new String[0]),
                        REQ_MEDIA_PERMISSIONS
                    );
                },
                null
            );
            return;
        }

        if (!Settings.canDrawOverlays(this) && !overlaySkipped) {
            webView.setVisibility(View.INVISIBLE);
            showPermissionDialog(
                "ভাসমান (Overlay) পারমিশন",
                "CapCut বা অন্য ভিডিও এডিটরের উপরে ছোট মিনি-উইন্ডো চালু রাখতে 'Display over other apps' পারমিশন অন করুন।",
                "সেটিংস খুলুন",
                () -> {
                    Intent intent = new Intent(
                        Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                        Uri.parse("package:" + getPackageName())
                    );
                    startActivity(intent);
                },
                () -> {
                    overlaySkipped = true;
                    ensurePermissionsBeforeOpening();
                }
            );
            return;
        }

        if (!ChromaTypeJsBridge.checkUsageStatsPermission(this) && !usageSkipped) {
            webView.setVisibility(View.INVISIBLE);
            showPermissionDialog(
                "অ্যাপ কানেক্ট পারমিশন (Usage Access)",
                "CapCut বা KineMaster ওপেন করলে স্বয়ংক্রিয়ভাবে ভাসমান বাটন চালু করতে Usage Access পারমিশন অন করুন।",
                "সেটিংস খুলুন",
                () -> {
                    Intent intent = new Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS);
                    try {
                        intent.setData(Uri.parse("package:" + getPackageName()));
                    } catch (Exception ignored) {
                    }
                    startActivity(intent);
                },
                () -> {
                    usageSkipped = true;
                    revealAppAndStartOverlay();
                }
            );
            return;
        }

        revealAppAndStartOverlay();
    }

    private void showPermissionDialog(
        String title,
        String message,
        String positiveText,
        Runnable onPositive,
        Runnable onNegative
    ) {
        if (activePermissionDialog != null && activePermissionDialog.isShowing()) {
            return;
        }
        AlertDialog.Builder builder = new AlertDialog.Builder(this)
            .setTitle(title)
            .setMessage(message)
            .setCancelable(false)
            .setPositiveButton(positiveText, (d, which) -> {
                d.dismiss();
                onPositive.run();
            });
        if (onNegative != null) {
            builder.setNegativeButton("পরে করব", (d, which) -> {
                d.dismiss();
                onNegative.run();
            });
        }
        activePermissionDialog = builder.show();
    }

    private void revealAppAndStartOverlay() {
        if (activePermissionDialog != null && activePermissionDialog.isShowing()) {
            activePermissionDialog.dismiss();
        }
        if (this.bridge != null && this.bridge.getWebView() != null) {
            this.bridge.getWebView().setVisibility(View.VISIBLE);
        }
        if (Settings.canDrawOverlays(this)) {
            Intent serviceIntent = new Intent(this, FloatingOverlayService.class);
            startForegroundService(serviceIntent);
        }
    }

    @Override
    public void onRequestPermissionsResult(
        int requestCode,
        String[] permissions,
        int[] grantResults
    ) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == REQ_MEDIA_PERMISSIONS) {
            awaitingMediaPermission = false;
            ensurePermissionsBeforeOpening();
        } else if (requestCode == REQ_AUDIO_PERMISSION) {
            if (pendingWebAudioRequest != null) {
                PermissionRequest req = pendingWebAudioRequest;
                pendingWebAudioRequest = null;
                boolean granted = grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED;
                if (granted) {
                    req.grant(req.getResources());
                } else {
                    req.deny();
                }
            }
        }
    }
}
`;

fs.mkdirSync(javaPackageDir, { recursive: true });
fs.mkdirSync(path.dirname(filePathsXmlPath), { recursive: true });
fs.writeFileSync(filePathsXmlPath, filePathsXml, 'utf8');
fs.writeFileSync(androidManifestPath, updatedManifest, 'utf8');
fs.writeFileSync(downloadHelperPath, galleryDownloadHelperJava, 'utf8');
fs.writeFileSync(jsBridgePath, chromaTypeJsBridgeJava, 'utf8');
fs.writeFileSync(overlayServicePath, floatingOverlayServiceJava, 'utf8');
fs.writeFileSync(mainActivityPath, mainActivityJava, 'utf8');

function injectGoogleMavenMirror(gradlePath) {
  if (!fs.existsSync(gradlePath)) return;
  let content = fs.readFileSync(gradlePath, 'utf8');
  if (content.includes('maven-central.storage-download.googleapis.com')) return;
  content = content.replace(
    /mavenCentral\(\)/g,
    'maven { url = uri("https://maven-central.storage-download.googleapis.com/maven2/") }\n        mavenCentral()',
  );
  fs.writeFileSync(gradlePath, content, 'utf8');
}

injectGoogleMavenMirror(path.resolve(root, 'android/build.gradle'));
injectGoogleMavenMirror(path.resolve(root, 'android/settings.gradle'));
injectGoogleMavenMirror(path.resolve(root, 'android/app/build.gradle'));
injectGoogleMavenMirror(path.resolve(root, 'android/capacitor-cordova-android-plugins/build.gradle'));
injectGoogleMavenMirror(path.resolve(root, 'node_modules/@capacitor/android/capacitor/build.gradle'));
console.log('Patched AndroidManifest, Java classes, and Google Maven mirror successfully.');
