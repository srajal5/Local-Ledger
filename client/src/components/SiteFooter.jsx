import React, { useState } from 'react'
import Brand from './Brand'
import Modal from './Modal'
import { useTheme } from '../context/ThemeContext'

export default function SiteFooter({ onExplore, onAccount, accountLabel = 'My account' }) {
  const { mode, setMode } = useTheme()
  const [showSources, setShowSources] = useState(false)

  return <footer className="site-footer">
    <div className="site-wrap footer-inner">
      <div className="footer-summary">
        <Brand />
        <p>A neighbourhood guide to shops and cafés in Baner and Hinjewadi.</p>
      </div>
      <nav aria-label="Footer navigation">
        {onExplore && <button onClick={onExplore}>Explore stores</button>}
        <button onClick={() => setShowSources(true)}>About ratings</button>
        {onAccount && <button onClick={onAccount}>{accountLabel}</button>}
        <button onClick={() => window.scrollTo({ top: 0 })}>Back to top ↑</button>
      </nav>
      <label className="footer-mode">
        Appearance
        <select value={mode} onChange={event => setMode(event.target.value)}>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
          <option value="system">System</option>
        </select>
      </label>
    </div>
    <Modal isOpen={showSources} onClose={() => setShowSources(false)} title="About ratings">
      <div className="space-y-3">
        <p><strong>Published ratings</strong> are snapshots from the sources linked on each listing. Customer feedback is summarised from public reviews, with a link back to its source.</p>
        <p><strong>Local Ledger ratings</strong> come from signed-in customers. Each customer can submit one rating per store and update it after another visit.</p>
      </div>
    </Modal>
  </footer>
}
