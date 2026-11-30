const router = require('express').Router();
const pengurus = require('../controllers/pengurus.controller');
const { uploadTo } = require('../config/multer');
const { verifyToken, authorize } = require('../middleware/auth');

const uploadPengurus = uploadTo('pengurus');
const uploadFields = uploadPengurus.fields([
  { name: 'foto', maxCount: 1 },
  { name: 'foto_belakang', maxCount: 1 },
]);

router.get('/', pengurus.getAll);
router.get('/:id', pengurus.getById);
router.post('/', verifyToken, authorize('admin'), uploadFields, pengurus.create);
router.post('/:id', verifyToken, authorize('admin'), uploadFields, pengurus.update);
router.delete('/:id', verifyToken, authorize('admin'), pengurus.delete);

module.exports = router;
