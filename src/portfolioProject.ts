type ProjectImage = { src: string; alt: string; video?: boolean };
// A null entry reserves a frame until its artwork is available.
type ImageSet = (ProjectImage | null)[];

export type PortfolioProject = {
  name: string;
  credits: [label: string, value: string][];
  number: string;
  tone: 'dark' | 'light';
  showArtworkPreviews?: boolean;
  coverPosition?: string;
  cover: ImageSet;
  sections: { title: string; text: string; images: ImageSet }[];
};
