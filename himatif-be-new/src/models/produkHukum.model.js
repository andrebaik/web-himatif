const pool = require('../config/database');

const ALLOWED_FIELDS = new Set(['judul', 'deskripsi', 'file', 'is_published']);

const mapRow = (row) => (row ? { ...row, is_published: Boolean(row.is_published) } : null);

const ProdukHukum = {
  async getAll({ publishedOnly = false } = {}) {
    const where = publishedOnly ? 'WHERE is_published = 1' : '';
    const [rows] = await pool.query(
      `SELECT * FROM produk_hukum ${where} ORDER BY created_at DESC`
    );
    return rows.map(mapRow);
  },

  async getById(id) {
    const [rows] = await pool.query('SELECT * FROM produk_hukum WHERE id = ?', [id]);
    return mapRow(rows[0]);
  },

  async create(data) {
    const { judul, deskripsi, file, is_published } = data;
    const [result] = await pool.query(
      'INSERT INTO produk_hukum (judul, deskripsi, file, is_published) VALUES (?, ?, ?, ?)',
      [judul, deskripsi || null, file, is_published ? 1 : 0]
    );
    return result.insertId;
  },

  async update(id, data) {
    const fields = [];
    const values = [];

    for (const [key, value] of Object.entries(data)) {
      if (value !== undefined && ALLOWED_FIELDS.has(key)) {
        fields.push(`${key} = ?`);
        values.push(key === 'is_published' ? (value ? 1 : 0) : value);
      }
    }

    if (fields.length === 0) return false;

    values.push(id);
    const [result] = await pool.query(
      `UPDATE produk_hukum SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
    return result.affectedRows > 0;
  },

  async delete(id) {
    const [result] = await pool.query('DELETE FROM produk_hukum WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }
};

module.exports = ProdukHukum;
