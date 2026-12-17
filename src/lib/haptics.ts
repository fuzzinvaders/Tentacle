// SPDX-License-Identifier: AGPL-3.0-or-later
import { settings } from '$lib/stores/settings.svelte';

/** Courte vibration (retour haptique) si le réglage est actif et que l'appareil sait vibrer. */
export function buzz(ms = 10): void {
	if (typeof navigator === 'undefined' || !settings.values.haptics) return;
	try {
		navigator.vibrate?.(ms);
	} catch {
		/* vibration indisponible : sans effet */
	}
}
