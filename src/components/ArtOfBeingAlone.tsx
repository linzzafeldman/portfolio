import { ExhibitionDetail } from './ExhibitionDetail';
import { exhibitionMedia } from '../exhibitionMedia';
import coverArtwork from '../images/projects/frequencies/004_OlgaFeldman_AsAboveSoBelow.jpg';

const { cover, photos } = exhibitionMedia('art-of-being-alone', 'cover');

export const artOfBeingAlone = {
  id: 'art-of-being-alone',
  title: 'ART OF BEING ALONE',
  cover: cover ?? coverArtwork,
  dates: '29 September – 14 October 2026',
  location: 'TaLis Gallery, Jerusalem, Israel',
} as const;

// Show sample artwork in the local layout preview until exhibition photos arrive.
const previews = import.meta.env.DEV && !photos.length
  ? Object.values(import.meta.glob<string>('../images/projects/frequencies/0{08,09,10,13,14,15,16}_*.jpg', {
    eager: true, query: '?url', import: 'default',
  }))
  : [];
const gallery = photos.length ? photos : previews;
const photoLabel = photos.length ? 'Exhibition photograph' : 'Preview artwork';

export function ArtOfBeingAlone() {
  return (
    <ExhibitionDetail {...artOfBeingAlone} curator="Kate Finkelstein"
      coverAlt={cover ? 'Art of Being Alone exhibition cover' : 'As Above So Below by Olga Feldman'}
      gallery={gallery} photoLabel={photoLabel} photoCredit="Photo by Mikhail Korotkóv">
      <p className="type-lead">How long does it take to be alone with a picture? At first the eye looks for a place to settle. It follows a line, loses its way, then finds the same line again.</p>
      <p>In that small interval, looking becomes a private activity. A shape that felt still a moment ago begins to shift. The invitation is simply to stay a little longer and see what changes.</p>
    </ExhibitionDetail>
  );
}
