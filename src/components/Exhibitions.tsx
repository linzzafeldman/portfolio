import type { Page } from '../pages';
import { ArtIndexRow } from './ArtIndexRow';
import shelterImage from '../images/index-previews/shelter.jpg';
import partingImage from '../images/index-previews/parting.jpg';
import hikliImage from '../images/index-previews/hikli.jpg';
import { artOfBeingAlone } from './ArtOfBeingAlone';

interface Exhibition {
  id: Page;
  image?: string;
  title: string;
  dates: string;
  location: string;
  description?: string;
}

export function Exhibitions() {
  const exhibitions: Exhibition[] = [
    { ...artOfBeingAlone, dates: '2026', location: 'Israel' },
    {
      id: 'shelter',
      image: shelterImage,
      title: 'SHELTER',
      dates: '2024',
      location: 'Israel',
      description: 'A group exhibition exploring themes of safety, refuge, and belonging during challenging times.',
    },
    {
      id: 'parting',
      image: partingImage,
      title: 'PARTING: stories of grief and letting go',
      dates: '2024',
      location: 'Israel',
      description: 'A powerful group exhibition examining loss, memory, and the process of letting go.',
    },
    {
      id: 'hikli',
      image: hikliImage,
      title: 'HIKLI',
      dates: '2012',
      location: 'Russia',
      description: 'A group exhibition examining transitional spaces and moments of transformation.',
    },
  ];


  return (
    <div className="site-frame">
      <h2 className="mb-12 type-page">EXHIBITIONS</h2>
      <div className="art-index">
        {exhibitions.map(exhibition => (
          <ArtIndexRow
            key={exhibition.id}
            {...exhibition}
            metadata={`${exhibition.dates} | ${exhibition.location}`}
          />
        ))}
      </div>
    </div>
  );
}
