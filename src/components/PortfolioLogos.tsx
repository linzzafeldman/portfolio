const logos = [
  ['001', 'Food wordmark with an illustrated takeaway carton'],
  ['002', 'Three interlocking loops inside a circle'],
  ['003', 'Nairobi wordmark with a leaf'],
  ['004', 'Flame cut into an angular monogram'],
  ['005', 'Indivo wordmark on a tilted label'],
  ['006', 'Folded M monogram'],
  ['007', 'Skull with a fan of pins'],
  ['008', 'Flowing calligraphic wordmark'],
  ['009', 'Affiliate Leaders Online speech bubble'],
  ['010', 'Linked rectangular outlines'],
  ['011', 'Four-pointed knot of curved lines'],
  ['012', 'Square of radiating curved lines'],
  ['013', 'Circle of radiating curved lines'],
  ['014', 'Symmetrical angular ribbon emblem'],
  ['015', 'Three notched lines in a square'],
  ['016', 'Lowercase n with an outlined shadow'],
  ['017', 'Affiliate Leaders Online triangular monogram'],
  ['018', 'Notix wordmark'],
  ['019', 'Alo. conference wordmark inside an arrow'],
  ['020', 'Rounded square with folded horizontal lines'],
  ['021', 'Geometric N drawn in a square'],
  ['022', 'Five-pointed star made of crossing bars'],
  ['023', 'Four-armed globe made of rounded tiles'],
  ['024', 'Rippled diamond lattice'],
  ['025', 'Triangle of graduated dots'],
  ['026', 'Triangle made of smaller triangles'],
  ['027', 'Stepped silhouette made of rounded bars'],
  ['028', 'Mountain of diagonal strokes and dots'],
  ['029', 'Square of branching forms and dots'],
  ['030', 'Circular cluster of branching forms and dots'],
  ['031', 'Four layered petals in shades of grey'],
  ['032', 'D monogram with a perforated centre'],
  ['033', 'D monogram drawn with fine concentric lines'],
  ['034', 'Rounded cluster of irregular branches and dots'],
  ['035', 'Spiral ring of graduated dots'],
  ['036', 'Three overlapping semicircular fins'],
  ['037', 'Circular fan of shaded petals'],
  ['038', 'Spiral P monogram with curved branches'],
  ['039', 'D monogram filled with wavy stripes'],
  ['040', 'Concentric circular spiral'],
  ['041', 'Three-bladed propeller inside a circle'],
  ['042', 'Fan of petals on a semicircle'],
  ['043', 'Diamond enclosing a geometric flower'],
  ['044', 'Three intersecting geometric stemmed glasses'],
  ['045', 'Stemmed glass drawn with overlapping curves'],
  ['046', 'Starburst inside a double octagon'],
  ['047', 'Circular emblem with twelve forked rays'],
  ['048', 'Layered S-shaped stripes'],
  ['049', 'Two linked rounded loops'],
  ['050', 'Continuous angular monogram with rounded corners'],
  ['051', 'Folded star with a curved cutout'],
  ['052', 'Ring framed by four inward-curving stars'],
  ['053', 'Faceted geometric C monogram'],
];

export function PortfolioLogos() {
  return (
    <ol className="portfolio-gallery portfolio-logos">
      {logos.map(([id, description], index) => (
        <li key={id}>
          <img src={`/portfolio/logos/${id}.webp`} alt={description} width={960} height={720} loading="lazy" />
          <span className="portfolio-logo-number">{String(index + 1).padStart(3, '0')}</span>
        </li>
      ))}
    </ol>
  );
}
