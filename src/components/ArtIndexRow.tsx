import { pages, type Page } from '../pages';

type ArtIndexRowProps = {
  id: Page;
  title: string;
  metadata: string;
  description?: string;
  image?: string;
};

export function ArtIndexRow({ id, title, metadata, description, image }: ArtIndexRowProps) {
  return (
    <a href={pages[id].path} aria-labelledby={id + '-title'}>
      <div className="art-index-preview" aria-hidden="true">
        {image
          ? <img src={image} alt="" loading="lazy" decoding="async" />
          : <span className="type-label">{title}</span>}
      </div>
      <div className="art-index-heading">
        <h2 className="type-list" id={id + '-title'}>{title}</h2>
        <p className="type-metadata">{metadata}</p>
      </div>
      {description && <p className="art-index-description">{description}</p>}
    </a>
  );
}
