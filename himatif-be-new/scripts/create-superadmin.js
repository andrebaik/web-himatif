#!/usr/bin/env node
/**
 * Membuat akun super_admin pertama pada database yang masih kosong.
 *
 * Pemakaian:
 *   npm run create-superadmin -- --email admin@himatif.itg.ac.id --name "Super Admin" --password "Rahasia123"
 *
 * Opsi:
 *   --email     (wajib) alamat email login
 *   --name      nama lengkap yang tampil di panel
 *   --password  (wajib) minimal 8 karakter
 *   --role      super_admin (default) | admin | teknologi | informasi
 *   --force     timpa password bila email sudah terdaftar
 *
 * Nilai juga bisa dikirim lewat env: ADMIN_EMAIL, ADMIN_NAME, ADMIN_PASSWORD, ADMIN_ROLE.
 */
const bcrypt = require('bcrypt');
const pool = require('../src/config/database');

const ROLES = new Set(['super_admin', 'admin', 'teknologi', 'informasi']);

const parseArgs = (argv) => {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (!token.startsWith('--')) continue;
    const key = token.slice(2);
    const next = argv[i + 1];

    if (!next || next.startsWith('--')) {
      args[key] = true;
    } else {
      args[key] = next;
      i += 1;
    }
  }
  return args;
};

const args = parseArgs(process.argv.slice(2));
const email = String(args.email || process.env.ADMIN_EMAIL || '').trim().toLowerCase();
const name = String(args.name || process.env.ADMIN_NAME || 'Super Admin').trim();
const password = String(args.password || process.env.ADMIN_PASSWORD || '');
const role = String(args.role || process.env.ADMIN_ROLE || 'super_admin').trim();
const force = Boolean(args.force);

const fail = async (message) => {
  console.error(`✖ ${message}`);
  await pool.end();
  process.exit(1);
};

const run = async () => {
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return fail('Email tidak valid. Contoh: --email admin@himatif.itg.ac.id');
  }
  if (password.length < 8) {
    return fail('Password minimal 8 karakter. Contoh: --password "Rahasia123"');
  }
  if (!ROLES.has(role)) {
    return fail(`Role harus salah satu dari: ${[...ROLES].join(', ')}`);
  }

  const [existing] = await pool.query(
    'SELECT user_id FROM users WHERE email = ? LIMIT 1',
    [email]
  );

  const hash = await bcrypt.hash(password, 10);

  if (existing.length > 0) {
    if (!force) {
      return fail(
        `Email ${email} sudah terdaftar (user_id ${existing[0].user_id}). ` +
          'Gunakan --force untuk mengganti password-nya.'
      );
    }

    await pool.query(
      'UPDATE users SET password = ?, full_name = ?, role = ?, is_active = 1 WHERE email = ?',
      [hash, name, role, email]
    );
    console.log(`✔ Akun ${email} diperbarui (role ${role}, password baru diset).`);
  } else {
    const [result] = await pool.query(
      'INSERT INTO users (email, password, full_name, role, is_active) VALUES (?, ?, ?, ?, 1)',
      [email, hash, name, role]
    );
    console.log(`✔ Akun ${role} dibuat: ${email} (user_id ${result.insertId}).`);
  }

  console.log('  Login di /login, lalu buat akun pengurus lain lewat /admin/users.');
  await pool.end();
};

run().catch(async (error) => {
  console.error(`✖ Gagal: ${error.message}`);
  await pool.end().catch(() => {});
  process.exit(1);
});
