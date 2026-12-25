export function formatFacilityAddress(facility: {
  streetName?: string;
  neighborhood?: string;
  ward?: string;
}) {
  return [facility.streetName, facility.neighborhood, facility.ward]
    .filter(Boolean)
    .join(', ');
}
