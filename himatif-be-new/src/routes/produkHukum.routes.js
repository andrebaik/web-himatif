const router = require('express').Router();
const produkHukum = require('../controllers/produkHukum.controller');
const { uploadPdfTo } = require('../config/multer');
const { verifyToken, authorize } = require('../middleware/auth');

const ALLOWED = authorize('super_admin', 'admin', 'informasi');
const uploadPdf = uploadPdfTo('produk-hukum').single('file');

router.get('/', produkHukum.getPublished);
router.get('/admin', verifyToken, produkHukum.getAll);
router.get('/:id', produkHukum.getById);
router.post('/', verifyToken, ALLOWED, uploadPdf, produkHukum.create);
router.post('/:id', verifyToken, ALLOWED, uploadPdf, produkHukum.update);
router.patch('/:id/publish', verifyToken, ALLOWED, produkHukum.setPublished);
router.delete('/:id', verifyToken, ALLOWED, produkHukum.delete);

module.exports = router;
