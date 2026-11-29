import Image from 'next/image';

export function Photo({ src, alt, className = '', sizes = '(max-width: 700px) 100vw, 42vw', priority = false }: {
  src: string; alt: string; className?: string; sizes?: string; priority?: boolean;
}) {
  return <span className={'photo ' + className}><Image src={src} alt={alt} fill sizes={sizes} preload={priority} unoptimized={src.startsWith('/uploads/')} /></span>;
}
