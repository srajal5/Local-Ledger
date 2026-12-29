import React, { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'

export default function Modal({ isOpen, onClose, title, children }) {
  const dialog = useRef(null)
  const titleId = useId()

  useEffect(() => {
    if (!isOpen) return
    const element = dialog.current
    const active = document.activeElement
    const overflow = document.body.style.overflow
    element.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      element.close()
      document.body.style.overflow = overflow
      active?.focus({ preventScroll: true })
    }
  }, [isOpen])

  if (!isOpen) return null

  return createPortal(
    <dialog ref={dialog} aria-labelledby={titleId} onCancel={event => { event.preventDefault(); onClose() }}
      onClick={event => { if (event.target === event.currentTarget) onClose() }}
      className="m-auto w-[calc(100%-2rem)] max-w-lg max-h-[90dvh] rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-800 shadow-xl backdrop:bg-slate-900/55">
      <div>
        <header className="sticky top-0 z-10 flex items-center justify-between gap-3 px-5 py-3 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
          <h2 id={titleId} className="font-bold">{title}</h2>
          <button type="button" className="cursor-pointer rounded px-2 text-xl" onClick={onClose} aria-label="Close dialog">×</button>
        </header>
        <div className="p-5">{children}</div>
      </div>
    </dialog>,
    document.body
  )
}
