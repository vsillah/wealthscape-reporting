import { useLayoutEffect, useRef, useState } from 'react';

// The width of an element in whole pixels, kept up to date as the page resizes.
export function useWidth(initial = 640, least = 260) {
  const ref = useRef(null);
  const [width, setWidth] = useState(initial);
  useLayoutEffect(() => {
    const measure = () => setWidth(Math.max(least, Math.floor(ref.current.clientWidth)));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [least]);
  return [ref, width];
}
