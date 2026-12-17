// SPDX-License-Identifier: AGPL-3.0-or-later
import { untrack } from 'svelte';
import { pushState } from '$app/navigation';
import { page } from '$app/state';

/**
 * Pile de « couches » (plein écran, fiche d'album, menu…) branchée sur l'historique du navigateur,
 * pour que le bouton Retour d'Android (ou le geste retour) ferme la couche du dessus au lieu de
 * quitter l'application. Sans plugin natif : la WebView transmet Retour à `history.back()` tant
 * qu'il reste une entrée d'historique, et quitte seulement quand il n'y en a plus.
 *
 * Chaque couche ajoutée pousse une entrée d'historique (routage superficiel SvelteKit, même URL,
 * état `{ depth }`). Retour → `depth` diminue → `syncFromHistory` ferme les couches en trop.
 * Fermer une couche depuis l'application retire son entrée avec `history.back()`.
 */
type Layer = { close: () => void };
const stack: Layer[] = [];

/** Ajoute une couche ; renvoie la fonction à appeler quand l'application la ferme elle-même. */
export function pushLayer(close: () => void): () => void {
	const layer: Layer = { close };
	stack.push(layer);
	try {
		// `pushState` lit l'état de la page de façon réactive : sans `untrack`, l'effet qui nous appelle
		// se ré-exécuterait à chaque changement d'historique et empilerait une couche de trop.
		const depth = stack.length;
		untrack(() => pushState('', { depth }));
	} catch {
		// Routeur pas encore prêt (ou hors navigateur) : la couche existe sans entrée d'historique.
		stack.pop();
		return () => {};
	}
	return () => {
		const i = stack.indexOf(layer);
		if (i === -1) return; // déjà fermée par le bouton Retour
		stack.splice(i, 1);
		// Hors du contexte réactif (nettoyage d’effet) : SvelteKit met son état à jour au retour.
		if (untrack(() => page.state.depth ?? 0) > stack.length) setTimeout(() => history.back(), 0);
	};
}

/** Appelé quand l'historique change : ferme les couches au-dessus de la profondeur courante. */
export function syncFromHistory(depth: number) {
	while (stack.length > depth) stack.pop()?.close();
}

/**
 * À appeler dans l'initialisation d'un composant : tant que `isOpen()` est vrai, une couche est
 * enregistrée ; `close` est appelé si l'utilisateur fait Retour. `isOpen` passe par un `$derived`,
 * donc seule une vraie bascule ouvert/fermé pousse ou retire une entrée d'historique.
 */
export function trackLayer(isOpen: () => boolean, close: () => void) {
	const open = $derived.by(isOpen);
	$effect(() => {
		if (!open) return;
		const release = untrack(() => pushLayer(close));
		return release;
	});
}
