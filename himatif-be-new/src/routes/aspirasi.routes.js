const router = require('express').Router();
const aspirasi = require('../controllers/aspirasi.controller');
const { rateLimit } = require('../middleware/rateLimit');
const { verifyToken, authorize } = require('../middleware/auth');

const ALLOWED = authorize('super_admin', 'admin', 'informasi');
const submitLimiter = rateLimit({ windowMs: 10 * 60 * 1000, max: 5, name: 'aspirasi' });

router.get('/', aspirasi.getPublished);
router.get('/admin', verifyToken, aspirasi.getAll);
router.post('/', submitLimiter, aspirasi.create);
router.patch('/:id/status', verifyToken, ALLOWED, aspirasi.setStatus);
router.patch('/:id/reply', verifyToken, ALLOWED, aspirasi.setReply);
router.delete('/:id', verifyToken, ALLOWED, aspirasi.delete);

module.exports = router;
