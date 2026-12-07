import type { PortfolioProject } from './portfolioProject';

const nmpMark = { src: '/portfolio/logos/behance-iv-04.webp', alt: 'A stack of cookware silhouettes above the NMP initials' };

export const packagingProjects: PortfolioProject[] = [
  {
    name: 'NMP cookware', number: '001', tone: 'dark',
    credits: [['client', 'NevaMetallPosuda'], ['brand', 'NMP'], ['made for', 'Jekyll&Hyde']],
    cover: [{ src: '/portfolio/packaging/nmp/cookware-box.webp', alt: 'Navy NMP cookware box with a line drawing of a pan' }],
    sections: [
      { title: 'Packaging brief', text: 'Cookware packaging for NevaMetallPosuda.', images: [null, null] },
      { title: 'Brand mark', text: 'A stack of cookware silhouettes sits above the NMP initials.', images: [nmpMark, null] },
      { title: 'Pack details', text: 'A closer look at the product name, brand mark and information on the pack.', images: [null, null] },
    ],
  },
  {
    name: 'Russian Bread', number: '002', tone: 'light',
    credits: [['project', 'Russian Bread'], ['category', 'Bread packaging']],
    cover: [null],
    sections: [
      { title: 'Packaging brief', text: 'Packaging design for Russian Bread.', images: [null, null] },
      { title: 'Pack design', text: 'The front of the pack and the relationship between the name and the product.', images: [null, null] },
      { title: 'Pack details', text: 'Typography and product information at reading size.', images: [null, null] },
    ],
  },
  {
    name: '4Fresh', number: '003', tone: 'dark',
    credits: [['client', '[Client name]'], ['brand', '4Fresh']],
    cover: [null],
    sections: [
      { title: 'Packaging brief', text: '', images: [null, null] },
      { title: 'Pack design', text: '', images: [null, null] },
      { title: 'Pack details', text: '', images: [null, null] },
    ],
  },
  {
    name: 'Ясно Солнышко', number: '004', tone: 'light',
    credits: [['client', '[Client name]'], ['brand', 'Ясно Солнышко']],
    cover: [null],
    sections: [
      { title: 'Packaging brief', text: '', images: [null, null] },
      { title: 'Pack design', text: '', images: [null, null] },
      { title: 'Pack details', text: '', images: [null, null] },
    ],
  },
];
