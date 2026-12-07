import { ExhibitionDetail } from './ExhibitionDetail';
import { exhibitionMedia } from '../exhibitionMedia';
import poster from '../images/exhibitions/grieving/parting_poster.jpg';
export { poster as partingCover };

const { photos } = exhibitionMedia('grieving', 'parting_poster');

export function Parting() {
  return (
    <ExhibitionDetail title="PARTING: stories of grief and letting go" dates="2024" location="Tel Aviv, Israel" cover={poster} gallery={photos}>
      <p className="type-lead">A powerful group exhibition examining loss, memory, and the process of letting go through stark black and white imagery.</p>
    </ExhibitionDetail>
  );
}
