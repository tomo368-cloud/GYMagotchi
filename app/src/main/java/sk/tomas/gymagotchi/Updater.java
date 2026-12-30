package sk.tomas.gymagotchi;

import android.app.Activity;
import android.app.DownloadManager;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.Settings;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;

/** Hľadá novšiu verziu v GitHub Releases, stiahne APK a otvorí inštaláciu. */
final class Updater {
    interface Listener {
        void onState(String state, String version);
    }

    private final Activity activity;
    private final Listener listener;
    private String apkUrl;
    private long downloadId = -1;
    private final BroadcastReceiver done = new BroadcastReceiver() {
        @Override
        public void onReceive(Context c, Intent i) {
            if (i.getLongExtra(DownloadManager.EXTRA_DOWNLOAD_ID, -1) == downloadId) openInstaller();
        }
    };

    Updater(Activity activity, Listener listener) {
        this.activity = activity;
        this.listener = listener;
        IntentFilter filter = new IntentFilter(DownloadManager.ACTION_DOWNLOAD_COMPLETE);
        if (Build.VERSION.SDK_INT >= 33) activity.registerReceiver(done, filter, Context.RECEIVER_EXPORTED);
        else activity.registerReceiver(done, filter);
    }

    void close() {
        activity.unregisterReceiver(done);
    }

    void check() {
        new Thread(new Runnable() {
            @Override
            public void run() {
                try {
                    HttpURLConnection h = (HttpURLConnection) new URL("https://api.github.com/repos/"
                            + activity.getString(R.string.repo) + "/releases/latest").openConnection();
                    h.setRequestProperty("Accept", "application/vnd.github+json");
                    h.setConnectTimeout(10000);
                    h.setReadTimeout(10000);
                    StringBuilder body = new StringBuilder();
                    try (BufferedReader r = new BufferedReader(new InputStreamReader(h.getInputStream(), "UTF-8"))) {
                        for (String line; (line = r.readLine()) != null; ) body.append(line);
                    }
                    JSONObject release = new JSONObject(body.toString());
                    String tag = release.getString("tag_name"); // v1.<číslo buildu>
                    int remote = Integer.parseInt(tag.substring(tag.lastIndexOf('.') + 1));
                    int local = activity.getPackageManager().getPackageInfo(activity.getPackageName(), 0).versionCode;
                    JSONArray assets = release.getJSONArray("assets");
                    apkUrl = null;
                    for (int i = 0; i < assets.length(); i++) {
                        JSONObject a = assets.getJSONObject(i);
                        if (a.getString("name").endsWith(".apk")) apkUrl = a.getString("browser_download_url");
                    }
                    listener.onState(remote > local && apkUrl != null ? "available" : "current", tag);
                } catch (Exception e) {
                    listener.onState("error", "");
                }
            }
        }).start();
    }

    void install() {
        if (apkUrl == null) return;
        if (!activity.getPackageManager().canRequestPackageInstalls()) {
            // prvýkrát treba povoliť inštaláciu z tejto appky, potom ťukni znova
            activity.startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                    Uri.parse("package:" + activity.getPackageName())));
            return;
        }
        DownloadManager dm = (DownloadManager) activity.getSystemService(Context.DOWNLOAD_SERVICE);
        downloadId = dm.enqueue(new DownloadManager.Request(Uri.parse(apkUrl))
                .setTitle("GYMagotchi aktualizácia")
                .setMimeType("application/vnd.android.package-archive")
                .setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
                .setDestinationInExternalFilesDir(activity, Environment.DIRECTORY_DOWNLOADS,
                        "GYMagotchi-" + System.currentTimeMillis() + ".apk"));
        listener.onState("downloading", "");
    }

    private void openInstaller() {
        DownloadManager dm = (DownloadManager) activity.getSystemService(Context.DOWNLOAD_SERVICE);
        Uri uri = dm.getUriForDownloadedFile(downloadId);
        if (uri == null) {
            listener.onState("error", "");
            return;
        }
        activity.startActivity(new Intent(Intent.ACTION_VIEW)
                .setDataAndType(uri, "application/vnd.android.package-archive")
                .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK));
    }
}
