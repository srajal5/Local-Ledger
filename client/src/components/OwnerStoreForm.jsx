import React, { useState } from 'react'
import Modal from './Modal'
import Input from './common/Input'
import Button from './common/Button'
import Alert from './common/Alert'
import StorePhotoManager from './StorePhotoManager'
import { createStore, updateStore } from '../services/storeService'

export default function OwnerStoreForm({ open, onClose, onCreated, store, onPhotosChange }) {
  const [form, setForm] = useState({ name: store?.name || '', email: store?.email || '', address: store?.address || '' })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  function change(event) {
    setForm(current => ({ ...current, [event.target.name]: event.target.value }))
    setError('')
  }

  async function submit(event) {
    event.preventDefault()
    setError('')
    if ((!store || form.name.trim() !== store.name) && (form.name.trim().length < 20 || form.name.trim().length > 60)) {
      setError('Store name must be between 20 and 60 characters long.')
      return
    }
    if (!form.address.trim()) {
      setError('Enter a store address.')
      return
    }
    setSaving(true)
    try {
      const details = { ...(!store || form.name.trim() !== store.name ? { name: form.name.trim() } : {}), email: form.email.trim(), address: form.address.trim() }
      const saved = store ? await updateStore(store.id, details) : await createStore(details)
      setForm({ name: '', email: '', address: '' })
      onCreated(saved)
    } catch (failure) {
      setError(failure.message)
    } finally {
      setSaving(false)
    }
  }

  return <Modal isOpen={open} onClose={() => { if (!saving) onClose() }} title={store ? "Edit store" : "List your store"}>
    <form onSubmit={submit} className="space-y-4">
      <p className="text-sm">{store ? "Update the details customers see in the directory." : "Your store will appear immediately. After publishing, choose Edit store to add photos."}</p>
      {error && <Alert type="error" message={error} />}
      <Input id="owner-store-name" label="Store name (20–60 characters)" name="name" value={form.name} onChange={change} minLength={20} maxLength={60} required />
      <Input id="owner-store-email" label="Store email" name="email" type="email" value={form.email} onChange={change} maxLength={255} required />
      <Input id="owner-store-address" label="Store address" name="address" value={form.address} onChange={change} maxLength={400} required />
      {store && <StorePhotoManager storeId={store.id} onChange={onPhotosChange} />}
      <div className="flex justify-end gap-3">
        <Button variant="secondary" disabled={saving} onClick={onClose} type="button">Cancel</Button>
        <Button type="submit" loading={saving}>{store ? "Save changes" : "Publish store"}</Button>
      </div>
    </form>
  </Modal>
}
