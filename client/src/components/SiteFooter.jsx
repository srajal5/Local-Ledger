import React, { useState } from 'react'
import Brand from './Brand'
import Modal from './Modal'
import { useTheme } from '../context/ThemeContext'

export default function SiteFooter({ onExplore, onArea, onAccount, accountLabel = 'My account' }) {
  const { mode, setMode } = useTheme()
  const [guide, setGuide] = useState(null)

  return <footer className="site-footer">
    <div className="site-wrap footer-inner">
      <div className="footer-summary">
        <Brand />
        <p>Shopfronts, cafés and neighbourhood favourites around western Pune.</p>
      </div>
      <nav aria-label="Footer navigation">
        {onExplore && <div><h2>Directory</h2><button onClick={onExplore}>Explore stores</button>
          {onArea && ['Baner', 'Hinjewadi'].map(area => <button key={area} onClick={() => onArea(area)}>{area}</button>)}
        </div>}
        <div><h2>Help &amp; access</h2>
          <button onClick={() => setGuide('ratings')}>About ratings</button>
          <button onClick={() => setGuide('roles')}>Account roles</button>
          {onAccount && <button onClick={onAccount}>{accountLabel}</button>}
        </div>
      </nav>
    </div>
    <div className="site-wrap footer-base">
      <label className="footer-mode">Appearance
        <select value={mode} onChange={event => setMode(event.target.value)}>
          <option value="light">Light</option><option value="dark">Dark</option><option value="system">System</option>
        </select>
      </label>
      <button onClick={() => window.scrollTo({ top: 0 })}>Back to top ↑</button>
    </div>
    <Modal isOpen={guide !== null} onClose={() => setGuide(null)} title={guide === 'roles' ? 'Account roles' : 'About ratings'}>
      {guide === 'roles' ? <div className="footer-guide">
        <p>Choose your assigned role in the sign-in form, then enter your email and password. Your account opens its own workspace.</p>
        <dl><dt>Customer</dt><dd>Choose “Join Local Ledger” to register. Open Explore Stores to rate a shop or change a previous rating.</dd>
          <dt>Store owner</dt><dd>Choose Store Owner at signup, then ask a platform administrator to assign your branch. Sign in to see the customers and ratings for your assigned store.</dd>
          <dt>Administrator</dt><dd>Sign in with an administrator account. Under Users, choose Add User to create a customer, store owner or another administrator.</dd></dl>
      </div> : <div className="footer-guide"><dl>
        <dt>Published scores</dt><dd>Listings link to the publisher and show how many ratings make up each score. Delivery, voucher and in-store experiences can differ.</dd>
        <dt>Local Ledger ratings</dt><dd>The average uses one 1–5 rating per signed-in customer for each store. Updating your rating replaces your previous score.</dd>
        <dt>Customer feedback</dt><dd>Each summary links to the original public review or listing. Open the source to read the review in context.</dd>
      </dl></div>}
    </Modal>
  </footer>
}
