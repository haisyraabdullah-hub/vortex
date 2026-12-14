package id.my.studiorilis.editorkegiatan;

import android.content.pm.ActivityInfo;
import android.os.Bundle;
import android.webkit.WebSettings;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(SaveToGalleryPlugin.class);   // simpan hasil export langsung ke Galeri
        registerPlugin(MediaImportPlugin.class);     // pilih & salin footage lewat Android (bukan lewat WebView)
        registerPlugin(KeepAwakePlugin.class);       // tahan layar menyala saat memutar / merender video
        super.onCreate(savedInstanceState);
        // Tablet (sisi terpendek >= 600 dp, mis. Galaxy Tab A11+): tata letak laptop, dikunci mendatar. HP tetap mengikuti putaran layar.
        if (getResources().getConfiguration().smallestScreenWidthDp >= 600) setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE);
        // Editor memutar video lewat kode (preview, salinan ringan, export) tanpa sentuhan langsung pada videonya.
        // WebView secara bawaan memblokir pemutaran seperti itu; izinkan.
        if (getBridge() != null && getBridge().getWebView() != null) {
            WebSettings ws = getBridge().getWebView().getSettings();
            ws.setMediaPlaybackRequiresUserGesture(false);
            ws.setTextZoom(100);   // tata letak editor dirancang untuk ukuran huruf normal; jangan ikut diperbesar oleh setelan font sistem
        }
    }
}
