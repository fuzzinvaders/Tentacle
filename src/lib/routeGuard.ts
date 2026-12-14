/**
 * Mémoire d'une « pause forcée par la perte de la sortie audio » (Bluetooth de la voiture qui
 * décroche, casque débranché), pour pouvoir REPRENDRE quand la sortie revient — mais seulement
 * dans ce cas :
 *  - une pause demandée par l'utilisateur n'est jamais relancée toute seule ;
 *  - une reprise trop tardive (le lendemain, en remontant dans la voiture) est ignorée.
 *
 * Pur (horloge injectable) pour être testé sans Android.
 */
export function createRouteGuard(opts: { maxAgeMs: number; now?: () => number }) {
	const now = opts.now ?? Date.now;
	let lostAt: number | null = null;

	return {
		/** La sortie audio vient de disparaître. `wasPlaying` : la lecture tournait-elle ? */
		routeLost(wasPlaying: boolean): void {
			// Un 2e signal de perte (le système en envoie souvent deux) arrive quand la lecture est
			// déjà en pause : il ne doit pas effacer la mémoire du premier.
			if (wasPlaying) lostAt = now();
		},
		/** La sortie est revenue : faut-il relancer ? Consomme la mémoire dans tous les cas. */
		routeBack(): boolean {
			const ok = lostAt !== null && now() - lostAt <= opts.maxAgeMs;
			lostAt = null;
			return ok;
		},
		/** L'utilisateur a repris la main (lecture lancée) : on oublie. */
		cancel(): void {
			lostAt = null;
		},
		get pending(): boolean {
			return lostAt !== null;
		}
	};
}
