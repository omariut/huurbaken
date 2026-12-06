// Approximate city centres so new leads can appear on the admin map without
// calling an external geocoding service (which would send owner data to a
// third party). Unknown cities simply get no coordinates.
const cityCentres: Record<string, [number, number]> = {
  amsterdam: [52.3676, 4.9041], rotterdam: [51.9244, 4.4777], utrecht: [52.0907, 5.1214],
  "den haag": [52.0705, 4.3007], "the hague": [52.0705, 4.3007], "s-gravenhage": [52.0705, 4.3007],
  eindhoven: [51.4416, 5.4697], groningen: [53.2194, 6.5665], haarlem: [52.3874, 4.6462],
  leiden: [52.1601, 4.497], nijmegen: [51.8126, 5.8372], arnhem: [51.9851, 5.8987],
  zwolle: [52.5168, 6.083], maastricht: [50.8514, 5.691], delft: [52.0116, 4.3571],
  breda: [51.5719, 4.7683], tilburg: [51.5555, 5.0913], almere: [52.3508, 5.2647],
  amersfoort: [52.1561, 5.3878], "den bosch": [51.6978, 5.3037], "s-hertogenbosch": [51.6978, 5.3037],
  berlin: [52.52, 13.405], hamburg: [53.5511, 9.9937], köln: [50.9375, 6.9603], koeln: [50.9375, 6.9603],
  cologne: [50.9375, 6.9603], düsseldorf: [51.2277, 6.7735], duesseldorf: [51.2277, 6.7735],
  leipzig: [51.3397, 12.3731], dresden: [51.0504, 13.7373], münchen: [48.1351, 11.582],
  muenchen: [48.1351, 11.582], munich: [48.1351, 11.582], "frankfurt am main": [50.1109, 8.6821],
  frankfurt: [50.1109, 8.6821], hannover: [52.3759, 9.732], münster: [51.9607, 7.6261],
  bremen: [53.0793, 8.8017], aachen: [50.7753, 6.0839], stuttgart: [48.7758, 9.1829],
  essen: [51.4556, 7.0116], dortmund: [51.5136, 7.4653], bonn: [50.7374, 7.0982],
};

export function approximateCoordinates(city: string): { lat: number; lng: number } | null {
  const hit = cityCentres[city.trim().toLowerCase()];
  return hit ? { lat: hit[0], lng: hit[1] } : null;
}
