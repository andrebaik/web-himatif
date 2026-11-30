const pool = require('../config/database');

const KATEGORI = ['Aspirasi', 'Saran', 'Kritik', 'Pertanyaan', 'Lainnya'];
const STATUS = ['pending', 'published', 'hidden'];

const mapRow = (row) =>
  row ? { ...row, is_anonymous: Boolean(row.is_anonymous) } : null;

const Aspirasi = {
  async getAll({ status, kategori, limit = 200 } = {}) {
    const where = [];
    const values = [];

    if (status) {
      where.push('status = ?');
      values.push(status);
    }
    if (kategori) {
      where.push('kategori = ?');
      values.push(kategori);
    }

    const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const [rows] = await pool.query(
      `SELECT * FROM aspirasi ${clause} ORDER BY created_at DESC LIMIT ?`,
      [...values, limit]
    );
    return rows.map(mapRow);
  },

  async getPublished({ kategori, limit = 50 } = {}) {
    const where = ["status = 'published'"];
    const values = [];

    if (kategori) {
      where.push('kategori = ?');
      values.push(kategori);
    }

    const [rows] = await pool.query(
      `SELECT * FROM aspirasi WHERE ${where.join(' AND ')} ORDER BY created_at DESC LIMIT ?`,
      [...values, limit]
    );
    return rows.map(mapRow);
  },

  async getById(id) {
    const [rows] = await pool.query('SELECT * FROM aspirasi WHERE id = ?', [id]);
    return mapRow(rows[0]);
  },

  async create(data) {
    const { nama, kategori, pesan, kontak, is_anonymous } = data;
    const [result] = await pool.query(
      'INSERT INTO aspirasi (nama, kategori, pesan, kontak, is_anonymous, status) VALUES (?, ?, ?, ?, ?, ?)',
      [nama, kategori, pesan, kontak || null, is_anonymous ? 1 : 0, 'published']
    );
    return result.insertId;
  },

  async updateStatus(id, status) {
    const [result] = await pool.query('UPDATE aspirasi SET status = ? WHERE id = ?', [status, id]);
    return result.affectedRows > 0;
  },

  async setReply(id, tanggapan) {
    const [result] = await pool.query(
      'UPDATE aspirasi SET tanggapan = ?, tanggapan_at = ? WHERE id = ?',
      [tanggapan, tanggapan ? new Date() : null, id]
    );
    return result.affectedRows > 0;
  },

  async delete(id) {
    const [result] = await pool.query('DELETE FROM aspirasi WHERE id = ?', [id]);
    return result.affectedRows > 0;
  },
};

module.exports = Aspirasi;
module.exports.KATEGORI = KATEGORI;
module.exports.STATUS = STATUS;
