import { useLayoutEffect, useRef, useState } from "react";

type Line = { width: number; transform: string };

/**
 * Where to draw the line under the current link of a list. CSS can't know this: every link has its own width.
 * null until it is measured.
 */
export function useSlidingLine(pathname: string) {
  const listRef = useRef<HTMLUListElement>(null);
  const [line, setLine] = useState<Line | null>(null);

  // useLayoutEffect runs after the new page is in the DOM, but before the browser paints it. With useEffect, the line
  // would be under the old link for a moment.
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;

    function measure() {
      const link = list?.querySelector<HTMLElement>("[aria-current]");
      if (!link) return setLine(null);
      const { offsetLeft, offsetTop, offsetWidth, offsetHeight } = link;
      setLine({
        width: offsetWidth,
        transform: `translate(${offsetLeft}px, ${offsetTop + offsetHeight}px)`,
      });
    }

    measure();
    // The links move when the screen gets narrower or the font loads.
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    return () => observer.disconnect();
  }, [pathname]);

  return { listRef, line };
}
