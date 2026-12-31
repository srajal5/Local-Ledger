import React, { useEffect, useState } from 'react'
import { getStorePhotos } from '../services/storeService'
import StorePhoto from './StorePhoto'

export default function StorePhotoGallery({ store }) {
  const [photos, setPhotos] = useState([])
  useEffect(() => {
    let active = true
    setPhotos([])
    if (store.id) getStorePhotos(store.id).then(items => { if (active) setPhotos(items) }).catch(() => {})
    return () => { active = false }
  }, [store.id, store.cover_photo_id])
  if (!photos.length) return <StorePhoto store={store} />
  return <div className="store-photo-grid">{photos.map((photo, index) =>
    <a href={photo.url} key={photo.id} target="_blank" rel="noreferrer" aria-label={`Open ${store.name} photo ${index + 1}`}>
      <img src={photo.url} alt={`${store.name}, photo ${index + 1}`} loading="lazy" />
    </a>)}</div>
}
