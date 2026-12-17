// SPDX-License-Identifier: AGPL-3.0-or-later
import { describe, it, expect } from 'vitest';
import { albumsFromSongs } from './albums';
import type { JellyfinItem } from './types';

const song = (id: string, albumId?: string, album = 'A'): JellyfinItem =>
	({ Id: id, Name: id, Type: 'Audio', AlbumId: albumId, Album: album, AlbumArtist: 'X' }) as JellyfinItem;

describe('albumsFromSongs', () => {
	it('dédoublonne par album en gardant l’ordre', () => {
		const out = albumsFromSongs([song('1', 'a'), song('2', 'b'), song('3', 'a')], 10);
		expect(out.map((a) => a.Id)).toEqual(['a', 'b']);
	});
	it('ignore les titres sans album et respecte la limite', () => {
		const out = albumsFromSongs([song('1'), song('2', 'a'), song('3', 'b'), song('4', 'c')], 2);
		expect(out.map((a) => a.Id)).toEqual(['a', 'b']);
	});
	it('reprend le nom, l’artiste et la pochette', () => {
		const s = { ...song('1', 'a', 'Mon album'), AlbumPrimaryImageTag: 'tag' } as JellyfinItem;
		const [a] = albumsFromSongs([s], 1);
		expect(a.Name).toBe('Mon album');
		expect(a.AlbumArtist).toBe('X');
		expect(a.ImageTags?.Primary).toBe('tag');
	});
});
