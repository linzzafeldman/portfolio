export const artOfBeingAlone = {
  id: 'art-of-being-alone',
  title: 'ART OF BEING ALONE',
  dates: '29 September – 14 October 2026',
  location: 'Jerusalem',
} as const;

export function ArtOfBeingAlone() {
  return (
    <article className="site-frame art-detail">
      <a
        href="/exhibitions"
        className="inline-block mb-12 type-menu hover:opacity-50 transition-opacity text-black"
      >
        ← BACK TO EXHIBITIONS
      </a>
      <h2 className="mb-4 type-page">{artOfBeingAlone.title}</h2>
      <p className="mb-2 type-metadata">{artOfBeingAlone.dates} | {artOfBeingAlone.location}</p>
    </article>
  );
}
