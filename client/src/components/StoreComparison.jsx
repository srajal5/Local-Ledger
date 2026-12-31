import React from 'react'
import Modal from './Modal'

export function localScore(store, lookupFailed) {
  const count = Number(store.total_ratings)
  if (count > 0) return `${Number(store.average_rating).toFixed(1)} / 5 · ${count} ${count === 1 ? 'rating' : 'ratings'}`
  if (store.id) return 'No ratings yet'
  return lookupFailed ? 'Live ratings unavailable' : 'Awaiting live listing'
}

export default function StoreComparison({ stores, open, onClose, onRemove, onOpen, lookupFailed }) {
  if (!stores.length) return null
  return <>
    <aside className="compare-tray" aria-label="Store comparison selection">
      <div className="compare-picks">
        {stores.map(store => <button key={store.key} aria-label={`Remove ${store.name} from comparison`} onClick={() => onRemove(store.key)}>{store.name} <span aria-hidden="true">×</span></button>)}
      </div>
      <button className="ledger-button" disabled={stores.length < 2} onClick={onOpen}>{stores.length === 2 ? 'Compare stores' : 'Choose a second store'}</button>
    </aside>
    <Modal isOpen={open} onClose={onClose} title="Compare stores">
      <table className="compare-table">
        <caption className="sr-only">Location and ratings for your two selected stores</caption>
        <thead><tr><td></td>{stores.map(store => <th scope="col" key={store.key}>{store.name}</th>)}</tr></thead>
        <tbody>
          <tr><th scope="row">Address</th>{stores.map(store => <td key={store.key}>{store.address}</td>)}</tr>
          <tr><th scope="row">Published score</th>{stores.map(store => <td key={store.key}>{store.source ? <><strong>{store.score.toFixed(1)} / 5</strong><br />{store.count} ratings<br /><a href={store.source} target="_blank" rel="noreferrer">{store.publisher} ↗</a></> : 'No external score'}</td>)}</tr>
          <tr><th scope="row">Local Ledger</th>{stores.map(store => <td key={store.key}>{localScore(store, lookupFailed)}</td>)}</tr>
        </tbody>
      </table>
    </Modal>
  </>
}
