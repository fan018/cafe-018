'use client';
import { useRef, useState } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { Photo } from './photo';

export function Gallery({ images }: { images: { id: string; image: string; caption: string }[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState(0);
  const change = (delta: number) => setSelected(index => (index + delta + images.length) % images.length);
  if (!images.length) return <div className="empty">There are no gallery images yet.</div>;
  return <><div className="gallery-grid">{images.map((image, index) => <button className="gallery-tile" type="button" key={image.id} onClick={() => { setSelected(index); dialog.current?.showModal(); }} aria-label={'Enlarge ' + image.caption}><Photo src={image.image} alt="" /><span>{image.caption}</span></button>)}</div>
    <dialog ref={dialog} className="lightbox" aria-label="Gallery image" onKeyDown={event => { if (event.key === 'ArrowLeft') change(-1); if (event.key === 'ArrowRight') change(1); }}>
      <div className="lightbox-top"><span aria-live="polite">{selected + 1} / {images.length}</span><button className="icon-button" onClick={() => dialog.current?.close()} aria-label="Close image"><X /></button></div>
      <Photo src={images[selected].image} alt={images[selected].caption} sizes="85vw" />
      <div className="lightbox-controls"><button disabled={images.length < 2} className="icon-button" aria-label="Previous image" onClick={() => change(-1)}><ChevronLeft /></button><p aria-live="polite">{images[selected].caption}</p><button disabled={images.length < 2} className="icon-button" aria-label="Next image" onClick={() => change(1)}><ChevronRight /></button></div>
    </dialog></>;
}
