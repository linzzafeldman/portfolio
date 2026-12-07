import type { Page } from '../pages';
import { ArtIndexRow } from './ArtIndexRow';
import { shelterCover } from './Shelter';
import { partingCover } from './Parting';
import { hikliCover } from './Hikli';
import { artOfBeingAlone } from './ArtOfBeingAlone';

interface Exhibition {
  id: Page;
  cover: string;
  title: string;
  dates: string;
  location: string;
  description?: string;
}

export const exhibitions: Exhibition[] = [
  { ...artOfBeingAlone, dates: '2026', location: 'Israel' },
  {
    id: 'shelter',
    cover: shelterCover,
    title: 'SHELTER',
    dates: '2024',
    location: 'Israel',
    description: 'A group exhibition exploring themes of safety, refuge, and belonging during challenging times.',
  },
  {
    id: 'parting',
    cover: partingCover,
    title: 'PARTING: stories of grief and letting go',
    dates: '2024',
    location: 'Israel',
    description: 'A powerful group exhibition examining loss, memory, and the process of letting go.',
  },
  {
    id: 'hikli',
    cover: hikliCover,
    title: 'HIKLI',
    dates: '2012',
    location: 'Russia',
    description: 'A group exhibition examining transitional spaces and moments of transformation.',
  },
];

export function Exhibitions() {
  return (
    <div className="site-frame">
      <h2 className="mb-12 type-page">EXHIBITIONS</h2>
      <div className="art-index">
        {exhibitions.map(exhibition => (
          <ArtIndexRow
            key={exhibition.id}
            {...exhibition}
            image={exhibition.cover}
            metadata={`${exhibition.dates} | ${exhibition.location}`}
          />
        ))}
      </div>
    </div>
  );
}
