import { safeHref } from './model';

export function InlineText({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\[[^\]]+\]\([^)]+\))/g).map((part, j) => {
        const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
        return link ? (
          <a
            key={j}
            href={safeHref(link[2])}
            target={/^https?:/.test(link[2]) ? '_blank' : undefined}
            rel="noopener noreferrer"
          >
            {link[1]}
          </a>
        ) : (
          part
        );
      })}
    </>
  );
}
