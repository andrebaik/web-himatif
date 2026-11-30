const multer = require('multer');
const path = require('path');
const fs = require('fs');

function safeName(originalname) {
  return originalname
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/\.{2,}/g, '.');
}

function storageFor(base, folderName) {
  const uploadPath = path.join(__dirname, '../../public', base, folderName);

  if (!fs.existsSync(uploadPath)) {
    fs.mkdirSync(uploadPath, { recursive: true });
  }

  return multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
      cb(null, `${Date.now()}-${safeName(file.originalname)}`);
    }
  });
}

function uploadTo(folderName, base = 'image') {
  return multer({ storage: storageFor(base, folderName) });
}

function uploadPdfTo(folderName, base = 'dokumen') {
  return multer({
    storage: storageFor(base, folderName),
    limits: { fileSize: 25 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
      const isPdf =
        file.mimetype === 'application/pdf' || /\.pdf$/i.test(file.originalname);

      if (!isPdf) {
        const err = new Error('Hanya file PDF yang diperbolehkan.');
        err.statusCode = 400;
        return cb(err);
      }

      cb(null, true);
    }
  });
}

module.exports = { uploadTo, uploadPdfTo };
