import sharp from 'sharp'
import pool from '../config/db.js'

export const listPhotos = async (req, res) => {
  const [photos] = await pool.query('SELECT id FROM store_photos WHERE store_id = ? ORDER BY id', [req.params.id])
  res.json({ success: true, photos: photos.map(photo => ({ id: photo.id, url: `/api/store-photos/${photo.id}` })) })
}

export const getPhoto = async (req, res) => {
  const [[photo]] = await pool.query('SELECT image FROM store_photos WHERE id = ?', [req.params.id])
  if (!photo) return res.status(404).json({ success: false, message: 'Photo unavailable.' })
  res.set('Content-Type', 'image/webp')
  res.set('X-Content-Type-Options', 'nosniff')
  res.set('Cache-Control', 'public, max-age=3600')
  res.send(photo.image)
}

async function lockStore(connection, storeId, user) {
  const [[store]] = await connection.query('SELECT owner_id FROM stores WHERE id = ? FOR UPDATE', [storeId])
  return store && (user.role === 'ADMIN' || store.owner_id === user.id)
}

export const uploadPhoto = async (req, res) => {
  if (!Buffer.isBuffer(req.body) || !req.body.length) {
    return res.status(400).json({ success: false, message: 'Choose a JPEG, PNG or WebP photo up to 3 MB.' })
  }
  const [[owned]] = await pool.query('SELECT owner_id FROM stores WHERE id = ?', [req.params.id])
  if (!owned || (req.user.role !== 'ADMIN' && owned.owner_id !== req.user.id)) {
    return res.status(403).json({ success: false, message: 'You can upload photos only for your own store.' })
  }
  let image
  try {
    const source = sharp(req.body, { limitInputPixels: 40000000 })
    const metadata = await source.metadata()
    if (!['jpeg', 'png', 'webp'].includes(metadata.format) || (metadata.pages || 1) > 1) throw new Error('Unsupported photo')
    image = await source.rotate().resize({ width: 1400, height: 1400, fit: 'inside', withoutEnlargement: true }).webp({ quality: 80 }).toBuffer()
    if (image.length > 2000000) throw new Error('Photo too large')
  } catch {
    return res.status(400).json({ success: false, message: 'Choose a valid JPEG, PNG or WebP photo, up to 40 megapixels.' })
  }
  const connection = await pool.getConnection()
  try {
    await connection.beginTransaction()
    if (!await lockStore(connection, req.params.id, req.user)) {
      await connection.rollback()
      return res.status(403).json({ success: false, message: 'Store access changed. Please refresh.' })
    }
    const [existingPhotos] = await connection.query('SELECT id FROM store_photos WHERE store_id = ? FOR UPDATE', [req.params.id])
    if (existingPhotos.length >= 5) {
      await connection.rollback()
      return res.status(409).json({ success: false, message: 'Each store can have up to five photos. Remove one before adding another.' })
    }
    const [result] = await connection.query('INSERT INTO store_photos (store_id, image) VALUES (?, ?)', [req.params.id, image])
    await connection.commit()
    res.status(201).json({ success: true, photo: { id: result.insertId, url: `/api/store-photos/${result.insertId}` } })
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
}

export const deletePhoto = async (req, res) => {
  const connection = await pool.getConnection()
  try {
    await connection.beginTransaction()
    if (!await lockStore(connection, req.params.id, req.user)) {
      await connection.rollback()
      return res.status(403).json({ success: false, message: 'You can manage photos only for your own store.' })
    }
    const [result] = await connection.query('DELETE FROM store_photos WHERE id = ? AND store_id = ?', [req.params.photoId, req.params.id])
    await connection.commit()
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Photo unavailable.' })
    res.json({ success: true })
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
}
