import type { Page } from '../pages';
import { ArtIndexRow } from './ArtIndexRow';
import oneofakindImage from '../images/index-previews/oneofakind.jpg';
import womenImage from '../images/index-previews/women.jpg';
import frequenciesImage from '../images/index-previews/frequencies.jpg';
import twistersImage from '../images/index-previews/twisters.jpg';
import talkingmouseImage from '../images/index-previews/talkingmouse.jpg';
import anatomyImage from '../images/index-previews/anatomy.jpg';
import variousartImage from '../images/index-previews/variousart.jpg';

interface Project {
  id: Page;
  image: string;
  title: string;
  year: string;
  medium: string;
  description: string;
}

export function Projects() {
  const projects: Project[] = [
    {
      id: 'oneofakind',
      image: oneofakindImage,
      title: 'ONE OF A KIND',
      year: '2025',
      medium: 'Digital Art, AI, Vector Art',
      description: 'The series presents abstract, living shapes that hover between randomness and recognition, as if each were a fleeting signal, a momentary birth of a familiar form emerging from a repetitive pattern of radio waves.',
    },
    {
      id: 'women',
      image: womenImage,
      title: 'WOMEN',
      year: '2010-2014',
      medium: 'Digital Art, Vector Art',
      description: 'Research on emotional instability, fragility, loss and growth.',
    },
    {
      id: 'frequencies',
      image: frequenciesImage,
      title: 'FREQUENCIES',
      year: '∞',
      medium: 'Canvas, Acrylic',
      description: 'A series of paintings and graphic arts exploring wave theory through surface.',
    },
    {
      id: 'twisters',
      image: twistersImage,
      title: 'TWISTERS',
      year: '2017-2021',
      medium: '3D, Video Art, Digital Art',
      description: 'A meditation on duality, examining how shadows define form and light creates meaning in our visual experience.',
    },
    {
      id: 'talkingmouse',
      image: talkingmouseImage,
      title: 'DECONSTRUCTION OF THE TALKING MOUSE',
      year: '2009-2013',
      medium: 'Digital Art',
      description: 'Embodiment of one depression',
    },
    {
      id: 'anatomy',
      image: anatomyImage,
      title: 'AN ATOMY',
      year: '2011',
      medium: 'Digital Art, Vector Art',
      description: '"an_atomy" explores the possibility of conveying subtle human emotions through digital vector graphics, using hand gestures as its primary subject.',
    },
    {
      id: 'variousart',
      image: variousartImage,
      title: 'VARIOUS ART',
      year: '∞',
      medium: 'Digital Art, Vector Art, 3D Art, Video Art',
      description: '.',
    },
  ];

  return (
    <div className="site-frame">
      <h2 className="mb-12 type-page">PROJECTS</h2>
      <div className="art-index">
        {projects.map(project => (
          <ArtIndexRow
            key={project.id}
            {...project}
            metadata={`${project.year} | ${project.medium}`}
          />
        ))}
      </div>
    </div>
  );
}
