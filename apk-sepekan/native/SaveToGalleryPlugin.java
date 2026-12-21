package id.go.kalselprov.disbunnak.lensasepekan;

import android.Manifest;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.pm.PackageManager;
import android.media.MediaScannerConnection;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;

/**
 * Menyimpan video hasil export langsung ke Galeri (folder Movies/Lensa Sepekan) lewat MediaStore,
 * tanpa lembar bagikan. Dipanggil dari JavaScript: Capacitor.Plugins.SaveToGallery.saveVideo({ path, name }).
 */
@CapacitorPlugin(name = "SaveToGallery")
public class SaveToGalleryPlugin extends Plugin {

    @PluginMethod
    public void saveVideo(PluginCall call) {
        final String path = call.getString("path");
        final String name = call.getString("name", "Lensa_Sepekan.mp4");
        final String folder = call.getString("folder", "Lensa Sepekan");
        if (path == null) { call.reject("path kosong"); return; }
        if (Build.VERSION.SDK_INT < 29 && getContext().checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE) != PackageManager.PERMISSION_GRANTED) {
            call.reject("Izin penyimpanan belum diberikan", "PERM");
            return;
        }
        new Thread(() -> {
            File src = new File(path.startsWith("file:") ? Uri.parse(path).getPath() : path);
            try {
                Uri out;
                ContentResolver cr = getContext().getContentResolver();
                if (Build.VERSION.SDK_INT >= 29) {
                    ContentValues v = new ContentValues();
                    v.put(MediaStore.Video.Media.DISPLAY_NAME, name);
                    v.put(MediaStore.Video.Media.MIME_TYPE, "video/mp4");
                    v.put(MediaStore.Video.Media.RELATIVE_PATH, Environment.DIRECTORY_MOVIES + "/" + folder);
                    v.put(MediaStore.Video.Media.IS_PENDING, 1);
                    out = cr.insert(MediaStore.Video.Media.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY), v);
                    if (out == null) throw new Exception("MediaStore menolak berkas");
                    try (InputStream in = new FileInputStream(src); OutputStream os = cr.openOutputStream(out)) { copy(in, os); }
                    v.clear();
                    v.put(MediaStore.Video.Media.IS_PENDING, 0);
                    cr.update(out, v, null, null);
                } else {
                    File dir = new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_MOVIES), folder);
                    if (!dir.exists() && !dir.mkdirs()) throw new Exception("tidak bisa membuat folder Movies/" + folder);
                    File dst = new File(dir, name);
                    try (InputStream in = new FileInputStream(src); OutputStream os = new FileOutputStream(dst)) { copy(in, os); }
                    MediaScannerConnection.scanFile(getContext(), new String[]{ dst.getAbsolutePath() }, new String[]{ "video/mp4" }, null);
                    out = Uri.fromFile(dst);
                }
                //noinspection ResultOfMethodCallIgnored
                src.delete();
                JSObject r = new JSObject();
                r.put("uri", out.toString());
                r.put("folder", "Movies/" + folder);
                call.resolve(r);
            } catch (Exception e) {
                call.reject("Gagal menyimpan ke Galeri: " + e.getMessage(), e);
            }
        }).start();
    }

    private static void copy(InputStream in, OutputStream os) throws Exception {
        byte[] b = new byte[1 << 16];
        int n;
        while ((n = in.read(b)) > 0) os.write(b, 0, n);
        os.flush();
    }
}
