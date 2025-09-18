import { useRef, useState, useEffect, useCallback } from "react";

/**
 useAnimatedCounts : to display the counts of results in each tab, go dynamically from 0 to its value.
 - returns { animated, animateTo, reset, setAnimated }
 - `animated` is the current animated counts object
 - `animateTo(targets)` animates from current -> targets using rAF
 */
const DEFAULT = { files: 0, people: 0, chats: 0, lists: 0, all: 0 };

export default function useAnimatedCounts(initial = DEFAULT) {
  const rafRef = useRef(null);
  const [animated, setAnimated] = useState(initial);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  // animateTo: smoothly animate counts -> targets (targets shape same as initial)
  const animateTo = useCallback((targets, duration = 400) => {
    if (!targets) return;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    const start = performance.now();
    const from = animated; // start from current animated state

    function step(now) {
      const t = Math.min(1, (now - start) / duration);
      // linear easing; replace with easing function if you want
      const next = {
        files: Math.round((from.files || 0) + (targets.files - (from.files || 0)) * t),
        people: Math.round((from.people || 0) + (targets.people - (from.people || 0)) * t),
        chats: Math.round((from.chats || 0) + (targets.chats - (from.chats || 0)) * t),
        lists: Math.round((from.lists || 0) + (targets.lists - (from.lists || 0)) * t),
        all: Math.round((from.all || 0) + (targets.all - (from.all || 0)) * t),
      };
      setAnimated(next);
      if (t < 1) rafRef.current = requestAnimationFrame(step);
    }

    rafRef.current = requestAnimationFrame(step);
  }, [animated]);

  const reset = useCallback(() => setAnimated(initial), [initial]);

  return { animated, animateTo, reset, setAnimated };
}
