const multer = require('multer');
const path = require('path');
const fs = require('fs');

function uploadTo(folderName) {
  const uploadPath = path.join(__dirname, '../../public/image', folderName);

  if (!fs.existsSync(uploadPath)) {
    fs.mkdirSync(uploadPath, { recursive: true });
  }

  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
      const safeName = file.originalname
        .replace(/[^a-zA-Z0-9._-]/g, '_')
        .replace(/\.{2,}/g, '.');

      cb(null, `${Date.now()}-${safeName}`);
    }
  });

  return multer({ storage });
}

module.exports = { uploadTo };
