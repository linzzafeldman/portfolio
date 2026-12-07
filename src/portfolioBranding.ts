import type { PortfolioProject } from './portfolioProject';

const getItArtwork = '/portfolio/branding/get-it';

export const brandingProjects: PortfolioProject[] = [
  {
    name: 'GET IT', credits: [['client', 'GET IT Business Consulting'], ['brand', 'GET IT']], number: '001', tone: 'dark',
    showArtworkPreviews: true,
    cover: [{ src: `${getItArtwork}/identity-overview.jpg`, alt: 'GET IT stationery, digital screens and campaign poster' }],
    sections: [
      {
        title: 'Challenge and solution', text: '', images: [
          { src: `${getItArtwork}/website.jpg`, alt: 'GET IT website on a laptop' },
          { src: `${getItArtwork}/station-poster.jpg`, alt: 'Illuminated GET IT poster in a station' },
        ],
      },
      {
        title: 'Identity', text: '', images: [
          { src: `${getItArtwork}/business-card.jpg`, alt: 'Navy GET IT business card with a pink graphic' },
          { src: `${getItArtwork}/brochure.jpg`, alt: 'GET IT brochure with an aerial view of a highway interchange' },
          { src: `${getItArtwork}/poster-spiral.jpg`, alt: 'GET IT poster with a pink spiral over a team photograph' },
          { src: `${getItArtwork}/poster-interchange.jpg`, alt: 'GET IT poster with a highway interchange and a pink arc' },
          { src: `${getItArtwork}/poster-laptop.jpg`, alt: 'GET IT poster with hands at a laptop and diagonal pink bars' },
          { src: `${getItArtwork}/poster-buildings.jpg`, alt: 'GET IT poster with an aerial city photograph and diagonal pink bars' },
        ],
      },
      { title: 'Brandbook', text: '', images: [null, null] },
    ],
  },
  {
    name: 'NOTIX', credits: [['client', 'Notix'], ['brand', 'NOTIX']], number: '002', tone: 'light',
    cover: [{ src: '/portfolio/logos/018.webp', alt: 'Notix wordmark' }],
    sections: [
      { title: 'Challenge and solution', text: '', images: [null, null] },
      { title: 'Identity', text: 'The Notix wordmark.', images: [{ src: '/portfolio/logos/018.webp', alt: 'Notix wordmark' }, null] },
      { title: 'Brandbook', text: '', images: [null, null] },
    ],
  },
  {
    name: 'connectish', number: '003', tone: 'dark',
    credits: [['client', '[Client name]'], ['brand', 'connectish']],
    cover: [null],
    sections: [
      { title: 'Challenge and solution', text: '', images: [null, null] },
      { title: 'Identity', text: '', images: [null, null] },
      { title: 'Brandbook', text: '', images: [null, null] },
    ],
  },
  {
    name: 'Panda Trading Systems', number: '004', tone: 'light',
    credits: [['client', '[Client name]'], ['brand', 'Panda Trading Systems']],
    cover: [null],
    sections: [
      { title: 'Challenge and solution', text: '', images: [null, null] },
      { title: 'Identity', text: '', images: [null, null] },
      { title: 'Brandbook', text: '', images: [null, null] },
    ],
  },
];
