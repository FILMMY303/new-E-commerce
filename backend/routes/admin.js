// import ....
const express = require('express')
const { authCheck, staffCheck } = require('../middlewares/authCheck')
const router = express.Router()
// import controller
const { getOrderAdmin, changeOrderStatus, changePaymentStatus } = require('../controllers/admin')


router.put('/admin/order-status', authCheck, staffCheck, changeOrderStatus)
router.put('/admin/payment-status', authCheck, staffCheck, changePaymentStatus)
router.get('/admin/orders', authCheck, staffCheck, getOrderAdmin)


module.exports = router