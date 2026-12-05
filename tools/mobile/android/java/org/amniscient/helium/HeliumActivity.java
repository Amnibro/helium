package org.amniscient.helium;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.res.AssetManager;
import android.location.Location;
import android.location.LocationManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.system.Os;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.concurrent.ConcurrentLinkedQueue;
import org.libsdl.app.SDLActivity;
public class HeliumActivity extends SDLActivity {
    private static final ConcurrentLinkedQueue<String> EVENTS = new ConcurrentLinkedQueue<>();
    private static volatile HeliumActivity INST;
    private static void copy(InputStream in, File to) throws Exception { try (InputStream i = in; OutputStream out = new FileOutputStream(to)) { byte[] buf = new byte[65536]; int k; while ((k = i.read(buf)) > 0) out.write(buf, 0, k); } }
    private static void tree(AssetManager am, String from, File to) throws Exception { String[] l = am.list(from); if (l == null || l.length == 0) { copy(am.open(from), to); return; } to.mkdirs(); for (String n : l) tree(am, from.isEmpty() ? n : from + "/" + n, new File(to, n)); }
    public static void pushPlatEvent(String kind, String payload) { EVENTS.add(kind + "\t" + (payload == null ? "" : payload)); }
    public static String pollPlatEvent() { String e = EVENTS.poll(); return e == null ? "" : e; }
    public static String platDispatch(String service, String op, String payload) {
        HeliumActivity a = INST;
        if (a == null) return "err:no_activity";
        try {
            if ("intent".equals(service) && "open_url".equals(op)) { Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(payload)); i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK); a.startActivity(i); return "ok"; }
            if ("share".equals(service) && "text".equals(op)) { String[] p = payload.split("\t", 3); Intent s = new Intent(Intent.ACTION_SEND); s.setType("text/plain"); if (p.length > 0) s.putExtra(Intent.EXTRA_SUBJECT, p[0]); if (p.length > 1) s.putExtra(Intent.EXTRA_TEXT, p.length > 2 && !p[2].isEmpty() ? p[1] + " " + p[2] : p[1]); a.startActivity(Intent.createChooser(s, p.length > 0 ? p[0] : "Share")); return "ok"; }
            if ("notify".equals(service) && "send".equals(op)) { String[] p = payload.split("\t", 3); NotificationManager nm = (NotificationManager) a.getSystemService(NOTIFICATION_SERVICE); String ch = "helium_default"; if (Build.VERSION.SDK_INT >= 26) nm.createNotificationChannel(new NotificationChannel(ch, "Notifications", NotificationManager.IMPORTANCE_DEFAULT)); android.app.Notification.Builder nb = Build.VERSION.SDK_INT >= 26 ? new android.app.Notification.Builder(a, ch) : new android.app.Notification.Builder(a); nb.setSmallIcon(android.R.drawable.ic_dialog_info).setContentTitle(p.length > 1 ? p[1] : "").setContentText(p.length > 2 ? p[2] : "").setAutoCancel(true); nm.notify(p.length > 0 ? Math.abs(p[0].hashCode()) : 1, nb.build()); return "ok"; }
            if ("location".equals(service) && "last".equals(op)) { LocationManager lm = (LocationManager) a.getSystemService(LOCATION_SERVICE); Location loc = lm.getLastKnownLocation(LocationManager.GPS_PROVIDER); if (loc == null) loc = lm.getLastKnownLocation(LocationManager.NETWORK_PROVIDER); return loc == null ? "" : loc.getLatitude() + "," + loc.getLongitude() + "," + loc.getAltitude() + "," + loc.getAccuracy() + "," + loc.getTime(); }
        } catch (Throwable t) { return "err:" + t.getMessage(); }
        return "unsupported";
    }
    @Override protected String[] getLibraries() { return new String[] { "main" }; }
    @Override protected void onNewIntent(Intent intent) { super.onNewIntent(intent); if (intent != null && intent.getDataString() != null) pushPlatEvent("deeplink", intent.getDataString()); }
    @Override public void onTrimMemory(int level) { super.onTrimMemory(level); pushPlatEvent("low_memory", String.valueOf(level)); }
    @Override protected void onCreate(Bundle b) {
        INST = this;
        File root = new File(getFilesDir(), "assets");
        try {
            PackageInfo pi = getPackageManager().getPackageInfo(getPackageName(), 0);
            long vc = Build.VERSION.SDK_INT >= 28 ? pi.getLongVersionCode() : (long) pi.versionCode;
            String v = String.valueOf(vc);
            File stamp = new File(getFilesDir(), "assets.v");
            String[] top = getAssets().list("helium");
            if (top != null && top.length > 0 && (!stamp.isFile() || !v.equals(new String(java.nio.file.Files.readAllBytes(stamp.toPath()))))) { tree(getAssets(), "helium", root); java.nio.file.Files.write(stamp.toPath(), v.getBytes()); }
            root.mkdirs();
            Os.setenv("HELIUM_ASSETS", root.getAbsolutePath(), true);
            Os.setenv("HELIUM_DATA", getFilesDir().getAbsolutePath(), true);
            if (getIntent() != null && getIntent().getDataString() != null) pushPlatEvent("deeplink", getIntent().getDataString());
            Bundle x = getIntent() != null ? getIntent().getExtras() : null;
            if (x != null && (getApplicationInfo().flags & android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE) != 0) for (String k : x.keySet()) if (k.startsWith("env.") && x.get(k) != null) Os.setenv(k.substring(4), String.valueOf(x.get(k)), true);
        } catch (Exception e) { e.printStackTrace(); }
        super.onCreate(b);
    }
}
