/**
 * Item 55 P5: Home's Battle asks meta for a found player (`online: true`), every other request for a labelled AI.
 */
import { describe, expect, it } from 'vitest';
import { opponentOptions } from '../uiServices';

describe('the found-player request (item 55 P5)', () => {
  it('a Ranked request carries online; the labelled Ladder and the other modes do not', () => {
    expect(opponentOptions({ mode: 'ladder', format: 'short', online: true })).toEqual({ format: 'short', online: true });
    expect(opponentOptions({ mode: 'ladder', format: 'short' })).toEqual({ format: 'short' });
    expect(opponentOptions({ mode: 'conquest', general: 'pip' })).toEqual({ conquestGeneral: 'pip' });
  });
});
