import React from 'react'

export default function PortalBanner({ title, description, eyebrow, photo, children }) {
  return <header className={`portal-banner${photo ? ' portal-banner-with-photo' : ''}`}>
    <div className="portal-banner-copy">
      {eyebrow && <p className="ledger-kicker">{eyebrow}</p>}
      <h1>{title}</h1>
      {description && <p className="portal-banner-description">{description}</p>}
      {children && <div className="portal-banner-tools">{children}</div>}
    </div>
    {photo}
  </header>
}
