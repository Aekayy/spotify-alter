import { useCallback, useRef } from 'react'

export interface DragPoint { x: number; y: number }

/**
 * Pointer-capture drag over an element, reporting normalised 0..1 coordinates.
 * Pointer events cover mouse, touch and pen in one path, and setPointerCapture
 * means the drag survives the cursor leaving the element — which is the whole
 * reason sliders feel broken when people wire them to mousemove on the target.
 */
export function useDrag(onMove: (p: DragPoint) => void) {
  const ref = useRef<HTMLDivElement | null>(null)

  const report = useCallback((clientX: number, clientY: number) => {
    const el = ref.current
    if (!el) return
    const r = el.getBoundingClientRect()
    onMove({
      x: Math.min(1, Math.max(0, (clientX - r.left) / r.width)),
      y: Math.min(1, Math.max(0, (clientY - r.top) / r.height)),
    })
  }, [onMove])

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    e.preventDefault()
    ;(e.target as Element).setPointerCapture?.(e.pointerId)
    report(e.clientX, e.clientY)
  }, [report])

  const onPointerMove = useCallback((e: React.PointerEvent) => {
    if (e.buttons === 0) return
    report(e.clientX, e.clientY)
  }, [report])

  return { ref, handlers: { onPointerDown, onPointerMove } }
}
