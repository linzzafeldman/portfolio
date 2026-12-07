import { ExhibitionDetail } from './ExhibitionDetail';
import { exhibitionMedia } from '../exhibitionMedia';
import poster from '../images/exhibitions/hikli/hikli_poster.jpg';
export { poster as hikliCover };

const { photos } = exhibitionMedia('hikli', 'hikli_poster', ['hikli04.jpg', 'hikli03.jpg', 'hikli02.jpg']);

export function Hikli() {
  return (
    <ExhibitionDetail title="HIKLI" dates="2012" location="Tyumen, Russia" cover={poster} gallery={photos}>
      <p className="type-lead">A group exhibition examining transitional spaces and moments of transformation through minimalist photography and installation.</p>
    </ExhibitionDetail>
  );
}
