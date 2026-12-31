import mysql from 'mysql2/promise'
import dotenv from 'dotenv'

dotenv.config()

async function initDB() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    port: Number(process.env.DB_PORT) || 3306,
    ...(process.env.DB_SSL === 'true' && {
      ssl: {
        rejectUnauthorized: true,
        ...(process.env.DB_CA && { ca: process.env.DB_CA.replace(/\\n/g, '\n') }),
      },
    }),
  })

  const dbName = process.env.DB_NAME || 'store_rating_db'

  if (!/^[a-zA-Z0-9_]+$/.test(dbName)) throw new Error('Invalid database name')
  console.log(`Creating database '${dbName}' if not exists...`)
  await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``)
  await connection.query(`USE \`${dbName}\``)

  console.log('Creating users table...')
  await connection.query(`
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(60) NOT NULL,
      email VARCHAR(255) NOT NULL UNIQUE,
      password VARCHAR(255) NOT NULL,
      address VARCHAR(400) NOT NULL,
      role ENUM('ADMIN', 'USER', 'STORE_OWNER') NOT NULL DEFAULT 'USER',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `)

  console.log('Creating stores table...')
  await connection.query(`
    CREATE TABLE IF NOT EXISTS stores (
      id INT AUTO_INCREMENT PRIMARY KEY,
      directory_key VARCHAR(80) NULL UNIQUE,
      name VARCHAR(60) NOT NULL,
      email VARCHAR(255) NOT NULL UNIQUE,
      address VARCHAR(400) NOT NULL,
      owner_id INT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE SET NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `)

  // Existing installations may require an owner and a store contact email.
  const [columns] = await connection.query('SHOW COLUMNS FROM stores')
  if (columns.find(column => column.Field === 'owner_id').Null === 'NO') {
    const [keys] = await connection.query(
      "SELECT CONSTRAINT_NAME AS name FROM information_schema.KEY_COLUMN_USAGE WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'stores' AND COLUMN_NAME = 'owner_id' AND REFERENCED_TABLE_NAME = 'users'"
    )
    const drop = keys.map(key => 'DROP FOREIGN KEY ' + mysql.escapeId(key.name) + ', ').join('')
    await connection.query('ALTER TABLE stores ' + drop + 'MODIFY owner_id INT NULL, ADD FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE SET NULL')
  }
  if (columns.find(column => column.Field === 'email').Null === 'NO') {
    await connection.query('ALTER TABLE stores MODIFY email VARCHAR(255) NULL')
  }
  if (!columns.some(column => column.Field === 'directory_key')) {
    await connection.query('ALTER TABLE stores ADD directory_key VARCHAR(80) NULL')
  }
  const [indexes] = await connection.query('SHOW INDEX FROM stores')
  if (!indexes.some(index => index.Column_name === 'directory_key' && index.Non_unique === 0)) {
    await connection.query('ALTER TABLE stores ADD UNIQUE INDEX directory_key (directory_key)')
  }

  console.log('Creating ratings table...')
  await connection.query(`
    CREATE TABLE IF NOT EXISTS ratings (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      store_id INT NOT NULL,
      rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE CASCADE,
      UNIQUE KEY unique_user_store_rating (user_id, store_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `)

  await connection.query(`
    CREATE TABLE IF NOT EXISTS store_photos (
      id INT AUTO_INCREMENT PRIMARY KEY,
      store_id INT NOT NULL,
      image MEDIUMBLOB NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX store_photo_order (store_id, id),
      FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `)

  console.log('Database initialized successfully!')
  await connection.end()
  process.exit(0)
}

initDB().catch((err) => {
  console.error('Failed to initialize database:', err)
  process.exit(1)
})
