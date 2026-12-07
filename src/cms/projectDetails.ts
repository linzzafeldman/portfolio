type LegacyDetails = { metadata: string };
type ProjectDetails = { year: string; medium: string };
export type ArtworkDetails = LegacyDetails | ProjectDetails;

export function displayDetails(details: ArtworkDetails): string {
  if ('year' in details) return [details.year.trim(), details.medium.trim()].filter(Boolean).join(' | ');
  return details.metadata;
}

// Older publications stored both values in one field. Split only the first separator.
export function splitDetails<T extends LegacyDetails>(value: T) {
  const { metadata, ...rest } = value;
  const split = metadata.indexOf('|');
  if (split < 0) {
    const isYear = /^(?:\d|∞)/u.test(metadata.trim());
    return { ...rest, year: isYear ? metadata : '', medium: isYear ? '' : metadata };
  }
  return { ...rest, year: metadata.slice(0, split).trim(), medium: metadata.slice(split + 1).trim() };
}
