export function formatFacilityAddress(facility: {
  streetName?: string | null;
  neighborhood?: string | null;
  ward?: string | null;
}) {
  return [facility.streetName, facility.neighborhood, facility.ward]
    .filter(Boolean)
    .join(', ');
}
