const express = require('express')
const router = express.Router()

const { authCheck, staffCheck } = require('../middlewares/authCheck')
const {
    createCoupon,
    listCouponsForStaff,
    updateCoupon
} = require('../controllers/coupon')

router.post('/coupon', authCheck, staffCheck, createCoupon)
router.get('/coupon', authCheck, staffCheck, listCouponsForStaff)
router.put('/coupon/:id', authCheck, staffCheck, updateCoupon)

module.exports = router
