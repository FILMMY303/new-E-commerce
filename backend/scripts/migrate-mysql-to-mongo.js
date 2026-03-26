require('dotenv').config()

const mysql = require('mysql2/promise')
const { MongoClient, ObjectId } = require('mongodb')

const MYSQL_DATABASE_URL = process.env.MYSQL_DATABASE_URL
const MONGODB_DATABASE_URL = process.env.MONGODB_DATABASE_URL
const MONGODB_DB_NAME = process.env.MONGODB_DB_NAME
const SHOULD_DROP = process.argv.includes('--drop')

const requiredTables = [
    'user',
    'category',
    'product',
    'cart',
    'productoncart',
    'order',
    'productonorder',
    'image',
    'passwordresettoken',
    'coupon',
    'usercoupon'
]

const toDate = (value) => (value ? new Date(value) : null)
const toObjectId = (map, legacyId) => {
    if (legacyId === null || typeof legacyId === 'undefined') return null
    return map.get(String(legacyId)) || null
}

const parseMongoDbName = (uri) => {
    const parsed = new URL(uri)
    const dbName = parsed.pathname.replace(/^\//, '')
    return dbName || null
}

const fetchRows = async (conn, tableName) => {
    const [rows] = await conn.query(`SELECT * FROM \`${tableName}\``)
    return rows
}

const buildIdMap = (rows) => {
    const map = new Map()
    for (const row of rows) {
        map.set(String(row.id), new ObjectId())
    }
    return map
}

const insertMany = async (db, collectionName, docs) => {
    if (!docs.length) return
    await db.collection(collectionName).insertMany(docs, { ordered: true })
}

const ensureTablesExist = async (conn) => {
    const [tables] = await conn.query('SHOW TABLES')
    const existingNames = new Set(
        tables.flatMap((row) => Object.values(row).map((value) => String(value).toLowerCase()))
    )

    const missing = requiredTables.filter((tableName) => !existingNames.has(tableName))
    if (missing.length) {
        throw new Error(`Missing MySQL tables: ${missing.join(', ')}`)
    }
}

async function runMigration() {
    if (!MYSQL_DATABASE_URL) {
        throw new Error('Missing MYSQL_DATABASE_URL in environment')
    }

    if (!MONGODB_DATABASE_URL) {
        throw new Error('Missing MONGODB_DATABASE_URL in environment')
    }

    const mysqlConn = await mysql.createConnection(MYSQL_DATABASE_URL)
    const mongoClient = new MongoClient(MONGODB_DATABASE_URL)

    try {
        await ensureTablesExist(mysqlConn)

        await mongoClient.connect()
        const dbName = MONGODB_DB_NAME || parseMongoDbName(MONGODB_DATABASE_URL)
        if (!dbName) {
            throw new Error('Cannot determine MongoDB database name. Set MONGODB_DB_NAME')
        }
        const db = mongoClient.db(dbName)

        const [
            userRows,
            categoryRows,
            productRows,
            cartRows,
            productOnCartRows,
            orderRows,
            productOnOrderRows,
            imageRows,
            passwordResetTokenRows,
            couponRows,
            userCouponRows
        ] = await Promise.all([
            fetchRows(mysqlConn, 'user'),
            fetchRows(mysqlConn, 'category'),
            fetchRows(mysqlConn, 'product'),
            fetchRows(mysqlConn, 'cart'),
            fetchRows(mysqlConn, 'productoncart'),
            fetchRows(mysqlConn, 'order'),
            fetchRows(mysqlConn, 'productonorder'),
            fetchRows(mysqlConn, 'image'),
            fetchRows(mysqlConn, 'passwordresettoken'),
            fetchRows(mysqlConn, 'coupon'),
            fetchRows(mysqlConn, 'usercoupon')
        ])

        const userIdMap = buildIdMap(userRows)
        const categoryIdMap = buildIdMap(categoryRows)
        const productIdMap = buildIdMap(productRows)
        const cartIdMap = buildIdMap(cartRows)
        const orderIdMap = buildIdMap(orderRows)
        const productOnCartIdMap = buildIdMap(productOnCartRows)
        const productOnOrderIdMap = buildIdMap(productOnOrderRows)
        const imageIdMap = buildIdMap(imageRows)
        const passwordResetTokenIdMap = buildIdMap(passwordResetTokenRows)
        const couponIdMap = buildIdMap(couponRows)
        const userCouponIdMap = buildIdMap(userCouponRows)

        const docs = {
            user: userRows.map((row) => ({
                _id: toObjectId(userIdMap, row.id),
                email: row.email,
                password: row.password,
                name: row.name,
                picture: row.picture,
                role: row.role || 'user',
                enabled: Boolean(row.enabled),
                address: row.address,
                createdAt: toDate(row.createdAt) || new Date(),
                updatedAt: toDate(row.updatedAt) || new Date()
            })),
            category: categoryRows.map((row) => ({
                _id: toObjectId(categoryIdMap, row.id),
                name: row.name,
                createdAt: toDate(row.createdAt) || new Date(),
                updatedAt: toDate(row.updatedAt) || new Date()
            })),
            product: productRows.map((row) => ({
                _id: toObjectId(productIdMap, row.id),
                title: row.title,
                description: row.description,
                price: Number(row.price),
                sold: Number(row.sold || 0),
                quantity: Number(row.quantity || 0),
                createdAt: toDate(row.createdAt) || new Date(),
                updatedAt: toDate(row.updatedAt) || new Date(),
                categoryId: toObjectId(categoryIdMap, row.categoryId),
                ownerId: toObjectId(userIdMap, row.ownerId)
            })),
            cart: cartRows.map((row) => ({
                _id: toObjectId(cartIdMap, row.id),
                cartTotal: Number(row.cartTotal || 0),
                createdAt: toDate(row.createdAt) || new Date(),
                updatedAt: toDate(row.updatedAt) || new Date(),
                orderedById: toObjectId(userIdMap, row.orderedById)
            })),
            productoncart: productOnCartRows.map((row) => ({
                _id: toObjectId(productOnCartIdMap, row.id),
                cartId: toObjectId(cartIdMap, row.cartId),
                productId: toObjectId(productIdMap, row.productId),
                count: Number(row.count || 0),
                price: Number(row.price || 0)
            })),
            order: orderRows.map((row) => ({
                _id: toObjectId(orderIdMap, row.id),
                cartTotal: Number(row.cartTotal || 0),
                orderStatus: row.orderStatus || 'Not Process',
                createdAt: toDate(row.createdAt) || new Date(),
                updatedAt: toDate(row.updatedAt) || new Date(),
                orderedById: toObjectId(userIdMap, row.orderedById),
                stripePaymentId: row.stripePaymentId,
                amount: Number(row.amount || 0),
                status: row.status,
                currentcy: row.currentcy,
                proofFile: row.proofFile,
                couponCode: row.couponCode,
                couponDiscount: Number(row.couponDiscount || 0),
                finalTotal: Number(row.finalTotal || 0)
            })),
            productonorder: productOnOrderRows.map((row) => ({
                _id: toObjectId(productOnOrderIdMap, row.id),
                productId: toObjectId(productIdMap, row.productId),
                orderId: toObjectId(orderIdMap, row.orderId),
                count: Number(row.count || 0),
                price: Number(row.price || 0)
            })),
            image: imageRows.map((row) => ({
                _id: toObjectId(imageIdMap, row.id),
                asset_id: row.asset_id,
                public_id: row.public_id,
                url: row.url,
                secure_url: row.secure_url,
                createdAt: toDate(row.createdAt) || new Date(),
                updatedAt: toDate(row.updatedAt) || new Date(),
                productId: toObjectId(productIdMap, row.productId)
            })),
            passwordresettoken: passwordResetTokenRows.map((row) => ({
                _id: toObjectId(passwordResetTokenIdMap, row.id),
                tokenHash: row.tokenHash,
                expiresAt: toDate(row.expiresAt) || new Date(),
                usedAt: toDate(row.usedAt),
                createdAt: toDate(row.createdAt) || new Date(),
                userId: toObjectId(userIdMap, row.userId)
            })),
            coupon: couponRows.map((row) => ({
                _id: toObjectId(couponIdMap, row.id),
                code: row.code,
                name: row.name,
                description: row.description,
                discountType: row.discountType || 'PERCENT',
                discountValue: Number(row.discountValue || 0),
                maxDiscount: row.maxDiscount === null ? null : Number(row.maxDiscount),
                minSpend: Number(row.minSpend || 0),
                usageLimit: row.usageLimit === null ? null : Number(row.usageLimit),
                usedCount: Number(row.usedCount || 0),
                enabled: Boolean(row.enabled),
                expiresAt: toDate(row.expiresAt),
                createdById: toObjectId(userIdMap, row.createdById),
                createdAt: toDate(row.createdAt) || new Date(),
                updatedAt: toDate(row.updatedAt) || new Date()
            })),
            usercoupon: userCouponRows.map((row) => ({
                _id: toObjectId(userCouponIdMap, row.id),
                userId: toObjectId(userIdMap, row.userId),
                couponId: toObjectId(couponIdMap, row.couponId),
                claimedAt: toDate(row.claimedAt) || new Date(),
                usedAt: toDate(row.usedAt),
                orderId: toObjectId(orderIdMap, row.orderId)
            }))
        }

        if (SHOULD_DROP) {
            await Promise.all(
                Object.keys(docs).map((collectionName) => db.collection(collectionName).deleteMany({}))
            )
        }

        for (const [collectionName, collectionDocs] of Object.entries(docs)) {
            await insertMany(db, collectionName, collectionDocs)
            console.log(`Inserted ${collectionDocs.length} documents into ${collectionName}`)
        }

        console.log('MySQL to MongoDB migration completed successfully')
    } finally {
        await mysqlConn.end()
        await mongoClient.close()
    }
}

runMigration().catch((err) => {
    console.error('Migration failed:', err.message)
    process.exit(1)
})
