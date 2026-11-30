const router = require('express').Router();
const users = require('../controllers/users.controller');
const { authorize } = require('../middleware/auth');

router.get('/', users.getAll);
router.get('/:id', users.getById);
router.post('/', authorize('super_admin', 'admin'), users.create);
router.put('/:id', users.update);
router.delete('/:id', authorize('super_admin', 'admin'), users.delete);

module.exports = router;
