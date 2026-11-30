const fs = require('fs');
const path = require('path');
const ProdukHukum = require('../models/produkHukum.model');

const removeFile = (relativePath) => {
  if (!relativePath) return;
  const filePath = path.join(__dirname, '../../public', relativePath);
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
};

const parseFlag = (value) => value === true || value === 'true' || value === '1' || value === 1;

const produkHukum = {
  async getPublished(req, res, next) {
    try {
      const data = await ProdukHukum.getAll({ publishedOnly: true });
      return res.status(200).json({ statusCode: 200, message: 'Produk hukum retrieved successfully.', data });
    } catch (error) {
      next(error);
    }
  },

  async getAll(req, res, next) {
    try {
      const data = await ProdukHukum.getAll();
      return res.status(200).json({ statusCode: 200, message: 'Produk hukum retrieved successfully.', data });
    } catch (error) {
      next(error);
    }
  },

  async getById(req, res, next) {
    try {
      const data = await ProdukHukum.getById(req.params.id);

      if (!data) {
        return res.status(404).json({ statusCode: 404, message: 'Produk hukum not found.' });
      }

      return res.status(200).json({ statusCode: 200, message: 'Produk hukum retrieved successfully.', data });
    } catch (error) {
      next(error);
    }
  },

  async create(req, res, next) {
    try {
      const { judul, deskripsi, is_published } = req.body;

      if (!judul || !judul.trim()) {
        removeFile(req.file ? `dokumen/produk-hukum/${req.file.filename}` : null);
        return res.status(400).json({ statusCode: 400, message: 'Judul is required.' });
      }

      if (!req.file) {
        return res.status(400).json({ statusCode: 400, message: 'File PDF is required.' });
      }

      const file = `dokumen/produk-hukum/${req.file.filename}`;
      const id = await ProdukHukum.create({
        judul: judul.trim(),
        deskripsi,
        file,
        is_published: parseFlag(is_published),
      });

      const data = await ProdukHukum.getById(id);
      return res.status(201).json({ statusCode: 201, message: 'Produk hukum created successfully.', data });
    } catch (error) {
      next(error);
    }
  },

  async update(req, res, next) {
    try {
      const { id } = req.params;
      const existing = await ProdukHukum.getById(id);

      if (!existing) {
        removeFile(req.file ? `dokumen/produk-hukum/${req.file.filename}` : null);
        return res.status(404).json({ statusCode: 404, message: 'Produk hukum not found.' });
      }

      const updates = {};
      const { judul, deskripsi, is_published } = req.body;

      if (judul !== undefined) updates.judul = judul.trim();
      if (deskripsi !== undefined) updates.deskripsi = deskripsi;
      if (is_published !== undefined) updates.is_published = parseFlag(is_published);

      if (req.file) {
        removeFile(existing.file);
        updates.file = `dokumen/produk-hukum/${req.file.filename}`;
      }

      const updated = await ProdukHukum.update(id, updates);
      if (!updated) {
        return res.status(400).json({ statusCode: 400, message: 'No changes made.' });
      }

      const data = await ProdukHukum.getById(id);
      return res.status(200).json({ statusCode: 200, message: 'Produk hukum updated successfully.', data });
    } catch (error) {
      next(error);
    }
  },

  async setPublished(req, res, next) {
    try {
      const { id } = req.params;
      const existing = await ProdukHukum.getById(id);

      if (!existing) {
        return res.status(404).json({ statusCode: 404, message: 'Produk hukum not found.' });
      }

      const published = req.body.is_published !== undefined
        ? parseFlag(req.body.is_published)
        : !existing.is_published;

      await ProdukHukum.update(id, { is_published: published });

      const data = await ProdukHukum.getById(id);
      return res.status(200).json({
        statusCode: 200,
        message: published ? 'Produk hukum published.' : 'Produk hukum kept as draft.',
        data,
      });
    } catch (error) {
      next(error);
    }
  },

  async delete(req, res, next) {
    try {
      const { id } = req.params;
      const existing = await ProdukHukum.getById(id);

      if (!existing) {
        return res.status(404).json({ statusCode: 404, message: 'Produk hukum not found.' });
      }

      removeFile(existing.file);
      await ProdukHukum.delete(id);
      return res.status(200).json({ statusCode: 200, message: 'Produk hukum deleted successfully.' });
    } catch (error) {
      next(error);
    }
  }
};

module.exports = produkHukum;
