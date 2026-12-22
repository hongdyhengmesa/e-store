const express = require('express')
const router = express.Router()

const userController = require('../controllers/userController')
const verifyJwt = require('../middleware/authJwt')
const verifyPermission = require('../middleware/verifyPermission')
const { PERMISSIONS } = require('../constants/access')

// Only admins can change accounts. Managers may view the list for reporting.
router.get('/', verifyJwt, verifyPermission(PERMISSIONS.USERS_VIEW), userController.getUsers)
router.post('/', verifyJwt, verifyPermission(PERMISSIONS.USERS_MANAGE), userController.createUser)
router.put('/:id', verifyJwt, verifyPermission(PERMISSIONS.USERS_MANAGE), userController.updateUser)
router.delete('/:id', verifyJwt, verifyPermission(PERMISSIONS.USERS_MANAGE), userController.deleteUser)

module.exports = router
