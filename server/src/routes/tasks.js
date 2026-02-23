const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const taskCtrl = require('../controllers/taskController');
const authenticate = require('../middleware/auth');
const requireRole = require('../middleware/roles');

router.use(authenticate);

// Manager can create tasks inside a project
// projectId is optional when creating a task
router.post('/', requireRole(['manager','admin']), [ body('title').notEmpty(), body('projectId').optional().isInt(), body('status').optional().isIn(['todo','in_progress','done']) ], taskCtrl.create);

// Manager or Admin can update general fields
router.put('/:id', requireRole(['manager','admin']), taskCtrl.update);

// Manager or Admin can delete a task
router.delete('/:id', requireRole(['manager','admin']), taskCtrl.remove);

// Developer can change status
router.patch('/:id/status', requireRole(['developer']), [ body('status').isIn(['todo','in_progress','done']) ], taskCtrl.changeStatus);

// List and filter
router.get('/', taskCtrl.list);

module.exports = router;
