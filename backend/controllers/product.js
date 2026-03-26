const prisma = require("../config/prisma")
const cloudinary = require('cloudinary').v2;


// Configuration
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

const normalizeProductPayload = (payload = {}) => {
    const categoryId = payload.categoryId === "" || payload.categoryId === null || typeof payload.categoryId === "undefined"
        ? null
        : String(payload.categoryId)

    return {
        title: String(payload.title || "").trim(),
        description: String(payload.description || "").trim(),
        price: Number(payload.price),
        quantity: Number(payload.quantity),
        categoryId,
        images: Array.isArray(payload.images) ? payload.images : []
    }
}

const mapImageCreateData = (images = []) => images.map((item) => ({
    asset_id: item.asset_id,
    public_id: item.public_id,
    url: item.url,
    secure_url: item.secure_url
}))

const deleteImagesFromCloudinary = async (images = []) => {
    const deletedImage = images.map((image) =>
        new Promise((resolve, reject) => {
            cloudinary.uploader.destroy(image.public_id, (error, result) => {
                if (error) reject(error)
                else resolve(result)
            })
        })
    )

    await Promise.all(deletedImage)
}

const buildProductData = (payload, ownerId) => {
    const data = {
        title: payload.title,
        description: payload.description,
        price: payload.price,
        quantity: payload.quantity,
        images: {
            create: mapImageCreateData(payload.images)
        }
    }

    if (payload.categoryId) {
        data.category = {
            connect: { id: payload.categoryId }
        }
    }

    if (ownerId) {
        data.owner = {
            connect: { id: ownerId }
        }
    }

    return data
}

const removeProductFromCarts = async (productId) => {
    const cartRows = await prisma.productOnCart.findMany({
        where: { productId },
        select: { cartId: true }
    })

    if (cartRows.length === 0) {
        return
    }

    const affectedCartIds = [...new Set(cartRows.map((row) => row.cartId))]

    await prisma.$transaction(async (tx) => {
        await tx.productOnCart.deleteMany({
            where: { productId }
        })

        for (const cartId of affectedCartIds) {
            const cartItems = await tx.productOnCart.findMany({
                where: { cartId },
                select: {
                    price: true,
                    count: true
                }
            })

            if (cartItems.length === 0) {
                await tx.cart.deleteMany({
                    where: { id: cartId }
                })
                continue
            }

            const cartTotal = cartItems.reduce(
                (sum, item) => sum + (Number(item.price) * Number(item.count)),
                0
            )

            await tx.cart.update({
                where: { id: cartId },
                data: { cartTotal }
            })
        }
    })
}



exports.create = async (req, res) => {
    try {
        const payload = normalizeProductPayload(req.body)
        const product = await prisma.product.create({
            data: buildProductData(payload, String(req.user.id))
        })
        res.send(product)
    } catch (err) {
        console.log(err)
        res.status(500).json({ message: "Server error" })
    }
}
exports.list = async (req, res) => {
    try {
        // code
        const { count } = req.params
        const products = await prisma.product.findMany({
            take: parseInt(count),
            orderBy: { createdAt: "desc" },
            include: {
                category: true,
                images: true
            }
        })
        res.send(products)
    } catch (err) {
        console.log(err)
        res.status(500).json({ message: "Server error" })
    }
}
exports.read = async (req, res) => {
    try {
        // code
        const { id } = req.params
        const products = await prisma.product.findFirst({
            where: {
                id: String(id)
            },
            include: {
                category: true,
                images: true
            }
        })
        res.send(products)
    } catch (err) {
        console.log(err)
        res.status(500).json({ message: "Server error" })
    }
}
exports.update = async (req, res) => {
    try {
        const payload = normalizeProductPayload(req.body)

        await prisma.image.deleteMany({
            where: {
                productId: String(req.params.id)
            }
        })

        const product = await prisma.product.update({
            where: {
                id: String(req.params.id)
            },
            data: buildProductData(payload, undefined)
        })
        res.send(product)
    } catch (err) {
        console.log(err)
        res.status(500).json({ message: "Server error" })
    }
}
exports.remove = async (req, res) => {
    try {
        // code
        const { id } = req.params
        // หนังชีวิต 
        // Step 1 ค้นหาสินค้า include images
        const product = await prisma.product.findFirst({
            where: { id: String(id) },
            include: { images: true }
        })
        if (!product) {
            return res.status(400).json({ message: 'Product not found!!' })
        }
        await deleteImagesFromCloudinary(product.images)
        await removeProductFromCarts(product.id)
        // Step 3 ลบสินค้า
        await prisma.product.delete({
            where: {
                id: String(id)
            }
        })

        res.send('Deleted Success')
    } catch (err) {
        console.log(err)
        res.status(500).json({ message: "Server error" })
    }
}

