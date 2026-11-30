const router = require('express').Router();
const divisi = require('../controllers/divisi.controller');
const { verifyToken, authorize } = require('../middleware/auth');

router.get('/', divisi.getAll);
router.get('/:id', divisi.getById);
router.post('/', verifyToken, authorize('super_admin', 'admin'), divisi.create);
router.put('/:id', verifyToken, authorize('super_admin', 'admin'), divisi.update);
router.delete('/:id', verifyToken, authorize('super_admin', 'admin'), divisi.delete);

module.exports = router;
