package one.and4.music;

import android.Manifest;
import android.content.Intent;
import android.os.Build;

import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

/** JS: Capacitor.Plugins.BackgroundAudio.start({title, text}) / stop(). Called by the website while music plays. */
@CapacitorPlugin(
        name = "BackgroundAudio",
        permissions = { @Permission(alias = "notifications", strings = { Manifest.permission.POST_NOTIFICATIONS }) }
)
public class BackgroundAudioPlugin extends Plugin {

    @PluginMethod
    public void start(PluginCall call) {
        if (Build.VERSION.SDK_INT >= 33 && getPermissionState("notifications") != PermissionState.GRANTED) {
            // Ask once; the service keeps the music alive even if the user declines (the notification is then just hidden).
            requestPermissionForAlias("notifications", call, "afterNotificationPermission");
            return;
        }
        launch(call);
    }

    @PermissionCallback
    private void afterNotificationPermission(PluginCall call) {
        launch(call);
    }

    private void launch(PluginCall call) {
        Intent intent = new Intent(getContext(), AudioKeepAliveService.class);
        intent.putExtra("title", call.getString("title", "4and.one"));
        intent.putExtra("text", call.getString("text", "Playing"));
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) getContext().startForegroundService(intent);
            else getContext().startService(intent);
            call.resolve(new JSObject().put("running", true));
        } catch (Exception e) {
            call.reject("Could not start background playback: " + e.getMessage());
        }
    }

    @PluginMethod
    public void stop(PluginCall call) {
        getContext().stopService(new Intent(getContext(), AudioKeepAliveService.class));
        call.resolve(new JSObject().put("running", false));
    }
}
