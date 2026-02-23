const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const projCtrl = require('../controllers/projectController');
const authenticate = require('../middleware/auth');
const requireRole = require('../middleware/roles');

router.use(authenticate);

// Admin can create projects
router.post('/', requireRole(['admin']), [ body('name').notEmpty() ], projCtrl.create);
router.put('/:id', requireRole(['admin']), projCtrl.update);
router.delete('/:id', requireRole(['admin']), projCtrl.remove);
router.get('/', projCtrl.list);
router.post('/:id/assign', requireRole(['admin']), projCtrl.assignUsers);

module.exports = router;
