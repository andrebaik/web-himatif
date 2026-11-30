const router = require('express').Router();
const settings = require('../controllers/settings.controller');
const { verifyToken, authorize } = require('../middleware/auth');

router.get('/', settings.getSettings);
router.put('/', verifyToken, authorize('super_admin', 'admin'), settings.updateSettings);
router.get('/status', settings.checkStatus);

module.exports = router;
