package id.go.kalselprov.disbunnak.lensasepekan;

import android.view.WindowManager;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Menahan layar tetap menyala selama video diputar atau hasil diekspor.
 *
 * WebView menggambar pratinjau lewat canvas dan memutar video tanpa sentuhan pada layar, sehingga
 * Android menganggap tidak ada aktivitas dan mematikan layar di tengah pemutaran atau saat merender.
 * Flag FLAG_KEEP_SCREEN_ON pada jendela mencegahnya, dan otomatis hilang saat aplikasi ditinggalkan.
 *
 * Dipanggil dari JavaScript: Capacitor.Plugins.KeepAwake.tahan() / .lepas().
 */
@CapacitorPlugin(name = "KeepAwake")
public class KeepAwakePlugin extends Plugin {

    private void setFlag(final boolean nyala) {
        final android.app.Activity act = getActivity();
        if (act == null) return;
        act.runOnUiThread(() -> {
            if (nyala) {
                act.getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            } else {
                act.getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            }
        });
    }

    @PluginMethod
    public void tahan(PluginCall call) {
        setFlag(true);
        JSObject ret = new JSObject();
        ret.put("nyala", true);
        call.resolve(ret);
    }

    @PluginMethod
    public void lepas(PluginCall call) {
        setFlag(false);
        JSObject ret = new JSObject();
        ret.put("nyala", false);
        call.resolve(ret);
    }
}
