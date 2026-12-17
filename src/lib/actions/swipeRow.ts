// SPDX-License-Identifier: AGPL-3.0-or-later
import { buzz } from '$lib/haptics';

export type SwipeRowOptions = {
	/** Glisser vers la droite (ex. « Lire ensuite »). */
	onRight?: () => void;
	/** Glisser vers la gauche (ex. « Ajouter à la file »). */
	onLeft?: () => void;
};

const THRESHOLD = 72; // px pour valider le geste
const START = 12; // px avant de considérer le geste comme horizontal

/**
 * Geste de balayage sur une ligne de liste (tactile uniquement) : la ligne suit le doigt, et si le
 * déplacement dépasse le seuil, l'action de ce côté est déclenchée avant que la ligne ne revienne.
 * Le défilement vertical reste libre (`touch-action: pan-y`), et le clic qui suit un balayage est
 * annulé pour ne pas lancer le titre par erreur.
 */
export function swipeRow(node: HTMLElement, initial: SwipeRowOptions) {
	let opts = initial;
	let startX = 0;
	let startY = 0;
	let dx = 0;
	let tracking = false;
	let engaged = false;

	node.style.touchAction = 'pan-y';

	function reset() {
		node.style.transition = 'transform 0.16s ease-out';
		node.style.transform = '';
		engaged = false;
		tracking = false;
		dx = 0;
	}

	function down(e: PointerEvent) {
		if (e.pointerType === 'mouse') return;
		tracking = true;
		engaged = false;
		startX = e.clientX;
		startY = e.clientY;
		dx = 0;
		node.style.transition = '';
	}

	function move(e: PointerEvent) {
		if (!tracking) return;
		const mx = e.clientX - startX;
		const my = e.clientY - startY;
		if (!engaged) {
			if (Math.abs(my) > START && Math.abs(my) > Math.abs(mx)) {
				tracking = false; // geste vertical : c'est un défilement
				return;
			}
			if (Math.abs(mx) < START) return;
			engaged = true;
		}
		const wants = mx > 0 ? opts.onRight : opts.onLeft;
		dx = wants ? mx : mx * 0.25; // résistance quand rien n'est prévu de ce côté
		node.style.transform = `translateX(${Math.max(-120, Math.min(120, dx))}px)`;
	}

	function up() {
		if (!tracking) return;
		const done = engaged && Math.abs(dx) >= THRESHOLD;
		const action = dx > 0 ? opts.onRight : opts.onLeft;
		if (engaged) {
			// Le clic synthétisé après le relâchement ne doit pas lancer le titre.
			const swallow = (ev: Event) => ev.stopPropagation();
			node.addEventListener('click', swallow, { capture: true, once: true });
			setTimeout(() => node.removeEventListener('click', swallow, { capture: true }), 400);
		}
		reset();
		if (done && action) {
			buzz(18);
			action();
		}
	}

	node.addEventListener('pointerdown', down);
	node.addEventListener('pointermove', move);
	node.addEventListener('pointerup', up);
	node.addEventListener('pointercancel', reset);

	return {
		update(next: SwipeRowOptions) {
			opts = next;
		},
		destroy() {
			node.removeEventListener('pointerdown', down);
			node.removeEventListener('pointermove', move);
			node.removeEventListener('pointerup', up);
			node.removeEventListener('pointercancel', reset);
		}
	};
}
