import { ExhibitionDetail } from './ExhibitionDetail';
import { exhibitionMedia } from '../exhibitionMedia';
import poster from '../images/exhibitions/shelter/ShelterExhibition_Poster.jpeg';
export { poster as shelterCover };

const { photos } = exhibitionMedia('shelter', 'ShelterExhibition_Poster', ['ShelterExhibition03.jpg']);

export function Shelter() {
  return (
    <ExhibitionDetail title="SHELTER" dates="2024" location="Akko, Israel" curator="Vera Gailis" cover={poster} gallery={photos}>
      <p className="type-lead">The "Shelter Exhibition" in Akko, Israel, refers to the MiklatArt Project by Vera Gailis, a community art initiative turning public bomb shelters into vibrant, hopeful art spaces with murals by local artists and residents, transforming scary places into points of connection and beauty during challenging times, with a specific project opening in Acre (Akko) in July 2024 as a "community laboratory" for the project.</p>
    </ExhibitionDetail>
  );
}
