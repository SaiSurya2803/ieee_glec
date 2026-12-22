'use client';

import { useEffect, useState } from 'react';
import { RowsPhotoAlbum } from 'react-photo-album';
import 'react-photo-album/rows.css';
import Lightbox from 'yet-another-react-lightbox';
import Counter from 'yet-another-react-lightbox/plugins/counter';
import 'yet-another-react-lightbox/styles.css';
import 'yet-another-react-lightbox/plugins/counter.css';
import type { GalleryImage } from '@/lib/types';
import { useLenisScroll } from '@/components/providers/LenisProvider';

/** Justified photo grid. Selecting a photo opens it in a full-screen viewer. */
export function EventGallery({ images }: { images: GalleryImage[] }) {
  const { lockScroll, reducedMotion } = useLenisScroll();
  const [isOpen, setIsOpen] = useState(false);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (isOpen) return lockScroll();
  }, [isOpen, lockScroll]);

  // With a single photo there is nothing to move to.
  const renderButton = images.length > 1 ? undefined : () => null;

  return (
    <>
      <RowsPhotoAlbum
        photos={images}
        spacing={8}
        targetRowHeight={(width) => (width < 500 ? 170 : width < 900 ? 220 : 280)}
        // Stops a lone portrait photo growing taller than the screen.
        rowConstraints={{ singleRowMaxHeight: 720 }}
        // Puts the photos in the HTML; the browser then lays them out for its real width.
        defaultContainerWidth={1000}
        onClick={(photo) => {
          setIndex(photo.index);
          setIsOpen(true);
        }}
      />
      <Lightbox
        open={isOpen}
        close={() => setIsOpen(false)}
        index={index}
        slides={images}
        plugins={[Counter]}
        carousel={{ finite: images.length === 1 }}
        controller={{ closeOnPullDown: true }}
        animation={reducedMotion ? { fade: 0, swipe: 0, navigation: 0 } : undefined}
        // lockScroll does this instead, because Lenis has to stop too.
        noScroll={{ disabled: true }}
        labels={{
          Lightbox: 'Photo viewer',
          Previous: 'Previous photo',
          Next: 'Next photo',
          Close: 'Close photo viewer',
        }}
        render={{ buttonPrev: renderButton, buttonNext: renderButton }}
      />
    </>
  );
}
