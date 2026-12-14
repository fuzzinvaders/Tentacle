import { describe, it, expect } from 'vitest';
import { createRouteGuard } from './routeGuard';

function make(maxAgeMs = 1000) {
	let t = 0;
	const g = createRouteGuard({ maxAgeMs, now: () => t });
	return { g, advance: (ms: number) => (t += ms) };
}

describe('createRouteGuard', () => {
	it('relance au retour de la sortie si la lecture tournait au moment de la perte', () => {
		const { g } = make();
		g.routeLost(true);
		expect(g.routeBack()).toBe(true);
	});

	it('ne relance pas si c’était déjà en pause (pause voulue par l’utilisateur)', () => {
		const { g } = make();
		g.routeLost(false);
		expect(g.routeBack()).toBe(false);
	});

	it('un second signal de perte (déjà en pause) n’efface pas la mémoire', () => {
		const { g } = make();
		g.routeLost(true);
		g.routeLost(false);
		expect(g.routeBack()).toBe(true);
	});

	it('ne relance qu’une fois', () => {
		const { g } = make();
		g.routeLost(true);
		expect(g.routeBack()).toBe(true);
		expect(g.routeBack()).toBe(false);
	});

	it('ignore une reprise trop tardive', () => {
		const { g, advance } = make(1000);
		g.routeLost(true);
		advance(1001);
		expect(g.routeBack()).toBe(false);
	});

	it('cancel() : l’utilisateur a relancé lui-même, plus de reprise automatique', () => {
		const { g } = make();
		g.routeLost(true);
		g.cancel();
		expect(g.pending).toBe(false);
		expect(g.routeBack()).toBe(false);
	});
});
