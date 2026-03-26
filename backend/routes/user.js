const express = require('express')
const router = express.Router()
const { authCheck, adminCheck } = require('../middlewares/authCheck')
const {
    listUsers,
    changeStatus,
    changeRole,
    userCart,
    getUserCart,
    emptyCart,
    saveAddress,
    saveOrder,
    getOrder
} = require('../controllers/user')
const {
    createImages,
    removeImage,
    createByUser,
    listOwnProducts,
    updateOwnProduct,
    removeOwnProduct
} = require('../controllers/product')
const {
    listAvailableCoupons,
    listMyCoupons,
    claimCoupon,
    applyCouponToCart
} = require('../controllers/coupon')

router.get('/users', authCheck, adminCheck, listUsers)
router.post('/change-status', authCheck, adminCheck, changeStatus)
router.post('/change-role', authCheck, adminCheck, changeRole)

router.post('/user/cart', authCheck, userCart)
router.get('/user/cart', authCheck, getUserCart)
router.delete('/user/cart', authCheck, emptyCart)

router.post('/user/address', authCheck, saveAddress)

router.post('/user/order', authCheck, saveOrder)
router.get('/user/order', authCheck, getOrder)

router.post('/user/product', authCheck, createByUser)
router.get('/user/products', authCheck, listOwnProducts)
router.put('/user/product/:id', authCheck, updateOwnProduct)
router.delete('/user/product/:id', authCheck, removeOwnProduct)

router.post('/user/images', authCheck, createImages)
router.post('/user/removeimages', authCheck, removeImage)

router.get('/user/coupons', authCheck, listAvailableCoupons)
router.get('/user/coupons/my', authCheck, listMyCoupons)
router.post('/user/coupons/claim', authCheck, claimCoupon)
router.post('/user/coupons/apply', authCheck, applyCouponToCart)




module.exports = router