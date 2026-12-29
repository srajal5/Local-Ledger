import React, { useEffect, useRef, useState } from 'react'
import Brand from '../components/Brand'
import Modal from '../components/Modal'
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

export default function Landing({ onNavigate, directoryVisit }) {
  const [registered, setRegistered] = useState([])
  const [lookupFailed, setLookupFailed] = useState(false)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All categories')
  const [sort, setSort] = useState('featured')
  const [area, setArea] = useState('All areas')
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
    if (directoryVisit) directory.current?.scrollIntoView()
  }, [directoryVisit])

  const categories = [...new Set(catalog.map(store => store.category))].sort()
  const stores = catalog.map(store => ({
    ...store,
    ...registered.find(item => item.directory_key === store.key)
  }))
  const selected = stores.find(store => store.key === selectedKey)
  const visible = stores.filter(store => {
    const searchable = [store.name, store.address, store.category, store.area].join(' ').toLowerCase()
    const words = query.toLowerCase().replace(/hinjawadi/g, 'hinjewadi').trim().split(/\s+/)
    const matchesArea = area === 'All areas' || area === store.area
    const matchesCategory = category === 'All categories' || category === store.category
    return matchesArea && matchesCategory && words.every(word => searchable.includes(word))
  })

  if (sort === 'name') visible.sort((left, right) => left.name.localeCompare(right.name))
  if (sort === 'score') visible.sort((left, right) => right.score - left.score)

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
          <label>Sort by <select value={sort} onChange={event => setSort(event.target.value)}>
            <option value="featured">Featured</option>
            <option value="name">Name A–Z</option>
            <option value="score">Published score</option>
          </select></label>
        </div>
        <p className="directory-count" aria-live="polite">{visible.length} {visible.length === 1 ? 'place' : 'places'}{query.trim() && ` matching “${query.trim()}”`}</p>
        {visible.length === 0 ? <div className="directory-empty"><p>No places match your search.</p><button className="ledger-link" onClick={() => { setArea('All areas'); setCategory('All categories'); setQuery('') }}>Clear filters</button></div> :
          <div className="directory-grid">{visible.map(store => <article className="place-card" key={store.key}>
            <button className="place-photo" onClick={() => setSelectedKey(store.key)} aria-label={`View ${store.name}`}><StorePhoto store={store} /></button>
            <div className="place-body">
              <p className="place-meta">{store.category} · {store.area}</p>
              <h3>{store.name}</h3>
              <p className="place-description">{store.description}</p>
              <div className="place-rating"><strong><span aria-hidden="true">★</span> {store.score.toFixed(1)}</strong><a href={store.source} target="_blank" rel="noreferrer">{store.publisher} · {store.count} ↗</a></div>
              <button className="ledger-link" onClick={() => setSelectedKey(store.key)}>View store <span aria-hidden="true">↗</span></button>
            </div>
          </article>)}</div>}
      </section>
    </div>
    <Modal isOpen={!!selected} onClose={() => setSelectedKey(null)} title={selected?.name}>
      {selected && <div className="store-detail">
        <StorePhoto store={selected} />
        <a className="photo-credit" href={selected.photoUrl || selected.website} target="_blank" rel="noreferrer">Photo by {selected.photoCredit} ↗</a>
        <p>{selected.address}</p>
        <p><strong>Local Ledger rating</strong><br />{selected.total_ratings ? `${Number(selected.average_rating).toFixed(1)} / 5 from ${selected.total_ratings} rating(s)` : selected.id ? 'No Local Ledger ratings yet.' : lookupFailed ? 'Live ratings are unavailable.' : 'Local listing unavailable.'}</p>
        <p><a className="ledger-link" href={selected.source} target="_blank" rel="noreferrer">Published rating on {selected.publisher} ↗</a></p>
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
