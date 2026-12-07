import type { PortfolioProject } from './portfolioProject';

const getItArtwork = '/portfolio/branding/get-it';
const getProjectArtwork = '/portfolio/branding/get-project';
const notixArtwork = '/portfolio/branding/notix';
const connectishArtwork = '/portfolio/branding/connectish';
const pandaArtwork = '/portfolio/branding/panda';
const nmpArtwork = '/portfolio/branding/nmp';

export const brandingProjects: PortfolioProject[] = [
  {
    name: 'GET IT', credits: [['client', 'GET IT Business Consulting'], ['brand', 'GET IT']], number: '001', tone: 'dark',
    showArtworkPreviews: true,
    cover: [{ src: `${getItArtwork}/identity-overview.jpg`, alt: 'GET IT stationery, digital screens and campaign poster' }],
    sections: [
      {
        title: 'Challenge and solution',
        text: 'A pink capsule from the GET IT wordmark became a repeatable shape for the website and campaign posters. It frames the photographs and picks out the headline across both formats.', images: [
          { src: `${getItArtwork}/website.jpg`, alt: 'GET IT website on a laptop' },
          { src: `${getItArtwork}/station-poster.jpg`, alt: 'Illuminated GET IT poster in a station' },
        ],
      },
      {
        title: 'Identity',
        text: 'On the business card, the graphic fits in one corner. On brochures and posters, the same curves and diagonal bands spread across photographs of people, buildings and roads.', images: [
          { src: `${getItArtwork}/diagonal-overview.webp`, alt: 'Diagonal montage of GET IT stationery, website and pink campaign posters' },
          { src: `${getItArtwork}/business-card.jpg`, alt: 'Navy GET IT business card with a pink graphic' },
          { src: `${getItArtwork}/brochure.jpg`, alt: 'GET IT brochure with an aerial view of a highway interchange' },
          { src: `${getItArtwork}/poster-spiral.jpg`, alt: 'GET IT poster with a pink spiral over a team photograph' },
          { src: `${getItArtwork}/poster-interchange.jpg`, alt: 'GET IT poster with a highway interchange and a pink arc' },
          { src: `${getItArtwork}/poster-laptop.jpg`, alt: 'GET IT poster with hands at a laptop and diagonal pink bars' },
          { src: `${getItArtwork}/poster-buildings.jpg`, alt: 'GET IT poster with an aerial city photograph and diagonal pink bars' },
        ],
      },
    ],
  },
  {
    name: 'NOTIX', credits: [['client', 'PropellerAds'], ['brand', 'NOTIX']], number: '002', tone: 'light',
    showArtworkPreviews: true,
    cover: [{ src: `${notixArtwork}/business-cards.webp`, alt: 'NOTIX business cards alternating between the wordmark and bell symbol' }],
    sections: [
      {
        title: 'Challenge and solution',
        text: 'The first letter of Notix doubles as a notification bell. It reads as an “n” inside the name and works on its own, as it does at the top of the station poster.',
        images: [
          { src: `${notixArtwork}/bell-symbol.webp`, alt: 'Diagram combining a lowercase n and a notification bell into the NOTIX symbol' },
          { src: `${notixArtwork}/station-poster.webp`, alt: 'NOTIX station poster with a white bell mark over a photograph' },
        ],
      },
      {
        title: 'Identity',
        text: 'The Notix wordmark. On flags and T-shirts, the name turns vertically. A small bell on the chest gives the clothing a second, quieter version.',
        images: [
          { src: '/portfolio/logos/018.webp', alt: 'Notix wordmark' },
          { src: `${notixArtwork}/shirts.webp`, alt: 'Green T-shirts showing the vertical wordmark and the small bell symbol' },
          { src: `${notixArtwork}/flags.webp`, alt: 'Three outdoor flags carrying the vertical NOTIX wordmark' },
        ],
      },
      {
        title: 'Brandbook',
        text: 'The construction drawing sets the proportions of the letters. The colour guide pairs two greens with white and shows where to introduce orange and grey.',
        images: [
          { src: `${notixArtwork}/brandbook-overview.webp`, alt: 'Diagonal arrangement of original NOTIX guideline pages, with the cover surrounded by the bell symbol, logo construction, colours and applications' },
          { src: `${notixArtwork}/wordmark-construction.webp`, alt: 'NOTIX wordmark with construction lines and letter measurements' },
          { src: `${notixArtwork}/palette.webp`, alt: 'NOTIX colour specifications and diagrams of the colour proportions' },
        ],
      },
    ],
  },
  {
    name: 'connectish', number: '003', tone: 'dark',
    credits: [['client', 'Connectish'], ['brand', 'connectish']],
    showArtworkPreviews: true,
    cover: [{ src: `${connectishArtwork}/notebooks.webp`, alt: 'Connectish spiral notebooks with turquoise and orange geometric covers' }],
    sections: [
      {
        title: 'Challenge and solution',
        text: 'Connectish is a software development company. To give collaboration a visual form, small geometric pieces join on an isometric grid. The pieces can stand alone as symbols or grow into a larger illustration.',
        images: [
          { src: `${connectishArtwork}/collaborative.webp`, alt: 'Connectish’s Collaborative composition with interlocking turquoise shapes' },
          { src: `${connectishArtwork}/isometric-illustration.webp`, alt: 'Orange and turquoise shapes assembled into an isometric illustration' },
        ],
      },
      {
        title: 'Identity',
        text: 'On the tote bags, each colourway carries a different graphic. At exhibition scale, the same geometric vocabulary connects the backdrop, side panels and welcome desk.',
        images: [
          { src: `${connectishArtwork}/tote-bags.webp`, alt: 'Blue, orange and black Connectish tote bags' },
          { src: `${connectishArtwork}/exhibition-booth.webp`, alt: 'Connectish exhibition stand with illustrated panels and a branded counter' },
        ],
      },
      {
        title: 'Brandbook',
        text: 'The guidelines set out the wordmark’s proportions and clear space, then show how the repeating pattern works in the blue and orange palettes.',
        images: [
          { src: `${connectishArtwork}/diagonal-overview.webp`, alt: 'Diagonal arrangement of Connectish guideline pages showing the wordmark, geometric patterns, colours and stationery' },
          { src: `${connectishArtwork}/wordmark-grid.webp`, alt: 'Connectish wordmark construction and clear-space diagram' },
          { src: `${connectishArtwork}/pattern-colours.webp`, alt: 'Two colourways of the Connectish pattern with their component swatches' },
        ],
      },
    ],
  },
  {
    name: 'Panda Trading Systems', number: '004', tone: 'light',
    credits: [['client', 'Panda Trading Systems'], ['brand', 'Panda Trading Systems']],
    showArtworkPreviews: true,
    cover: [{ src: `${pandaArtwork}/embroidered-shirt.webp`, alt: 'Blue panda emblem embroidered on a black T-shirt' }],
    sections: [
      {
        title: 'Challenge and solution',
        text: 'Panda Trading Systems builds technology for brokers. The faceted panda head identifies the company, while illustrations taken from its trading interfaces show what the products do.',
        images: [
          { src: `${pandaArtwork}/faceted-panda.webp`, alt: 'Panda head built from coloured facets, with outline and single-colour variants' },
          { src: `${pandaArtwork}/interface-illustrations.webp`, alt: 'Trading interface illustrations with price charts, order panels and account screens' },
        ],
      },
      {
        title: 'Identity',
        text: 'The panda head changes scale across the merchandise. A single outline fills the canvas bag, while rows of small coloured silhouettes wrap around the coffee cups.',
        images: [
          { src: `${pandaArtwork}/canvas-tote.webp`, alt: 'Black canvas tote with a large white panda emblem' },
          { src: `${pandaArtwork}/patterned-cups.webp`, alt: 'Dark paper cups patterned with blue, green and coral panda silhouettes' },
        ],
      },
      {
        title: 'Brandbook',
        text: 'A square unit sets the spacing between the panda head and the wordmark. The colour guide specifies the blues, greens and coral reds used in the mark and its applications.',
        images: [
          { src: `${pandaArtwork}/diagonal-overview.webp`, alt: 'Diagonal arrangement of Panda Trading Systems guideline pages showing the faceted panda, colour system and applications' },
          { src: `${pandaArtwork}/logo-construction.webp`, alt: 'Panda Trading Systems logo on its construction and clear-space grid' },
          { src: `${pandaArtwork}/brand-colours.webp`, alt: 'Panda blue, green and red colour specifications with tints and shades' },
        ],
      },
    ],
  },
  {
    name: 'NMP', number: '005', tone: 'dark',
    credits: [['client', 'NevaMetallPosuda'], ['brand', 'NMP'], ['made for', 'Jekyll&Hyde']],
    showArtworkPreviews: true,
    coverPosition: 'left top',
    cover: [{ src: `${nmpArtwork}/guideline-cover.webp`, alt: 'NMP’s original navy brand guidelines cover with the red stacked symbol and white initials' }],
    sections: [
      {
        title: 'Challenge and solution',
        text: 'A stack of pans gives the cookware manufacturer its mark. Three nested silhouettes sit above the initials. The English and Cyrillic versions share the same proportions.',
        images: [
          { src: `${nmpArtwork}/stacked-mark.webp`, alt: 'NMP logo with three red cookware silhouettes stacked above the initials' },
          { src: `${nmpArtwork}/wordmark-variants.webp`, alt: 'English and Cyrillic NMP marks with the same spacing indicated on both versions' },
        ],
      },
      {
        title: 'Identity',
        text: 'The graphic alphabet turns flat characters into dimensional outlines. A related drawing style shows how a pan is assembled, with different line weights for its contours and smaller parts.',
        images: [
          { src: `${nmpArtwork}/letter-construction.webp`, alt: 'Construction of the numeral 1 and letter A with solid contours and fine projection lines' },
          { src: `${nmpArtwork}/graphic-alphabet.webp`, alt: 'NMP’s dimensional Cyrillic and Latin letters drawn in navy and red' },
          { src: `${nmpArtwork}/cookware-drawings.webp`, alt: 'Exploded line drawings of two pans and their component parts' },
        ],
      },
      {
        title: 'Brandbook',
        text: 'The guide specifies the navy and red colour schemes and a set of pictograms for product information, including coating, cooking temperature and care.',
        images: [
          { src: `${nmpArtwork}/diagonal-overview.webp`, alt: 'Diagonal arrangement of NMP guideline pages showing the stacked mark, dimensional lettering, palette and pictograms' },
          { src: `${nmpArtwork}/mark-proportions.webp`, alt: 'Dimensioned construction drawing of the stacked NMP symbol and initials' },
          { src: `${nmpArtwork}/palette.webp`, alt: 'NMP colour specifications and examples of the navy and red schemes' },
          { src: `${nmpArtwork}/product-symbols.webp`, alt: 'NMP pictograms for cookware properties and care instructions' },
        ],
      },
    ],
  },
  {
    name: 'Get Project', number: '006', tone: 'dark',
    credits: [['client', 'GET IT Business Consulting'], ['brand', 'Get Project']],
    showArtworkPreviews: true,
    cover: [{ src: `${getProjectArtwork}/composition.webp`, alt: 'Get Project wordmark beside a spiral of blue and turquoise forms' }],
    sections: [
      {
        title: 'Identity',
        text: 'Get Project is an internal brand of GET IT Business Consulting. Its “Organized Chaos” concept turns a flat capsule into three-dimensional forms.',
        images: [
          { src: `${getProjectArtwork}/diagonal-overview.webp`, alt: 'Diagonal arrangement of Get Project presentation pages showing the blue and violet composition, dimensional forms and posters' },
          { src: `${getProjectArtwork}/elements.webp`, alt: 'Construction study showing how a capsule bends into arcs, rings and spheres' },
          { src: `${getProjectArtwork}/palette.webp`, alt: 'Get Project colour palette with blue, ice and violet swatches' },
        ],
      },
      {
        title: 'Posters',
        text: 'The posters pair the Get Project wordmark with the three-dimensional forms from the identity.',
        images: [{ src: `${getProjectArtwork}/posters.webp`, alt: 'Two Get Project posters with dimensional graphics on a concrete wall' }],
      },
    ],
  },
];
