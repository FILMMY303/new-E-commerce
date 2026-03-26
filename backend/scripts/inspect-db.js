require('dotenv').config()
const { MongoClient } = require('mongodb')

const MONGODB_DATABASE_URL = process.env.MONGODB_DATABASE_URL || process.env.DATABASE_URL
const MONGODB_DB_NAME = process.env.MONGODB_DB_NAME

const parseMongoDbName = (uri) => {
  const parsed = new URL(uri)
  const dbName = parsed.pathname.replace(/^\//, '')
  return dbName || null
}

async function main() {
  if (!MONGODB_DATABASE_URL) {
    throw new Error('Missing MONGODB_DATABASE_URL or DATABASE_URL')
  }

  const client = new MongoClient(MONGODB_DATABASE_URL)
  try {
    await client.connect()
    const dbName = MONGODB_DB_NAME || parseMongoDbName(MONGODB_DATABASE_URL)
    if (!dbName) {
      throw new Error('Cannot determine MongoDB database name. Set MONGODB_DB_NAME')
    }

    const db = client.db(dbName)
    const collections = await db.listCollections().toArray()

    console.log('Collections:')
    console.log(collections.map((item) => item.name))

    const targets = ['user', 'product', 'cart', 'order', 'productoncart', 'productonorder', 'category', 'image']
    for (const collectionName of targets) {
      try {
        const sample = await db.collection(collectionName).findOne({})
        if (!sample) {
          console.log(`\nCollection ${collectionName} is empty`)
          continue
        }

        console.log(`\nFields for ${collectionName}:`)
        console.log(Object.keys(sample))
      } catch (err) {
        console.log(`\nCollection ${collectionName} not available or inaccessible:`)
        console.log(err.message)
      }
    }
  } finally {
    await client.close()
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
