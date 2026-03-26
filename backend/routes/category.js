const express = require('express')
const router = express.Router()
const { create, list, remove } = require('../controllers/category')
const { authCheck, staffCheck } = require('../middlewares/authCheck')

// @ENDPOINT http://localhost:5001/api/category
router.post('/category', authCheck, staffCheck, create)
router.get('/category', list)
router.delete('/category/:id', authCheck, staffCheck, remove)






module.exports = router