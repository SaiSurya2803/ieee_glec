import { useEffect, useRef, useState } from 'react';
import { stageBox } from './stage-box';

/** The table's place inside an element, measured again whenever the element changes size. */
export function useStageBox(below: (width: number, height: number) => number) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(() =>
      setSize({ width: element.clientWidth, height: element.clientHeight }),
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const { width, height } = size;
  const box = width > 0 ? stageBox(width, height, below(width, height)) : null;
  return { ref, width, height, box };
}
