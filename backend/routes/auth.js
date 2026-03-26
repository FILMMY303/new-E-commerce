// import ....
const express = require('express')
const router = express.Router()
// import controller
const {
	register,
	login,
	currentUser,
	forgotPassword,
	resetPassword,
	getProfile,
	updateProfile
} = require('../controllers/auth')
// import Middleware
const { authCheck, staffCheck } = require('../middlewares/authCheck')

router.post('/register', register)
router.post('/login', login)
router.post('/forgot-password', forgotPassword)
router.post('/reset-password', resetPassword)
router.post('/current-user', authCheck, currentUser)
router.post('/current-admin', authCheck, staffCheck, currentUser)

router.get('/profile', authCheck, getProfile)
router.put('/profile', authCheck, updateProfile)

module.exports = router