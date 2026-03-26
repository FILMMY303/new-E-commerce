const prisma = require('../config/prisma')
const {
    createHttpError,
    normalizeCouponCode,
    getCouponUsageForUser
} = require('../utils/coupon')

const handleError = (res, err) => {
    console.log(err)
    if (err.statusCode) {
        return res.status(err.statusCode).json({ message: err.message })
    }
    return res.status(500).json({ message: 'Server Error' })
}

const parseDateOrNull = (value) => {
    if (!value) return null
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) {
        throw createHttpError(400, 'Invalid date format')
    }
    return date
}

const sanitizeCouponPayload = (payload, isUpdate = false) => {
    const data = {}

    if (!isUpdate || payload.code !== undefined) {
        const code = normalizeCouponCode(payload.code)
        if (!isUpdate && !code) {
            throw createHttpError(400, 'Coupon code is required')
        }
        if (code) data.code = code
    }

    if (!isUpdate || payload.name !== undefined) {
        const name = payload.name ? String(payload.name).trim() : ''
        if (!isUpdate && !name) {
            throw createHttpError(400, 'Coupon name is required')
        }
        if (name) data.name = name
    }

    if (payload.description !== undefined) {
        data.description = payload.description ? String(payload.description).trim() : null
    }

    if (!isUpdate || payload.discountType !== undefined) {
        const discountType = String(payload.discountType || 'PERCENT').toUpperCase()
        if (!['PERCENT', 'FIXED'].includes(discountType)) {
            throw createHttpError(400, 'discountType must be PERCENT or FIXED')
        }
        data.discountType = discountType
    }

    if (!isUpdate || payload.discountValue !== undefined) {
        const discountValue = Number(payload.discountValue)
        if (Number.isNaN(discountValue) || discountValue <= 0) {
            throw createHttpError(400, 'discountValue must be greater than 0')
        }
        data.discountValue = discountValue
    }

    if (data.discountType === 'PERCENT' && data.discountValue > 100) {
        throw createHttpError(400, 'Percent discount cannot exceed 100')
    }

    if (payload.maxDiscount !== undefined) {
        if (payload.maxDiscount === null || payload.maxDiscount === '') {
            data.maxDiscount = null
        } else {
            const maxDiscount = Number(payload.maxDiscount)
            if (Number.isNaN(maxDiscount) || maxDiscount < 0) {
                throw createHttpError(400, 'maxDiscount must be a positive number')
            }
            data.maxDiscount = maxDiscount
        }
    }

    if (payload.minSpend !== undefined || !isUpdate) {
        const minSpend = Number(payload.minSpend || 0)
        if (Number.isNaN(minSpend) || minSpend < 0) {
            throw createHttpError(400, 'minSpend must be a positive number')
        }
        data.minSpend = minSpend
    }

    if (payload.usageLimit !== undefined) {
        if (payload.usageLimit === null || payload.usageLimit === '') {
            data.usageLimit = null
        } else {
            const usageLimit = Number(payload.usageLimit)
            if (Number.isNaN(usageLimit) || usageLimit < 1) {
                throw createHttpError(400, 'usageLimit must be at least 1')
            }
            data.usageLimit = Math.floor(usageLimit)
        }
    }

    if (payload.enabled !== undefined) {
        data.enabled = Boolean(payload.enabled)
    }

    if (payload.expiresAt !== undefined) {
        data.expiresAt = parseDateOrNull(payload.expiresAt)
    }

    if (isUpdate && Object.keys(data).length === 0) {
        throw createHttpError(400, 'No field to update')
    }

    return data
}

const assertClaimable = (coupon) => {
    if (!coupon.enabled) {
        throw createHttpError(400, 'Coupon is disabled')
    }
    if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
        throw createHttpError(400, 'Coupon is expired')
    }
    if (coupon.usageLimit !== null && coupon.usageLimit !== undefined && coupon.usedCount >= coupon.usageLimit) {
        throw createHttpError(400, 'Coupon usage limit reached')
    }
}

exports.createCoupon = async (req, res) => {
    try {
        const data = sanitizeCouponPayload(req.body)
        data.createdById = String(req.user.id)

        const coupon = await prisma.coupon.create({ data })
        res.json({ message: 'Coupon created', coupon })
    } catch (err) {
        handleError(res, err)
    }
}

exports.listCouponsForStaff = async (req, res) => {
    try {
        const coupons = await prisma.coupon.findMany({
            orderBy: { createdAt: 'desc' },
            include: {
                createdBy: {
                    select: {
                        id: true,
                        email: true,
                        role: true
                    }
                }
            }
        })

        res.json(coupons)
    } catch (err) {
        handleError(res, err)
    }
}

