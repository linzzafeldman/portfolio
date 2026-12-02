type BrandingImage = { src: string; alt: string };
// A null entry reserves a frame until its artwork is available.
type ImageSet = (BrandingImage | null)[];

export type BrandingProject = {
  client: string;
  brand: string;
  number: string;
  tone: 'dark' | 'light';
  cover: ImageSet;
  sections: { title: string; text: string; images: ImageSet }[];
};

export const brandingProjects: BrandingProject[] = [
  {
    client: 'GET IT Business Consulting', brand: 'GET IT', number: '001', tone: 'dark',
    cover: [null],
    sections: [
      { title: 'Challenge and solution', text: '', images: [null, null] },
      { title: 'Identity', text: '', images: [null, null] },
      { title: 'Brandbook', text: '', images: [null, null] },
    ],
  },
  {
    client: 'Notix', brand: 'NOTIX', number: '002', tone: 'light',
    cover: [{ src: '/portfolio/logos/018.webp', alt: 'Notix wordmark' }],
    sections: [
      { title: 'Challenge and solution', text: '', images: [null, null] },
      { title: 'Identity', text: 'The Notix wordmark.', images: [{ src: '/portfolio/logos/018.webp', alt: 'Notix wordmark' }, null] },
      { title: 'Brandbook', text: '', images: [null, null] },
    ],
  },
];
