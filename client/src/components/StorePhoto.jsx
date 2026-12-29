import React from 'react'
import catalog from '../../../shared/pune-stores.json'

export { catalog }
export const storeDetails = key => catalog.find(store => store.key === key)

export default function StorePhoto({ store, className, eager = false }) {
  const details = storeDetails(store.directory_key ?? store.key)
  if (!details?.image) return null
  return <img className={className} src={details.image} alt={details.alt} loading={eager ? 'eager' : 'lazy'} />
}
