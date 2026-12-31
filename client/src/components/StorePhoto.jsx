import React from 'react'
import catalog from '../../../shared/pune-stores.json'

export { catalog }
export const storeDetails = key => catalog.find(store => store.key === key)

export default function StorePhoto({ store, className, eager = false }) {
  const details = storeDetails(store.directory_key ?? store.key)
  const source = store.cover_photo_id ? `/api/store-photos/${store.cover_photo_id}` : details?.image
  if (!source) return null
  return <img className={className} src={source} alt={store.cover_photo_id ? `${store.name} store photo` : details.alt} loading={eager ? 'eager' : 'lazy'} />
}
