const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/auth');
const requireRole = require('../middleware/roles');
const userCtrl = require('../controllers/userController');

router.use(authenticate);

// allow managers and admins to list users (so they can assign developers)
router.get('/', requireRole(['admin','manager']), userCtrl.list);

module.exports = router;
