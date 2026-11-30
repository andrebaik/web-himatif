const router = require('express').Router();
const registrasi = require('../controllers/registrasi.controller');
const { verifyToken, authorize } = require('../middleware/auth');

router.get('/', verifyToken, authorize('super_admin', 'admin'), registrasi.getAll);
router.get('/:id', verifyToken, authorize('super_admin', 'admin'), registrasi.getById);
router.post('/', registrasi.create);
router.put('/:id', verifyToken, authorize('super_admin', 'admin'), registrasi.update);
router.delete('/:id', verifyToken, authorize('super_admin', 'admin'), registrasi.delete);

module.exports = router;
