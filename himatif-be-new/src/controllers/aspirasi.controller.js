const Aspirasi = require('../models/aspirasi.model');

const { KATEGORI, STATUS } = Aspirasi;

const toPublic = (row) => ({
  id: row.id,
  nama: row.is_anonymous ? 'Anonim' : row.nama,
  kategori: row.kategori,
  pesan: row.pesan,
  is_anonymous: row.is_anonymous,
  tanggapan: row.tanggapan || null,
  tanggapan_at: row.tanggapan_at || null,
  created_at: row.created_at,
});

const parseFlag = (value) => value === true || value === 'true' || value === '1' || value === 1;

const aspirasi = {
  async getPublished(req, res, next) {
    try {
      const kategori = KATEGORI.includes(req.query.kategori) ? req.query.kategori : undefined;
      const data = await Aspirasi.getPublished({ kategori });
      return res.status(200).json({
        statusCode: 200,
        message: 'Aspirasi retrieved successfully.',
        data: data.map(toPublic),
      });
    } catch (error) {
      next(error);
    }
  },

  async getAll(req, res, next) {
    try {
      const status = STATUS.includes(req.query.status) ? req.query.status : undefined;
      const kategori = KATEGORI.includes(req.query.kategori) ? req.query.kategori : undefined;
      const data = await Aspirasi.getAll({ status, kategori });
      return res.status(200).json({
        statusCode: 200,
        message: 'Aspirasi retrieved successfully.',
        data,
      });
    } catch (error) {
      next(error);
    }
  },

  async create(req, res, next) {
    try {
      const body = req.body || {};

      // Honeypot: field tersembunyi yang hanya diisi bot.
      if (body.website && String(body.website).trim()) {
        return res.status(201).json({
          statusCode: 201,
          message: 'Aspirasi berhasil dikirim dan langsung ditampilkan.',
        });
      }

      const nama = String(body.nama || '').trim();
      const pesan = String(body.pesan || '').trim();
      const kontak = body.kontak ? String(body.kontak).trim() : '';
      const kategori = body.kategori;

      if (nama.length < 2 || nama.length > 60) {
        return res.status(400).json({ statusCode: 400, message: 'Nama harus 2–60 karakter.' });
      }

      if (!KATEGORI.includes(kategori)) {
        return res.status(400).json({ statusCode: 400, message: 'Kategori tidak valid.' });
      }

      if (pesan.length < 20) {
        return res.status(400).json({ statusCode: 400, message: 'Aspirasi minimal 20 karakter.' });
      }

      if (pesan.length > 1000) {
        return res.status(400).json({ statusCode: 400, message: 'Aspirasi maksimal 1000 karakter.' });
      }

      if (kontak.length > 120) {
        return res.status(400).json({ statusCode: 400, message: 'Kontak maksimal 120 karakter.' });
      }

      await Aspirasi.create({
        nama,
        kategori,
        pesan,
        kontak,
        is_anonymous: parseFlag(body.is_anonymous),
      });

      return res.status(201).json({
        statusCode: 201,
        message: 'Aspirasi berhasil dikirim dan langsung ditampilkan.',
      });
    } catch (error) {
      next(error);
    }
  },

  async setStatus(req, res, next) {
    try {
      const { id } = req.params;
      const existing = await Aspirasi.getById(id);

      if (!existing) {
        return res.status(404).json({ statusCode: 404, message: 'Aspirasi not found.' });
      }

      const status = req.body.status;
      if (!STATUS.includes(status)) {
        return res.status(400).json({ statusCode: 400, message: 'Status tidak valid.' });
      }

      await Aspirasi.updateStatus(id, status);
      const data = await Aspirasi.getById(id);

      return res.status(200).json({ statusCode: 200, message: 'Status aspirasi diperbarui.', data });
    } catch (error) {
      next(error);
    }
  },

  async setReply(req, res, next) {
    try {
      const { id } = req.params;
      const existing = await Aspirasi.getById(id);

      if (!existing) {
        return res.status(404).json({ statusCode: 404, message: 'Aspirasi not found.' });
      }

      const tanggapan = String(req.body.tanggapan || '').trim();

      if (tanggapan.length > 1000) {
        return res.status(400).json({ statusCode: 400, message: 'Tanggapan maksimal 1000 karakter.' });
      }

      await Aspirasi.setReply(id, tanggapan || null);

      if (tanggapan && existing.status !== 'published') {
        await Aspirasi.updateStatus(id, 'published');
      }

      const data = await Aspirasi.getById(id);
      return res.status(200).json({
        statusCode: 200,
        message: tanggapan ? 'Tanggapan disimpan.' : 'Tanggapan dihapus.',
        data,
      });
    } catch (error) {
      next(error);
    }
  },

  async delete(req, res, next) {
    try {
      const { id } = req.params;
      const existing = await Aspirasi.getById(id);

      if (!existing) {
        return res.status(404).json({ statusCode: 404, message: 'Aspirasi not found.' });
      }

      await Aspirasi.delete(id);
      return res.status(200).json({ statusCode: 200, message: 'Aspirasi dihapus.' });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = aspirasi;
