import { Capacitor, registerPlugin, type PluginListenerHandle } from '@capacitor/core';

/**
 * Sortie audio Bluetooth (Android uniquement) — plugin natif `AudioRoutePlugin`.
 *
 * Quand la voiture / le casque décroche, Android bascule le son sur le haut-parleur du téléphone
 * et la page web continue de jouer : on veut une PAUSE, pas un concert surprise dans la poche.
 * Le plugin émet :
 *  - `routeLost`  : la sortie vient de disparaître (ACTION_AUDIO_BECOMING_NOISY ou retrait d'un
 *                   périphérique Bluetooth de sortie) ;
 *  - `routeBack`  : un périphérique Bluetooth de sortie vient d'apparaître.
 *
 * Sur le web (ou si le plugin manque), `watchAudioRoute` est un no-op.
 */
type AudioRoutePlugin = {
	addListener(event: 'routeLost' | 'routeBack', cb: () => void): Promise<PluginListenerHandle>;
};

const AudioRoute = registerPlugin<AudioRoutePlugin>('AudioRoute');

export function watchAudioRoute(handlers: { onLost: () => void; onBack: () => void }): () => void {
	if (!Capacitor.isNativePlatform()) return () => {};
	const subs: Promise<PluginListenerHandle>[] = [
		AudioRoute.addListener('routeLost', handlers.onLost),
		AudioRoute.addListener('routeBack', handlers.onBack)
	];
	// Plugin absent (ancienne APK, ou erreur) : on ignore, ce n'est qu'un confort.
	for (const s of subs) s.catch(() => {});
	return () => {
		for (const s of subs) s.then((h) => h.remove()).catch(() => {});
	};
}