exports.createByUser = async (req, res) => {
    try {
        const payload = normalizeProductPayload(req.body)
        const product = await prisma.product.create({
            data: buildProductData(payload, String(req.user.id)),
            include: {
                category: true,
                images: true
            }
        })

        res.json({ ok: true, product })
    } catch (err) {
        console.log(err)
        res.status(500).json({ message: "Server error" })
    }
}

exports.listOwnProducts = async (req, res) => {
    try {
        const products = await prisma.product.findMany({
            where: {
                ownerId: String(req.user.id)
            },
            orderBy: {
                createdAt: "desc"
            },
            include: {
                category: true,
                images: true
            }
        })

        res.json({ ok: true, products })
    } catch (err) {
        console.log(err)
        res.status(500).json({ message: "Server error" })
    }
}

exports.updateOwnProduct = async (req, res) => {
    try {
        const id = String(req.params.id)
        const ownerId = String(req.user.id)

        const existingProduct = await prisma.product.findFirst({
            where: {
                id,
                ownerId
            }
        })

        if (!existingProduct) {
            return res.status(404).json({ message: "Product not found" })
        }

        const payload = normalizeProductPayload(req.body)

        await prisma.image.deleteMany({
            where: {
                productId: id
            }
        })

        const product = await prisma.product.update({
            where: {
                id
            },
            data: buildProductData(payload, ownerId),
            include: {
                category: true,
                images: true
            }
        })

        res.json({ ok: true, product })
    } catch (err) {
        console.log(err)
        res.status(500).json({ message: "Server error" })
    }
}

exports.removeOwnProduct = async (req, res) => {
    try {
        const id = String(req.params.id)
        const ownerId = String(req.user.id)

        const product = await prisma.product.findFirst({
            where: {
                id,
                ownerId
            },
            include: {
                images: true
            }
        })

        if (!product) {
            return res.status(404).json({ message: "Product not found" })
        }

        await deleteImagesFromCloudinary(product.images)
        await removeProductFromCarts(product.id)

        await prisma.product.delete({
            where: {
                id
            }
        })

        res.json({ ok: true, message: "Deleted Success" })
    } catch (err) {
        console.log(err)
        res.status(500).json({ message: "Server error" })
    }
}
exports.listby = async (req, res) => {
    try {
        // code
        const { sort, order, limit } = req.body
        console.log(sort, order, limit)
        const products = await prisma.product.findMany({
            take: limit,
            orderBy: { [sort]: order },
            include: { 
                category: true,
                images:true
             }
        })
        res.send(products)
    } catch (err) {
        console.log(err)
        res.status(500).json({ message: "Server error" })
    }
}




const handleQuery = async (req, res, query) => {
    try {
        //code
        const products = await prisma.product.findMany({
            where: {
                title: {
                    contains: query,
                }
            },
            include: {
                category: true,
                images: true
            }

        })
        res.send(products)
    } catch (err) {
        //err
        console.log(err)
        res.status(500).json({ message: "Search Error" })
    }
}
const handlePrice = async (req, res, priceRange) => {
    try {
        const products = await prisma.product.findMany({
            where: {
                price: {
                    gte: priceRange[0],
                    lte: priceRange[1]
                }
            },
            include: {
                category: true,
                images: true
            }
        })
        res.send(products)
    } catch (err) {
        console.log(err)
        res.status(500).json({ message: 'Server Error ' })
    }
}
const handleCategory = async (req, res, categoryId) => {
    try {
        const products = await prisma.product.findMany({
            where: {
                categoryId: {
                    in: categoryId.map((id) => String(id))
                }
            },
            include: {
                category: true,
                images: true
            }
        })
        res.send(products)
    } catch (err) {
        console.log(err)
        res.status(500).json({ message: 'Server Error ' })
    }
}

exports.searchFilters = async (req, res) => {
    try {
        // code
        const { query, category, price } = req.body

        if (query) {
            console.log('query-->', query)
            await handleQuery(req, res, query)
        }
        if (category) {
            console.log('category-->', category)
            await handleCategory(req, res, category)
        }
        if (price) {
            console.log('price-->', price)
            await handlePrice(req, res, price)
        }

        // res.send('Hello searchFilters Product')
    } catch (err) {
        console.log(err)
        res.status(500).json({ message: "Server error" })
    }
}






exports.createImages = async (req, res) => {
    try {
        //code
        // console.log(req.body)
        const result = await cloudinary.uploader.upload(req.body.image, {
            public_id: `IMG-${Date.now()}`,
            resource_type: 'auto',
            folder: 'Ecom2024'
        })
        res.send(result)
    } catch (err) {
        //err
        console.log(err)
        res.status(500).json({ message: "Server Error" })
    }
}
exports.removeImage = async (req, res) => {
    try {
        //code
        const { public_id } = req.body
        // console.log(public_id)
        cloudinary.uploader.destroy(public_id, (result) => {
            res.send('Remove Image Success!!!')
        })

    } catch (err) {
        //err
        console.log(err)
        res.status(500).json({ message: "Server Error" })
    }
}