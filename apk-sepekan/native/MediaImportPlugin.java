package id.go.kalselprov.disbunnak.lensasepekan;

import android.app.Activity;
import android.content.ClipData;
import android.content.ContentResolver;
import android.content.Intent;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.provider.MediaStore;
import android.provider.OpenableColumns;
import android.media.MediaExtractor;
import android.media.MediaFormat;
import android.os.Handler;
import android.os.Looper;

import androidx.annotation.OptIn;
import androidx.media3.common.MediaItem;
import androidx.media3.common.MimeTypes;
import androidx.media3.common.util.UnstableApi;
import androidx.media3.transformer.Composition;
import androidx.media3.transformer.EditedMediaItem;
import androidx.media3.transformer.EditedMediaItemSequence;
import androidx.media3.transformer.ExportException;
import androidx.media3.transformer.ExportResult;
import androidx.media3.transformer.ProgressHolder;
import androidx.media3.transformer.Transformer;

import androidx.activity.result.ActivityResult;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;

/**
 * Memilih footage dengan pemilih foto/video Android lalu menyalinnya ke penyimpanan aplikasi
 * lewat ContentResolver. WebView kadang gagal membaca file Galeri secara langsung ("network error"),
 * jalur native ini tidak bergantung pada itu.
 *   pick()    -> { files: [{ path, name, size, mime, lastModified } | { name, error }] }, event "progress" {i, n, done, size}
 *   cleanup() -> menghapus salinan sementara setelah editor memindahkannya ke penyimpanannya sendiri
 *
 * Video HDR (HLG/PQ, mis. iPhone) diubah ke video biasa (SDR, H.264) dengan tone mapping Media3 Transformer sesudah disalin
 * (16 Des 2026): WebView Android menggambar HDR dengan memotong bagian terang, hasil export jadi terlalu terang & pucat.
 * Event "progress" {i, n, phase: "hdr", pct}; hasil per file {hdr: "sdr"} bila diubah, {hdrErr} bila gagal (file asli dipakai).
 */
@OptIn(markerClass = UnstableApi.class)
@CapacitorPlugin(name = "MediaImport")
public class MediaImportPlugin extends Plugin {

    @PluginMethod
    public void pick(PluginCall call) {
        Intent it;
        if (Build.VERSION.SDK_INT >= 33) {
            it = new Intent(MediaStore.ACTION_PICK_IMAGES);   // pemilih foto & video Android (tanpa tipe = foto dan video)
            int max = Math.min(100, MediaStore.getPickImagesMaxLimit());
            if (max > 1) it.putExtra(MediaStore.EXTRA_PICK_IMAGES_MAX, max);
            it.putExtra("android.provider.extra.PICK_IMAGES_IN_ORDER", true);   // numbered selection: footage comes back in the order it was tapped
        } else {
            it = new Intent(Intent.ACTION_OPEN_DOCUMENT);
            it.addCategory(Intent.CATEGORY_OPENABLE);
            it.setType("*/*");
            it.putExtra(Intent.EXTRA_MIME_TYPES, new String[]{ "video/*", "image/*" });
            it.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
        }
        startActivityForResult(call, it, "picked");
    }

    @ActivityCallback
    private void picked(PluginCall call, ActivityResult result) {
        final JSArray out = new JSArray();
        Intent d = result.getData();
        if (result.getResultCode() != Activity.RESULT_OK || d == null) { JSObject r = new JSObject(); r.put("files", out); call.resolve(r); return; }
        final List<Uri> uris = new ArrayList<>();
        ClipData cd = d.getClipData();
        if (cd != null) for (int i = 0; i < cd.getItemCount(); i++) uris.add(cd.getItemAt(i).getUri());
        else if (d.getData() != null) uris.add(d.getData());
        new Thread(() -> {
            ContentResolver cr = getContext().getContentResolver();
            File dir = new File(getContext().getFilesDir(), "import");
            //noinspection ResultOfMethodCallIgnored
            dir.mkdirs();
            byte[] buf = new byte[1 << 17];
            for (int i = 0; i < uris.size(); i++) {
                Uri u = uris.get(i);
                String name = "video_" + (i + 1) + ".mp4", mime = cr.getType(u);
                long size = -1, mod = 0;
                try (Cursor c = cr.query(u, null, null, null, null)) {
                    if (c != null && c.moveToFirst()) {
                        int k = c.getColumnIndex(OpenableColumns.DISPLAY_NAME); if (k >= 0 && c.getString(k) != null) name = c.getString(k);
                        k = c.getColumnIndex(OpenableColumns.SIZE); if (k >= 0 && !c.isNull(k)) size = c.getLong(k);
                        k = c.getColumnIndex("datetaken"); if (k >= 0 && !c.isNull(k)) mod = c.getLong(k);
                        if (mod <= 0) { k = c.getColumnIndex("last_modified"); if (k >= 0 && !c.isNull(k)) mod = c.getLong(k); }
                        if (mod <= 0) { k = c.getColumnIndex("date_modified"); if (k >= 0 && !c.isNull(k)) mod = c.getLong(k) * 1000L; }
                    }
                } catch (Exception ignored) { }
                if (mod <= 0) mod = System.currentTimeMillis();
                File f = new File(dir, System.currentTimeMillis() + "_" + i + "_" + name.replaceAll("[\\\\/:*?\"<>|]", "_"));
                try (InputStream in = cr.openInputStream(u); OutputStream os = new FileOutputStream(f)) {
                    if (in == null) throw new Exception("tidak bisa dibuka");
                    long done = 0, last = 0; int n;
                    while ((n = in.read(buf)) > 0) {
                        os.write(buf, 0, n); done += n;
                        if (done - last > (2 << 20)) { last = done; progress(i, uris.size(), done, size); }
                    }
                    progress(i, uris.size(), done, size);
                    String hdr = null, hdrErr = null;
                    if (Build.VERSION.SDK_INT >= 29 && isHdr(f)) {
                        File sdr = new File(dir, f.getName().replaceAll("\\.[^.]*$", "") + "_sdr.mp4");
                        try { toSdr(f, sdr, i, uris.size()); //noinspection ResultOfMethodCallIgnored
                            f.delete(); f = sdr; hdr = "sdr"; mime = "video/mp4"; }
                        catch (Exception e) { //noinspection ResultOfMethodCallIgnored
                            sdr.delete(); hdrErr = String.valueOf(e.getMessage()); }
                    }
                    JSObject o = new JSObject();
                    if (hdr != null) o.put("hdr", hdr);
                    if (hdrErr != null) o.put("hdrErr", hdrErr);
                    o.put("path", f.getAbsolutePath()); o.put("name", name); o.put("size", f.length());
                    o.put("mime", mime == null ? "video/mp4" : mime); o.put("lastModified", mod);
                    out.put(o);
                } catch (Exception e) {
                    //noinspection ResultOfMethodCallIgnored
                    f.delete();
                    JSObject o = new JSObject(); o.put("name", name); o.put("error", String.valueOf(e.getMessage())); out.put(o);
                }
            }
            JSObject r = new JSObject(); r.put("files", out); call.resolve(r);
        }).start();
    }