exports.updateCoupon = async (req, res) => {
    try {
        const id = String(req.params.id)
        const existingCoupon = await prisma.coupon.findUnique({
            where: { id }
        })

        if (!existingCoupon) {
            throw createHttpError(404, 'Coupon not found')
        }

        const data = sanitizeCouponPayload(req.body, true)
        const mergedCoupon = {
            ...existingCoupon,
            ...data
        }

        if (mergedCoupon.discountType === 'PERCENT' && mergedCoupon.discountValue > 100) {
            throw createHttpError(400, 'Percent discount cannot exceed 100')
        }

        const coupon = await prisma.coupon.update({
            where: { id },
            data
        })

        res.json({ message: 'Coupon updated', coupon })
    } catch (err) {
        handleError(res, err)
    }
}

exports.listAvailableCoupons = async (req, res) => {
    try {
        const userId = String(req.user.id)
        const now = new Date()

        const coupons = await prisma.coupon.findMany({
            where: {
                enabled: true,
                OR: [
                    { expiresAt: null },
                    { expiresAt: { gt: now } }
                ]
            },
            orderBy: { createdAt: 'desc' },
            include: {
                userCoupons: {
                    where: { userId },
                    select: {
                        id: true,
                        claimedAt: true,
                        usedAt: true,
                        orderId: true
                    }
                }
            }
        })

        const availableCoupons = coupons
            .filter((coupon) => coupon.usageLimit === null || coupon.usedCount < coupon.usageLimit)
            .map((coupon) => {
                const userCoupon = coupon.userCoupons[0] || null
                return {
                    ...coupon,
                    userCoupon,
                    claimed: Boolean(userCoupon),
                    used: Boolean(userCoupon?.usedAt),
                    userCoupons: undefined
                }
            })

        res.json(availableCoupons)
    } catch (err) {
        handleError(res, err)
    }
}

exports.listMyCoupons = async (req, res) => {
    try {
        const userId = String(req.user.id)
        const userCoupons = await prisma.userCoupon.findMany({
            where: { userId },
            orderBy: { claimedAt: 'desc' },
            include: {
                coupon: true,
                order: {
                    select: {
                        id: true,
                        createdAt: true,
                        finalTotal: true
                    }
                }
            }
        })

        res.json(userCoupons)
    } catch (err) {
        handleError(res, err)
    }
}

exports.claimCoupon = async (req, res) => {
    try {
        const userId = String(req.user.id)
        const couponId = req.body.couponId ? String(req.body.couponId) : null
        const code = req.body.code ? normalizeCouponCode(req.body.code) : null

        if (!couponId && !code) {
            throw createHttpError(400, 'couponId or code is required')
        }

        const coupon = await prisma.coupon.findFirst({
            where: couponId ? { id: couponId } : { code }
        })

        if (!coupon) {
            throw createHttpError(404, 'Coupon not found')
        }

        assertClaimable(coupon)

        const existed = await prisma.userCoupon.findUnique({
            where: {
                userId_couponId: {
                    userId,
                    couponId: coupon.id
                }
            }
        })

        if (existed) {
            return res.json({
                message: 'You already claimed this coupon',
                userCoupon: existed
            })
        }

        const userCoupon = await prisma.userCoupon.create({
            data: {
                userId,
                couponId: coupon.id
            }
        })

        res.json({ message: 'Claim coupon success', userCoupon })
    } catch (err) {
        handleError(res, err)
    }
}

exports.applyCouponToCart = async (req, res) => {
    try {
        const userId = String(req.user.id)
        const code = req.body.code

        const userCart = await prisma.cart.findFirst({
            where: { orderedById: userId },
            select: {
                id: true,
                cartTotal: true,
                products: {
                    select: { id: true }
                }
            }
        })

        if (!userCart || userCart.products.length === 0) {
            throw createHttpError(400, 'Cart is empty')
        }

        const usage = await getCouponUsageForUser({
            userId,
            code,
            cartTotal: userCart.cartTotal
        })

        res.json({
            message: 'Coupon applied',
            coupon: {
                id: usage.coupon.id,
                code: usage.coupon.code,
                name: usage.coupon.name,
                discountType: usage.coupon.discountType,
                discountValue: usage.coupon.discountValue
            },
            cartTotal: userCart.cartTotal,
            discount: usage.discount,
            finalTotal: usage.finalTotal
        })
    } catch (err) {
        handleError(res, err)
    }
}
