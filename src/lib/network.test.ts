// SPDX-License-Identifier: AGPL-3.0-or-later
import { describe, it, expect } from 'vitest';
import { onCellular } from './network';

describe('onCellular', () => {
	it('détecte le réseau mobile', () => {
		expect(onCellular({ type: 'cellular' })).toBe(true);
	});
	it('ne bloque pas sur le Wi-Fi, l’Ethernet ou une information absente', () => {
		expect(onCellular({ type: 'wifi' })).toBe(false);
		expect(onCellular({ type: 'ethernet' })).toBe(false);
		expect(onCellular({})).toBe(false);
		expect(onCellular(null)).toBe(false);
	});
});
