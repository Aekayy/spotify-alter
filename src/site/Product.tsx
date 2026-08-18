import type { ReactNode } from 'react'

/**
 * Everything about the feature itself, gathered under one heading.
 *
 * The case study is the argument; this is the thing the argument is about. It
 * is a wrapper rather than a section of its own content, so each part inside
 * keeps its own anchor and can be linked to directly.
 */
export function Product({ children }: { children: ReactNode }) {
  return (
    <section id="product" className="scroll-mt-20">
      <div className="shell border-t border-[#282828] pt-16 md:pt-20">
        <p className="t-caption mb-4 font-semibold uppercase tracking-[0.14em] text-[#1ed760]">
          The product
        </p>
        <h2 className="t-heading max-w-[20ch] text-white">What actually got built</h2>
        <p className="t-body mt-5 max-w-[50ch] text-[#a7a7a7]">
          The flow end to end, on the phone and on the desktop, and the case for why a
          rights holder should be comfortable with any of it.
        </p>
      </div>
      {children}
    </section>
  )
}
