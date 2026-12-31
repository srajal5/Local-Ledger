import React from 'react'

export default function NewStoreBadge({ store }) {
  return Number(store.is_new) === 1 ? <span className="new-store-badge">New</span> : null
}
