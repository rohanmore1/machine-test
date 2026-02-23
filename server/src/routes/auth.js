const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const authCtrl = require('../controllers/authController');
const authenticate = require('../middleware/auth');
const requireRole = require('../middleware/roles');

router.post('/register', [ body('name').notEmpty(), body('email').isEmail(), body('password').isLength({ min:6 }) ], authCtrl.register);
router.post('/login', authCtrl.login);


router.post('/create-user', authenticate, requireRole(['admin']), [ body('name').notEmpty(), body('email').isEmail(), body('password').isLength({ min:6 }), body('role').isIn(['admin','manager','developer']) ], authCtrl.createUserByAdmin);

module.exports = router;
