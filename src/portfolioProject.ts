type ProjectImage = { src: string; alt: string; video?: boolean; caption?: string };
// A null entry reserves a frame until its artwork is available.
type ImageSet = (ProjectImage | null)[];

export type PortfolioProject = {
  name: string;
  credits: [label: string, value: string][];
  number: string;
  tone: 'dark' | 'light';
  cardOnly?: boolean;
  showArtworkPreviews?: boolean;
  darkenCard?: boolean;
  cardCover?: string;
  mobileCardCover?: string;
  coverPosition?: string;
  cover: ImageSet;
  sections: { title: string; text: string; images: ImageSet }[];
};

export function cardCoverSource(project: Pick<PortfolioProject, 'cardCover' | 'cover'>) {
  return project.cardCover ?? project.cover[0]?.src ?? '';
}
