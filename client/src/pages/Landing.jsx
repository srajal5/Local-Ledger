import React, { useEffect, useRef, useState } from 'react'
import Brand from '../components/Brand'
import NewStoreBadge from '../components/NewStoreBadge'
import Modal from '../components/Modal'
import StorePhotoGallery from '../components/StorePhotoGallery'
import StoreComparison, { localScore } from '../components/StoreComparison'
import StorePhoto, { catalog } from '../components/StorePhoto'

export function PublicHeader({ onNavigate }) {
  return <header className="ledger-header"><div className="site-wrap header-inner">
    <button onClick={() => onNavigate('home')} aria-label="Local Ledger home"><Brand /></button>
    <nav aria-label="Main navigation">
      <button className="header-explore" onClick={() => onNavigate('home', true)}>Explore stores</button>
      <button onClick={() => onNavigate('login')}>Sign in</button>
      <button className="ledger-button" onClick={() => onNavigate('register')}>Join Local Ledger</button>
    </nav>
  </div></header>
}

function publishedCount(store) {
  const count = String(store.count).replaceAll(',', '').toLowerCase()
  return (parseFloat(count) || 0) * (count.endsWith('k') ? 1000 : 1)
}

export default function Landing({ onNavigate, directoryVisit }) {
  const [registered, setRegistered] = useState([])
  const [lookupFailed, setLookupFailed] = useState(false)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All categories')
  const [sort, setSort] = useState('featured')
  const [area, setArea] = useState('All areas')
  const [minScore, setMinScore] = useState('')
  const [comparison, setComparison] = useState([])
  const [compareOpen, setCompareOpen] = useState(false)

  function toggleComparison(key) {
    setComparison(keys => keys.includes(key) ? keys.filter(item => item !== key) : [...keys, key].slice(0, 2))
  }
  const [selectedKey, setSelectedKey] = useState(null)
  const directory = useRef(null)

  useEffect(() => {
    const controller = new AbortController()
    const api = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '')
    fetch(`${api}/directory`, { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error('Directory unavailable')
        return response.json()
      })
      .then(data => setRegistered(data.stores))
      .catch(error => { if (error.name !== 'AbortError') setLookupFailed(true) })
    return () => controller.abort()
  }, [])

  useEffect(() => {
    if (!directoryVisit) return
    if (directoryVisit.area) {
      setArea(directoryVisit.area)
      setCategory('All categories')
      setMinScore('')
      setQuery('')
    }
    directory.current?.scrollIntoView()
  }, [directoryVisit])

  const stores = [
    ...catalog.map(store => ({
      ...store,
      ...registered.find(item => item.directory_key === store.key)
    })),
    ...registered.filter(item => !catalog.some(store => store.key === item.directory_key)).map(store => ({
      ...store,
      key: `registered-${store.id}`,
      category: 'Local stores',
      area: /baner/i.test(store.address) ? 'Baner' : /hinj[ae]wadi/i.test(store.address) ? 'Hinjewadi' : 'Pune',
      landmark: 'Local Ledger listing',
      description: store.address,
      score: null,
    })),
  ]
  const categories = [...new Set(stores.map(store => store.category))].sort()
  const selected = stores.find(store => store.key === selectedKey)
  const visible = stores.filter(store => {
    const searchable = [store.name, store.address, store.category, store.area].join(' ').toLowerCase()
    const words = query.toLowerCase().replace(/hinjawadi/g, 'hinjewadi').trim().split(/\s+/)
    const matchesArea = area === 'All areas' || area === store.area
    const matchesCategory = category === 'All categories' || category === store.category
    return matchesArea && matchesCategory && (Number(store.score) >= Number(minScore)) && words.every(word => searchable.includes(word))
  })

  if (sort === 'featured') visible.sort((left, right) =>
    Number(right.is_new || 0) - Number(left.is_new || 0) ||
    (Number(right.is_new) === 1 ? new Date(right.created_at) - new Date(left.created_at) || right.id - left.id : 0))
  if (sort === 'name') visible.sort((left, right) => left.name.localeCompare(right.name))
  if (sort === 'score') visible.sort((left, right) => right.score - left.score)
  if (sort === 'volume') visible.sort((left, right) => publishedCount(right) - publishedCount(left))

  return <main className="ledger-main">
    <section className="site-wrap ledger-hero">
      <div className="hero-copy">
        <p className="ledger-kicker"><span aria-hidden="true">●</span> Pune neighbourhood guide</p>
        <h1>Good places.<br /><em>Close to home.</em></h1>
        <p>Find shops and cafés around Baner and Hinjewadi. See what visitors rated and share your own experience.</p>
        <form className="ledger-search" onSubmit={event => {
          event.preventDefault()
          directory.current?.scrollIntoView()
        }}>
          <label className="sr-only" htmlFor="store-search">Search places</label>
          <span aria-hidden="true">⌕</span>
          <input id="store-search" placeholder="Try a store or neighbourhood" value={query} onChange={event => setQuery(event.target.value)} />
          <button className="ledger-button">Find stores</button>
        </form>
      </div>
      <figure className="hero-photo">
        <StorePhoto store={catalog[0]} eager />
        <figcaption><strong>Pagdandi Bookstore & Coffee</strong><a href={catalog[0].photoUrl} target="_blank" rel="noreferrer">Baner · Photo via LBB ↗</a></figcaption>
      </figure>
    </section>
    <div className="directory-band">
      <section className="site-wrap ledger-directory" ref={directory}>
        <div className="directory-header">
          <div><p className="ledger-kicker">The directory</p><h2>Explore the neighbourhood</h2></div>
          <div className="area-filters" role="group" aria-label="Filter by neighbourhood">
            {['All areas', 'Baner', 'Hinjewadi'].map(item => <button key={item} onClick={() => setArea(item)} aria-pressed={item === area}>{item}</button>)}
          </div>
        </div>
        <div className="directory-options">
          <label>Category <select value={category} onChange={event => setCategory(event.target.value)}>
            {['All categories', ...categories].map(item => <option key={item}>{item}</option>)}
          </select></label>
          <label>Published score <select aria-label="Published score" value={minScore} onChange={event => setMinScore(event.target.value)}>
            <option value="">Any score</option><option value="4">4.0 and up</option><option value="4.5">4.5 and up</option>
          </select></label>
          <label>Sort by <select value={sort} onChange={event => setSort(event.target.value)}>
            <option value="featured">Featured</option>
            <option value="name">Name A–Z</option>
            <option value="score">Highest published score</option>
            <option value="volume">Most published ratings</option>
          </select></label>
        </div>
        <p className="directory-count" aria-live="polite">{visible.length} {visible.length === 1 ? 'place' : 'places'}{query.trim() && ` matching “${query.trim()}”`}</p>
        {visible.length === 0 ? <div className="directory-empty"><p>No places match your search.</p><button className="ledger-link" onClick={() => { setArea('All areas'); setCategory('All categories'); setMinScore(''); setQuery('') }}>Clear filters</button></div> :
          <div className="directory-grid">{visible.map(store => <article className="place-card" key={store.key}>
            {(store.cover_photo_id || store.image) ? <button className="place-photo" onClick={() => setSelectedKey(store.key)} aria-label={`View ${store.name}`}><StorePhoto store={store} /></button> :
              <div className="address-card"><span>{store.area} · Pune</span><strong>{store.landmark}</strong>{store.photoUrl && <a href={store.photoUrl} target="_blank" rel="noreferrer" aria-label={`See photos of ${store.name}`}>Branch photos ↗</a>}</div>}
            <div className="place-body">
              <p className="place-meta">{store.category} · {store.area}</p>
              <h3>{store.name} <NewStoreBadge store={store} /></h3>
              <p className="place-description">{store.description}</p>
              <div className="place-rating">{store.source ? <><strong><span aria-hidden="true">★</span> {store.score.toFixed(1)}</strong><a href={store.source} target="_blank" rel="noreferrer">{store.publisher} · {store.count} ↗</a></> :
                <span>Local Ledger · {localScore(store, lookupFailed)}</span>}</div>
              <div className="card-actions">
                <button className="ledger-link" onClick={() => setSelectedKey(store.key)}>View store <span aria-hidden="true">↗</span></button>
                <button className="compare-choice" aria-pressed={comparison.includes(store.key)} aria-label={`Compare ${store.name}`} disabled={comparison.length === 2 && !comparison.includes(store.key)} onClick={() => toggleComparison(store.key)}>{comparison.includes(store.key) ? '✓ Selected' : '+ Compare'}</button>
              </div>
            </div>
          </article>)}</div>}
        <StoreComparison stores={comparison.map(key => stores.find(store => store.key === key))} open={compareOpen} onOpen={() => setCompareOpen(true)} onClose={() => setCompareOpen(false)} onRemove={toggleComparison} lookupFailed={lookupFailed} />
      </section>
    </div>
    <Modal isOpen={!!selected} onClose={() => setSelectedKey(null)} title={selected?.name}>
      {selected && <div className="store-detail">
        <StorePhotoGallery store={selected} />
        {selected.cover_photo_id ? <p className="photo-credit">Photos uploaded by the store owner</p> : (selected.photoUrl || selected.website) && <a className="photo-credit" href={selected.photoUrl || selected.website} target="_blank" rel="noreferrer">{selected.photoCredit ? `Photo by ${selected.photoCredit}` : 'Open branch photo gallery'} ↗</a>}
        <p>{selected.address}</p>
        <p><strong>Local Ledger rating</strong><br />{localScore(selected, lookupFailed)}</p>
        {selected.source && <p><a className="ledger-link" href={selected.source} target="_blank" rel="noreferrer">{selected.score.toFixed(1)} / 5 from {selected.count} ratings on {selected.publisher} ↗</a>
          {selected.checkedOn && <small className="snapshot-date">Source checked <time dateTime={selected.checkedOn}>{new Date(selected.checkedOn + 'T12:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</time></small>}</p>}
        {selected.review && <div className="sourced-review">
          <h3>Customer feedback</h3><strong>{selected.review.author}{selected.review.stars && ` · ${selected.review.stars}/5 on ${selected.publisher}`}</strong>
          <p>{selected.review.summary}</p>
          <a className="ledger-link" href={selected.review.source || selected.source} target="_blank" rel="noreferrer">View customer review source ↗</a>
        </div>}
        <div className="store-actions">
          <a className="ledger-link" href={selected.maps || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(selected.name + ' ' + selected.address)}`} target="_blank" rel="noreferrer">Directions ↗</a>
          {selected.website && <a className="ledger-link" href={selected.website} target="_blank" rel="noreferrer">Store website ↗</a>}
          {selected.id && <button className="ledger-button" onClick={() => onNavigate('login', false, selected.id)}>Sign in to rate</button>}
        </div>
      </div>}
    </Modal>
  </main>
}
