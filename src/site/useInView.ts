import { useEffect, useRef, useState } from 'react'

/**
 * Whether an element is currently on screen.
 *
 * Used to decide how loudly a selected control should announce itself: green
 * while you are looking at the section, quiet once it has scrolled away.
 *
 * Two things are deliberate. It defaults to true, so on a server render and on
 * the very first paint every control looks selected in the normal way rather
 * than flashing through the quiet state. And it keeps reporting both
 * directions — unlike the scroll reveal, which fires once — because this is a
 * state that has to come back when you scroll back.
 */
export function useInView<T extends HTMLElement>(margin = '0px') {
  const ref = useRef<T | null>(null)
  const [inView, setInView] = useState(true)

  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return

    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: margin, threshold: 0 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [margin])

  return { ref, inView }
}
