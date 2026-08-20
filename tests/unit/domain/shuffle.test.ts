import { shuffle } from '../../../src/domain/shuffle';
import { FakeRandomNumberGenerator } from '../../helpers/FakeRandomNumberGenerator';

describe('shuffle', () => {
  it('does not mutate the input array', () => {
    const input = ['a', 'b', 'c'];
    shuffle(input, new FakeRandomNumberGenerator([0]));

    expect(input).toEqual(['a', 'b', 'c']);
  });

  it('returns a permutation containing exactly the same elements', () => {
    const input = ['a', 'b', 'c', 'd'];
    const result = shuffle(input, new FakeRandomNumberGenerator([0.1, 0.5, 0.9]));

    expect(result).toHaveLength(input.length);
    expect(result.sort()).toEqual([...input].sort());
  });

  it('applies the Fisher-Yates swaps determined by the generator', () => {
    // For [a, b, c]: i=2 -> j=floor(rng()*3), i=1 -> j=floor(rng()*2).
    // rng sequence [0, 0] swaps index 2 with 0, then index 1 with 0:
    // [a, b, c] -> [c, b, a] -> [b, c, a].
    const result = shuffle(['a', 'b', 'c'], new FakeRandomNumberGenerator([0, 0]));

    expect(result).toEqual(['b', 'c', 'a']);
  });

  it('keeps the original order when the generator always returns a value just under 1', () => {
    const input = ['a', 'b', 'c', 'd', 'e'];
    const result = shuffle(input, new FakeRandomNumberGenerator([0.9999]));

    expect(result).toEqual(input);
  });
});
