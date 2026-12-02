import type { PortfolioProject } from './portfolioProject';

export const brandingProjects: PortfolioProject[] = [
  {
    name: 'GET IT', credits: [['client', 'GET IT Business Consulting'], ['brand', 'GET IT']], number: '001', tone: 'dark',
    cover: [null],
    sections: [
      { title: 'Challenge and solution', text: '', images: [null, null] },
      { title: 'Identity', text: '', images: [null, null] },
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
