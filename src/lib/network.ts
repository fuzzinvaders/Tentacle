// SPDX-License-Identifier: AGPL-3.0-or-later

/** Sous-ensemble de la Network Information API dont on a besoin. */
export type NetworkInfoLike = { type?: string; saveData?: boolean } | null | undefined;

/**
 * Vrai si l'appareil est sur le réseau mobile (donnée facturée). Sur Android (WebView/Chrome),
 * `navigator.connection.type` vaut « cellular » ou « wifi ». Quand l'information n'existe pas
 * (ordinateur, navigateur sans l'API), on considère que ce n'est PAS du mobile : on ne bloque pas
 * un téléchargement sur une simple absence d'information.
 */
export function onCellular(info?: NetworkInfoLike): boolean {
	const c =
		info !== undefined
			? info
			: typeof navigator !== 'undefined'
				? (navigator as Navigator & { connection?: NetworkInfoLike }).connection
				: null;
	return c?.type === 'cellular';
}
