package id.go.kalselprov.disbunnak.lensasepekan;

import android.content.pm.ActivityInfo;
import android.graphics.Color;
import android.os.Bundle;
import android.webkit.WebSettings;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(SaveToGalleryPlugin.class);   // simpan hasil render langsung ke Galeri (Movies/Lensa Sepekan)
        registerPlugin(MediaImportPlugin.class);     // pilih & salin video/foto lewat pemilih Android (bukan lewat WebView)
        registerPlugin(KeepAwakePlugin.class);       // layar tetap menyala saat memutar pratinjau / merender
        super.onCreate(savedInstanceState);
        // tampilan HP ala CapCut dirancang tegak
        setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_PORTRAIT);
        getWindow().setStatusBarColor(Color.BLACK);
        getWindow().setNavigationBarColor(Color.rgb(16, 16, 16));
        if (getBridge() != null && getBridge().getWebView() != null) {
            WebSettings ws = getBridge().getWebView().getSettings();
            ws.setMediaPlaybackRequiresUserGesture(false);   // pratinjau memutar video lewat kode
            ws.setTextZoom(100);                             // ukuran huruf sistem tidak merusak tata letak
        }
    }
}
