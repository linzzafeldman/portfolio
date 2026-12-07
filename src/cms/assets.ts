// The build resolves the original artwork through Vite, keeping its hashed URLs.
import originals from 'virtual:portfolio-media';
export const media = (path: string) => originals[path] ?? path;
