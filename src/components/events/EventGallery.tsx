'use client';

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { getImageProps } from 'next/image';
import { Maximize2 } from 'lucide-react';
import Lightbox, { type SlideshowRef } from 'yet-another-react-lightbox';
import Counter from 'yet-another-react-lightbox/plugins/counter';
import Inline from 'yet-another-react-lightbox/plugins/inline';
import Slideshow from 'yet-another-react-lightbox/plugins/slideshow';
import Thumbnails from 'yet-another-react-lightbox/plugins/thumbnails';
import 'yet-another-react-lightbox/styles.css';
import 'yet-another-react-lightbox/plugins/counter.css';
import 'yet-another-react-lightbox/plugins/thumbnails.css';
import type { GalleryImage } from '@/lib/types';
import { useLenisScroll } from '@/components/providers/LenisProvider';

const SLIDE_MS = 4500;

const subscribeToNothing = () => () => {};

/** Adds smaller WebP copies of the photo, so that each screen downloads the size it needs. */
function withSmallerCopies(image: GalleryImage) {
  const { src, srcSet } = getImageProps({ ...image, sizes: '100vw' }).props;
  const copies = (srcSet ?? '').split(', ').flatMap((entry) => {
    const [url, descriptor] = entry.split(' ');
    const width = parseInt(descriptor, 10);
    // Copies are never larger than the photo itself.
    if (!width || width > image.width) return [];
    return [{ src: url, width, height: Math.round((width * image.height) / image.width) }];
  });
  copies.push({ src, width: image.width, height: image.height });
  return { ...image, src, srcSet: copies };
}

/**
 * Slideshow of an event's photos. It moves on by itself, with a pause button, unless the visitor
 * asked for less motion. Selecting a photo opens it in a full-screen viewer.
 */
export function EventGallery({ images }: { images: GalleryImage[] }) {
  const { lockScroll, reducedMotion } = useLenisScroll();
  const slideshowRef = useRef<SlideshowRef | null>(null);
  const resumeOnClose = useRef(false);
  const [isOpen, setIsOpen] = useState(false);
  const [index, setIndex] = useState(0);
  // The slideshow measures the screen, which the server cannot do.
  const inBrowser = useSyncExternalStore(subscribeToNothing, () => true, () => false);

  useEffect(() => {
    if (isOpen) return lockScroll();
  }, [isOpen, lockScroll]);

  const photos = useMemo(() => images.map(withSmallerCopies), [images]);

  const hasMany = images.length > 1;
  const shared = {
    slides: photos,
    index,
    carousel: { finite: !hasMany },
    animation: reducedMotion ? { fade: 0, swipe: 0, navigation: 0 } : undefined,
    // With a single photo there is nothing to move to.
    render: hasMany ? undefined : { buttonPrev: () => null, buttonNext: () => null },
  };

  const open = () => {
    resumeOnClose.current = slideshowRef.current?.playing ?? false;
    slideshowRef.current?.pause();
    setIsOpen(true);
  };

  const close = () => {
    setIsOpen(false);
    if (resumeOnClose.current) slideshowRef.current?.play();
  };

  // Keeps the space, so that nothing jumps when the slideshow appears.
  if (!inBrowser) return <div className="event-slideshow" />;

  return (
    <>
      <Lightbox
        {...shared}
        // Autoplay is only read at the start, so begin again when the motion setting changes.
        key={String(reducedMotion)}
        plugins={hasMany ? [Inline, Counter, Slideshow, Thumbnails] : [Inline]}
        inline={{ className: 'event-slideshow' }}
        slideshow={{ ref: slideshowRef, autoplay: !reducedMotion, delay: SLIDE_MS }}
        thumbnails={{ width: 96, height: 64, border: 2, borderRadius: 0, padding: 0, gap: 8 }}
        on={{ view: ({ index: current }) => setIndex(current), click: open }}
        toolbar={{
          buttons: [
            <button
              key="full-screen"
              type="button"
              className="yarl__button"
              aria-label="Open full screen"
              title="Open full screen"
              onClick={open}
            >
              <Maximize2 className="m-1 h-6 w-6" aria-hidden="true" />
            </button>,
          ],
        }}
        labels={{
          Lightbox: 'Event photos',
          Previous: 'Previous photo',
          Next: 'Next photo',
          Play: 'Play slideshow',
          Pause: 'Pause slideshow',
        }}
      />
      <Lightbox
        {...shared}
        open={isOpen}
        close={close}
        plugins={hasMany ? [Counter] : []}
        on={{ view: ({ index: current }) => setIndex(current) }}
        controller={{ closeOnPullDown: true }}
        // lockScroll does this instead, because Lenis has to stop too.
        noScroll={{ disabled: true }}
        labels={{
          Lightbox: 'Photo viewer',
          Previous: 'Previous photo',
          Next: 'Next photo',
          Close: 'Close photo viewer',
        }}
      />
    </>
  );
}
