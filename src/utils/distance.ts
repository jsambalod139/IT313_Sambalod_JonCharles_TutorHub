export const CHECK_IN_RADIUS_M = 200;

export function distanceM(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const earthRadius = 6371000;

  const rad = Math.PI / 180;

  const dLat = (lat2 - lat1) * rad;
  const dLng = (lng2 - lng1) * rad;

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * rad) *
      Math.cos(lat2 * rad) *
      Math.sin(dLng / 2) ** 2;

  return (
    2 *
    earthRadius *
    Math.asin(
      Math.sqrt(Math.min(1, a)),
    )
  );
}

export function canCheckIn(
  meters: number,
): boolean {
  return (
    meters >= 0 &&
    meters <= CHECK_IN_RADIUS_M
  );
}