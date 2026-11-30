const router = require('express').Router();
const { verifyToken } = require('../middleware/auth');

const authRoutes = require('./auth.routes');
const usersRoutes = require('./users.routes');
const beritaRoutes = require('./berita.routes');
const pengurusRoutes = require('./pengurus.routes');
const divisiRoutes = require('./divisi.routes');
const registrasiRoutes = require('./registrasi.routes');
const settingsRoutes = require('./settings.routes');
const produkHukumRoutes = require('./produkHukum.routes');
const aspirasiRoutes = require('./aspirasi.routes');

router.use('/auth', authRoutes);
router.use('/users', verifyToken, usersRoutes);
router.use('/berita', beritaRoutes);
router.use('/pengurus', pengurusRoutes);
router.use('/divisi', divisiRoutes);
router.use('/registrasi', registrasiRoutes);
router.use('/registration-settings', settingsRoutes);
router.use('/produk-hukum', produkHukumRoutes);
router.use('/aspirasi', aspirasiRoutes);

module.exports = router;
