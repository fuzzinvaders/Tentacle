package space.fuzzonaut.tentacle;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.media.AudioDeviceCallback;
import android.media.AudioDeviceInfo;
import android.media.AudioManager;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import androidx.core.content.ContextCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Surveille la SORTIE audio pour que la lecture se mette en PAUSE quand le Bluetooth (voiture,
 * casque) décroche, au lieu de continuer sur le haut-parleur du téléphone, et puisse reprendre
 * quand il revient. La décision (pause / reprise) est prise côté JS ; ici on ne fait que
 * relayer deux événements :
 *
 *  - "routeLost" : ACTION_AUDIO_BECOMING_NOISY (casque filaire débranché, A2DP coupé) OU retrait
 *    d'un périphérique Bluetooth de sortie. Les deux peuvent arriver pour une même coupure : le
 *    côté JS ignore le doublon (déjà en pause).
 *  - "routeBack" : un périphérique Bluetooth de sortie vient d'apparaître.
 *
 * Seuls A2DP / BLE audio / appareil auditif comptent : le profil SCO (téléphonie) apparaît et
 * disparaît à chaque appel et ne doit pas interrompre la musique.
 */
@CapacitorPlugin(name = "AudioRoute")
public class AudioRoutePlugin extends Plugin {
    private BroadcastReceiver noisyReceiver;
    private AudioDeviceCallback deviceCallback;
    private AudioManager audioManager;

    @Override
    public void load() {
        Context ctx = getContext();
        audioManager = (AudioManager) ctx.getSystemService(Context.AUDIO_SERVICE);

        noisyReceiver = new BroadcastReceiver() {
            @Override
            public void onReceive(Context context, Intent intent) {
                if (AudioManager.ACTION_AUDIO_BECOMING_NOISY.equals(intent.getAction())) {
                    notifyListeners("routeLost", new JSObject());
                }
            }
        };
        ContextCompat.registerReceiver(
                ctx,
                noisyReceiver,
                new IntentFilter(AudioManager.ACTION_AUDIO_BECOMING_NOISY),
                ContextCompat.RECEIVER_NOT_EXPORTED);

        deviceCallback = new AudioDeviceCallback() {
            @Override
            public void onAudioDevicesAdded(AudioDeviceInfo[] added) {
                if (hasBluetoothOutput(added)) notifyListeners("routeBack", new JSObject());
            }

            @Override
            public void onAudioDevicesRemoved(AudioDeviceInfo[] removed) {
                if (hasBluetoothOutput(removed)) notifyListeners("routeLost", new JSObject());
            }
        };
        audioManager.registerAudioDeviceCallback(deviceCallback, new Handler(Looper.getMainLooper()));
    }

    private static boolean hasBluetoothOutput(AudioDeviceInfo[] devices) {
        for (AudioDeviceInfo d : devices) {
            if (!d.isSink()) continue;
            int t = d.getType();
            if (t == AudioDeviceInfo.TYPE_BLUETOOTH_A2DP || t == AudioDeviceInfo.TYPE_HEARING_AID) return true;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S && t == AudioDeviceInfo.TYPE_BLE_HEADSET) {
                return true;
            }
        }
        return false;
    }

    @Override
    protected void handleOnDestroy() {
        try {
            if (noisyReceiver != null) getContext().unregisterReceiver(noisyReceiver);
            if (audioManager != null && deviceCallback != null) {
                audioManager.unregisterAudioDeviceCallback(deviceCallback);
            }
        } catch (RuntimeException ignored) {
            // déjà désenregistrés : rien à faire
        }
        super.handleOnDestroy();
    }
}
