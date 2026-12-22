'use client';

import { useEffect, useMemo, useState } from 'react';
import { getImageProps } from 'next/image';
import { RowsPhotoAlbum } from 'react-photo-album';
import 'react-photo-album/rows.css';
import Lightbox from 'yet-another-react-lightbox';
import Counter from 'yet-another-react-lightbox/plugins/counter';
import 'yet-another-react-lightbox/styles.css';
import 'yet-another-react-lightbox/plugins/counter.css';
import type { GalleryImage } from '@/lib/types';
import { useLenisScroll } from '@/components/providers/LenisProvider';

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

/** Justified photo grid. Selecting a photo opens it in a full-screen viewer. */
export function EventGallery({ images }: { images: GalleryImage[] }) {
  const { lockScroll, reducedMotion } = useLenisScroll();
  const [isOpen, setIsOpen] = useState(false);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (isOpen) return lockScroll();
  }, [isOpen, lockScroll]);

  const photos = useMemo(() => images.map(withSmallerCopies), [images]);

  // With a single photo there is nothing to move to.
  const renderButton = images.length > 1 ? undefined : () => null;

  return (
    <>
      <RowsPhotoAlbum
        photos={photos}
        spacing={8}
        sizes={{
          size: '100vw',
          // The menu and the section list take up the rest of the screen.
          sizes: [{ viewport: '(min-width: 1024px)', size: 'calc(100vw - 280px)' }],
        }}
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
        slides={photos}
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
