export type Logo = {
  id: string;
  description: string;
  client?: string;
  brand?: string;
  studio?: string;
  tone?: 'dark' | 'light';
  blackSrc?: string;
  whiteSrc?: string;
  mockups?: { src: string; alt: string }[];
  showBuyButton?: boolean;
};

// Paths point to files in public, e.g. /portfolio/logos/mockups/001-sign.webp.
// Each logo can override either background preview and append its own mockups.
export const showBuyButtonByDefault = true;

const logos: Logo[] = [
  { id: '001', description: 'Food wordmark with an illustrated takeaway carton' },
  { id: '002', description: 'Three interlocking loops inside a circle' },
  { id: '003', client: 'Nairobi', description: 'Nairobi wordmark with a leaf' },
  { id: '004', description: 'Flame cut into an angular monogram' },
  { id: '005', client: 'Indivo', description: 'Indivo wordmark on a tilted label' },
  { id: '006', description: 'Folded M monogram' },
  { id: '007', description: 'Skull with a fan of pins' },
  { id: '008', description: 'Flowing calligraphic wordmark' },
  { id: '009', client: 'Affiliate Leaders Online', description: 'Affiliate Leaders Online speech bubble' },
  { id: '010', description: 'Linked rectangular outlines' },
  { id: '011', description: 'Four-pointed knot of curved lines' },
  { id: '012', description: 'Square of radiating curved lines' },
  { id: '013', description: 'Circle of radiating curved lines' },
  { id: '014', description: 'Symmetrical angular ribbon emblem' },
  { id: '015', description: 'Three notched lines in a square' },
  { id: '016', description: 'Lowercase n with an outlined shadow' },
  { id: '017', client: 'Affiliate Leaders Online', description: 'Affiliate Leaders Online triangular monogram' },
  { id: '018', client: 'PropellerAds', brand: 'NOTIX', description: 'Notix wordmark' },
  { id: '019', client: 'Alo.', description: 'Alo. conference wordmark inside an arrow' },
  { id: '020', description: 'Rounded square with folded horizontal lines' },
  { id: '021', description: 'Geometric N drawn in a square' },
  { id: '022', description: 'Five-pointed star made of crossing bars' },
  { id: '023', description: 'Four-armed globe made of rounded tiles' },
  { id: '024', description: 'Rippled diamond lattice' },
  { id: '025', description: 'Triangle of graduated dots' },
  { id: '026', description: 'Triangle made of smaller triangles' },
  { id: '027', description: 'Stepped silhouette made of rounded bars' },
  { id: '028', description: 'Mountain of diagonal strokes and dots' },
  { id: '029', description: 'Square of branching forms and dots' },
  { id: '030', description: 'Circular cluster of branching forms and dots' },
  { id: '031', description: 'Four layered petals in shades of grey' },
  { id: '032', description: 'D monogram with a perforated centre' },
  { id: '033', description: 'D monogram drawn with fine concentric lines' },
  { id: '034', description: 'Rounded cluster of irregular branches and dots' },
  { id: '035', description: 'Spiral ring of graduated dots' },
  { id: '036', description: 'Three overlapping semicircular fins' },
  { id: '037', description: 'Circular fan of shaded petals' },
  { id: '038', description: 'Spiral P monogram with curved branches' },
  { id: '039', description: 'D monogram filled with wavy stripes' },
  { id: '040', description: 'Concentric circular spiral' },
  { id: '041', description: 'Three-bladed propeller inside a circle' },
  { id: '042', description: 'Fan of petals on a semicircle' },
  { id: '043', description: 'Diamond enclosing a geometric flower' },
  { id: '044', description: 'Three intersecting geometric stemmed glasses' },
  { id: '045', description: 'Stemmed glass drawn with overlapping curves' },
  { id: '046', description: 'Starburst inside a double octagon' },
  { id: '047', description: 'Circular emblem with twelve forked rays' },
  { id: '048', description: 'Layered S-shaped stripes' },
  { id: '049', description: 'Two linked rounded loops' },
  { id: '050', description: 'Continuous angular monogram with rounded corners' },
  { id: '051', description: 'Folded star with a curved cutout' },
  { id: '052', description: 'Ring framed by four inward-curving stars' },
  { id: '053', description: 'Faceted geometric C monogram' },
  { id: 'behance-i-01', client: 'Korsa', description: 'Korsa compass monogram' },
  { id: 'behance-i-02', description: 'Flaming skull in profile' },
  { id: 'behance-i-03', description: 'Gridded geometric wordmark' },
  { id: 'behance-i-04', client: 'Yuta', description: 'Yuta machinery emblem' },
  { id: 'behance-i-05', client: 'Orlandina', description: 'Orlandina ornamental wordmark' },
  { id: 'behance-i-06', client: 'Yuta', description: 'Yuta electrical supplies wordmark' },
  { id: 'behance-i-07', description: 'Cat & Dog' },
  { id: 'behance-i-09', client: 'Gektar Landshaft', description: 'A branching tree crowns the two-line wordmark.' },
  { id: 'behance-i-10', client: 'Millab', description: 'A stepped wordmark built from bold vertical strokes.' },
  { id: 'behance-ii-01', description: 'Blue tower monogram' },
  { id: 'behance-ii-02', client: 'Sibiryak', description: 'Sibiryak bear emblem' },
  { id: 'behance-ii-03', client: 'Kap Kan Records', description: 'A red trap with interlocking, jagged teeth.' },
  { id: 'behance-ii-04', client: 'Ace Target Consulting Group', description: 'Overlapping initials combine in a multicolour monogram.' },
  { id: 'behance-ii-05', client: 'Reunity', description: 'Curved ribbons in warm colours form an open emblem.' },
  { id: 'behance-iii-01', client: 'Greatiful.com', description: 'A small crown tilts above an italic wordmark.' },
  { id: 'behance-iii-02', client: 'Technonicol', brand: 'Enviro', studio: 'Studio Dezzza', description: 'A rounded lowercase wordmark with a compact secondary line.', showBuyButton: false },
  { id: 'behance-iii-03', client: 'Demark', description: 'A rounded wordmark with twin dots above the central letter.' },
  { id: 'behance-iii-06', client: 'Karelia 100% Natural', description: 'Angular lettering sits inside a rounded rectangular stamp.' },
  { id: 'behance-iii-07', description: 'Sentatic' },
  { id: 'behance-iii-08', client: 'Pearlkid', description: 'A circular symbol pairs with a slanted geometric wordmark.' },
  { id: 'behance-iv-02', client: 'Dehtochema', description: 'Parallel lines coil into a lowercase monogram.', tone: 'light' },
  { id: 'behance-iv-04', client: 'NevaMetallPosuda', brand: 'NMP', studio: 'Jekyll & Hyde', description: 'A stack of cookware silhouettes sits above the NMP initials.', tone: 'light' },
  { id: 'behance-iv-06', client: 'SGB paper mill', description: 'A circular form and a curling shape suggest a roll of paper.', tone: 'light' },
  { id: 'behance-iv-07', client: 'MicMak', description: 'A single looping line accompanies the Open Mic Mak lettering.', tone: 'light' },
  { id: 'behance-iv-08', client: 'The Hub TLV', description: 'The letters form the faces of a cube.', tone: 'light' },
  { id: 'behance-iv-09', client: 'Acorn', description: 'A patterned acorn sits above a widely spaced wordmark.', tone: 'light' },
  { id: 'behance-iv-10', client: 'StroyFort', description: 'Faceted vertical forms create a symmetrical geometric mark.', tone: 'light' },
];

const hiddenLogoIds = new Set([
  '003', '009', '011', '012', '013', '014', '017', '019', '031', '032',
  '033', '035', '036', '037', '038', '039', '042', '051',
  'behance-i-07', 'behance-iii-07',
]);
export const visibleLogos = logos.filter(logo => !hiddenLogoIds.has(logo.id));
