export function splitExhibitionDates(dates: string) {
  // Some older entries contain just a year, others use month names or ISO dates.
  const parts = dates.split(/\s*[–—]\s*|\s+-\s+|(?<=\d{2}\.\d{2}\.\d{4})-(?=\d{2}\.\d{2}\.\d{4})/);
  return { start: parts[0], end: parts.slice(1).join('–') };
}

export function formatExhibitionDates(start: string, end: string) {
  return [start.trim(), end.trim()].filter(Boolean).join('–');
}