    /** Video dengan transfer HLG (7) atau PQ/ST2084 (6). */
    private static boolean isHdr(File f) {
        MediaExtractor ex = new MediaExtractor();
        try {
            ex.setDataSource(f.getAbsolutePath());
            for (int t = 0; t < ex.getTrackCount(); t++) {
                MediaFormat mf = ex.getTrackFormat(t);
                String m = mf.getString(MediaFormat.KEY_MIME);
                if (m == null || !m.startsWith("video/")) continue;
                if (m.equals("video/dolby-vision")) return true;
                if (mf.containsKey(MediaFormat.KEY_COLOR_TRANSFER)) {
                    int tr = mf.getInteger(MediaFormat.KEY_COLOR_TRANSFER);
                    return tr == MediaFormat.COLOR_TRANSFER_HLG || tr == MediaFormat.COLOR_TRANSFER_ST2084;
                }
                return false;
            }
        } catch (Exception ignored) {
        } finally { ex.release(); }
        return false;
    }

    /** HDR -> SDR (H.264) dengan tone mapping OpenGL Media3; suara disalin apa adanya, rotasi tetap. Dijalankan di thread utama, ditunggu di sini. */
    private void toSdr(File in, File out, int i, int n) throws Exception {
        final CountDownLatch done = new CountDownLatch(1);
        final Exception[] err = { null };
        final Transformer[] tr = { null };
        final Handler h = new Handler(Looper.getMainLooper());
        h.post(() -> {
            try {
                Transformer t = new Transformer.Builder(getContext())
                    .setVideoMimeType(MimeTypes.VIDEO_H264)
                    .addListener(new Transformer.Listener() {
                        @Override public void onCompleted(Composition c, ExportResult r) { done.countDown(); }
                        @Override public void onError(Composition c, ExportResult r, ExportException e) { err[0] = e; done.countDown(); }
                    })
                    .build();
                tr[0] = t;
                EditedMediaItem item = new EditedMediaItem.Builder(MediaItem.fromUri(Uri.fromFile(in))).build();
                Composition comp = new Composition.Builder(new EditedMediaItemSequence(item))
                    .setHdrMode(Composition.HDR_MODE_TONE_MAP_HDR_TO_SDR_USING_OPEN_GL)
                    .build();
                t.start(comp, out.getAbsolutePath());
            } catch (Exception e) { err[0] = e; done.countDown(); }
        });
        final ProgressHolder ph = new ProgressHolder();
        while (!done.await(400, TimeUnit.MILLISECONDS)) {
            h.post(() -> {
                Transformer t = tr[0];
                if (t != null && t.getProgress(ph) == Transformer.PROGRESS_STATE_AVAILABLE) {
                    JSObject e = new JSObject(); e.put("i", i); e.put("n", n); e.put("phase", "hdr"); e.put("pct", ph.progress);
                    notifyListeners("progress", e);
                }
            });
        }
        if (err[0] != null) throw err[0];
        if (!out.exists() || out.length() == 0) throw new Exception("hasil kosong");
    }

    private void progress(int i, int n, long done, long size) {
        JSObject e = new JSObject(); e.put("i", i); e.put("n", n); e.put("done", done); e.put("size", size);
        notifyListeners("progress", e);
    }

    @PluginMethod
    public void cleanup(PluginCall call) {
        File dir = new File(getContext().getFilesDir(), "import");
        File[] fs = dir.listFiles();
        if (fs != null) for (File f : fs) //noinspection ResultOfMethodCallIgnored
            f.delete();
        call.resolve();
    }
}
