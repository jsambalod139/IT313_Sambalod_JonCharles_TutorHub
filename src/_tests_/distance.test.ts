import {
  distanceM,
  canCheckIn,
} from '@/utils/distance';

describe('distanceM', () => {
  it('returns zero for identical coordinates', () => {
    const result = distanceM(
      8.4542,
      124.6319,
      8.4542,
      124.6319,
    );

    expect(result).toBe(0);
  });
});