// SPDX-License-Identifier: AGPL-3.0-or-later
import type { JellyfinItem } from '$lib/types';

/**
 * Réduit une liste de titres écoutés à des albums distincts (dédoublonnage par AlbumId), en
 * gardant l'ordre d'arrivée (récent d'abord / plus écouté d'abord) pour que la rangée d'albums
 * conserve ce classement. Jellyfin suit l'historique au niveau du titre : on regroupe côté client.
 */
export function albumsFromSongs(songs: JellyfinItem[], limit: number): JellyfinItem[] {
	const seen = new Set<string>();
	const out: JellyfinItem[] = [];
	for (const s of songs) {
		const id = s.AlbumId;
		if (!id || seen.has(id)) continue;
		seen.add(id);
		out.push({
			Id: id,
			Name: s.Album ?? 'Album inconnu',
			Type: 'MusicAlbum',
			AlbumArtist: s.AlbumArtist ?? s.Artists?.[0],
			ImageTags: s.AlbumPrimaryImageTag ? { Primary: s.AlbumPrimaryImageTag } : undefined
		});
		if (out.length >= limit) break;
	}
	return out;
}
