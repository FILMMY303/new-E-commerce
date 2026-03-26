const express = require('express')
const router = express.Router()
// Controllers
const { create,
    list,
    read,
    update,
    remove,
    listby,
    searchFilters,
    createImages,
    removeImage
} = require('../controllers/product')
const { authCheck, staffCheck } = require('../middlewares/authCheck')
// @ENDPOINT http://localhost:5001/api/product
router.post('/product', authCheck, staffCheck, create)
router.get('/products/:count', list)
router.get('/product/:id', read)
router.put('/product/:id', authCheck, staffCheck, update)
router.delete('/product/:id', authCheck, staffCheck, remove)
router.post('/productby', listby)
router.post('/search/filters', searchFilters)

router.post('/images', authCheck, staffCheck, createImages)
router.post('/removeimages', authCheck, staffCheck, removeImage)




module.exports = router