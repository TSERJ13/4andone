package one.and4.music;

import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.WebView;

import com.getcapacitor.BridgeActivity;

import java.util.regex.Pattern;

public class MainActivity extends BridgeActivity {
    private static final Pattern B64URL = Pattern.compile("^[A-Za-z0-9_-]+$");

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(BackgroundAudioPlugin.class);
        super.onCreate(savedInstanceState);
    }

    /** Telegram sign-in finished in the browser and came back as and4music://auth?d=... */
    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        Uri data = intent == null ? null : intent.getData();
        if (data == null || !"and4music".equals(data.getScheme())) return;
        String d = data.getQueryParameter("d");
        if (d == null || !B64URL.matcher(d).matches()) return;
        final WebView web = getBridge() == null ? null : getBridge().getWebView();
        if (web == null) return;
        final String js = "window.__pendingTgAuth=\"" + d + "\";if(window.__nativeTelegramAuth){window.__nativeTelegramAuth();}";
        web.post(() -> web.evaluateJavascript(js, null));
    }
}
