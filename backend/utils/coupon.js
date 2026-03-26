const prisma = require('../config/prisma')

const createHttpError = (statusCode, message) => {
    const err = new Error(message)
    err.statusCode = statusCode
    return err
}

const normalizeCouponCode = (code = '') => String(code).trim().toUpperCase()

const calculateCouponDiscount = (coupon, cartTotal) => {
    let discount = 0

    if (coupon.discountType === 'FIXED') {
        discount = Number(coupon.discountValue)
    } else {
        discount = (Number(cartTotal) * Number(coupon.discountValue)) / 100
    }

    if (coupon.maxDiscount !== null && coupon.maxDiscount !== undefined) {
        discount = Math.min(discount, Number(coupon.maxDiscount))
    }

    discount = Math.min(discount, Number(cartTotal))
    discount = Math.max(0, discount)

    return Number(discount.toFixed(2))
}

const assertCouponIsValidForCart = (coupon, cartTotal) => {
    if (!coupon.enabled) {
        throw createHttpError(400, 'Coupon is disabled')
    }

    if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
        throw createHttpError(400, 'Coupon is expired')
    }

    if (coupon.usageLimit !== null && coupon.usageLimit !== undefined && coupon.usedCount >= coupon.usageLimit) {
        throw createHttpError(400, 'Coupon usage limit reached')
    }

    if (Number(cartTotal) < Number(coupon.minSpend || 0)) {
        throw createHttpError(400, `Minimum spend is ${coupon.minSpend}`)
    }
}

const getCouponUsageForUser = async ({ db = prisma, userId, code, cartTotal }) => {
    const normalizedCode = normalizeCouponCode(code)

    if (!normalizedCode) {
        throw createHttpError(400, 'Coupon code is required')
    }

    const coupon = await db.coupon.findUnique({
        where: { code: normalizedCode }
    })

    if (!coupon) {
        throw createHttpError(404, 'Coupon not found')
    }

    assertCouponIsValidForCart(coupon, cartTotal)

    const userCoupon = await db.userCoupon.findUnique({
        where: {
            userId_couponId: {
                userId: String(userId),
                couponId: coupon.id
            }
        }
    })

    if (!userCoupon) {
        throw createHttpError(400, 'Please claim this coupon first')
    }

    if (userCoupon.usedAt) {
        throw createHttpError(400, 'Coupon already used')
    }

    const discount = calculateCouponDiscount(coupon, cartTotal)
    const finalTotal = Number((Number(cartTotal) - discount).toFixed(2))

    return {
        coupon,
        userCoupon,
        discount,
        finalTotal,
        normalizedCode
    }
}

module.exports = {
    createHttpError,
    normalizeCouponCode,
    calculateCouponDiscount,
    assertCouponIsValidForCart,
    getCouponUsageForUser
}
