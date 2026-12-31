import React, { useEffect, useState } from 'react'
import { getStorePhotos, uploadStorePhoto, removeStorePhoto } from '../services/storeService'
import Alert from './common/Alert'

export default function StorePhotoManager({ storeId, onChange }) {
  const [photos, setPhotos] = useState([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  useEffect(() => {
    let active = true
    getStorePhotos(storeId).then(items => { if (active) setPhotos(items) }).catch(failure => { if (active) setError(failure.message) })
    return () => { active = false }
  }, [storeId])

  async function upload(event) {
    const files = Array.from(event.target.files)
    event.target.value = ''
    setError('')
    setStatus('')
    if (!files.length) return
    if (photos.length + files.length > 5) { setError('Choose up to five photos in total.'); return }
    if (files.some(file => !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 3 * 1024 * 1024)) {
      setError('Choose JPEG, PNG or WebP photos up to 3 MB each.')
      return
    }
    setBusy(true)
    try {
      for (const file of files) await uploadStorePhoto(storeId, file)
      setStatus('Photos uploaded.')
    } catch (failure) {
      setError(failure.message)
    } finally {
      try { setPhotos(await getStorePhotos(storeId)); onChange() } catch (failure) { setError(failure.message) }
      setBusy(false)
    }
  }

  async function remove(photo) {
    setBusy(true)
    setError('')
    setStatus('')
    try {
      await removeStorePhoto(storeId, photo.id)
      setPhotos(items => items.filter(item => item.id !== photo.id))
      onChange()
      setStatus('Photo removed.')
    } catch (failure) { setError(failure.message) }
    finally { setBusy(false) }
  }

  return <section className="space-y-3">
    <h3 className="font-semibold">Store photos</h3>
    <p className="text-xs">Up to five JPEG, PNG or WebP photos, 3 MB each. The first photo is your cover. Photos save as soon as they upload.</p>
    {error && <Alert type="error" message={error} />}
    <p role="status" className="text-sm">{busy ? 'Saving photos…' : status}</p>
    <div className="store-photo-grid">{photos.map((photo, index) => <figure key={photo.id}>
      <img src={photo.url} alt={`Store photo ${index + 1}`} />
      <figcaption>{index === 0 ? 'Cover photo' : `Photo ${index + 1}`}</figcaption>
      <button type="button" disabled={busy} className="ledger-link" aria-label={`Remove store photo ${index + 1}`} onClick={() => remove(photo)}>Remove</button>
    </figure>)}</div>
    <label className="block text-sm">Upload store photos
      <input aria-label="Upload store photos" type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={busy || photos.length >= 5} onChange={upload} className="block w-full mt-2 text-sm" />
    </label>
  </section>
}
