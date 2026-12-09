'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');
const GalleryRepository = require('./server/gallery-repository');
const {
  normalizeFields,
  storeImage: saveUploadedImage,
  removeImage,
  toPublicDto: toPublicImage,
  toAdminDto: toAdminImage,
  httpError
} = require('./server/gallery-service');

const ROOT = __dirname;
const PORT = Number(process.env.PORT) || 3000;
const ADMIN_USERNAME = String(process.env.ADMIN_USERNAME || '').trim();
const ADMIN_PASSWORD = String(process.env.ADMIN_PASSWORD || '');
const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const SESSION_COOKIE = 'lynhan_admin_session';
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_ATTEMPTS = 5;
const MAX_JSON_BYTES = 14 * 1024 * 1024;
const STORAGE_DIR = path.resolve(process.env.GALLERY_STORAGE_DIR || path.join(ROOT, 'storage'));
const IMAGE_DIR = path.join(STORAGE_DIR, 'gallery-images');
const DB_FILE = path.join(STORAGE_DIR, 'gallery.sqlite');

if (!ADMIN_USERNAME || ADMIN_PASSWORD.length < 12 || ADMIN_PASSWORD === 'change-this-to-a-long-random-password') {
  process.stderr.write('Configure ADMIN_USERNAME and a unique ADMIN_PASSWORD (at least 12 characters) before starting the server.\n');
  process.exit(1);
}

fs.mkdirSync(IMAGE_DIR, { recursive: true });

const db = new DatabaseSync(DB_FILE);
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;
  CREATE TABLE IF NOT EXISTS gallery_images (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL CHECK (length(name) BETWEEN 1 AND 120),
    description TEXT NOT NULL DEFAULT '' CHECK (length(description) <= 2000),
    image_file TEXT NOT NULL UNIQUE,
    is_visible INTEGER NOT NULL DEFAULT 1 CHECK (is_visible IN (0, 1)),
    kind TEXT NOT NULL DEFAULT 'gallery' CHECK (kind IN ('gallery', 'panorama')),
    initial_view TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  ) STRICT;
  CREATE INDEX IF NOT EXISTS gallery_images_visible_created
    ON gallery_images(is_visible, created_at DESC);
  CREATE TABLE IF NOT EXISTS app_meta (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  ) STRICT;
`);

// Existing local databases gain the new fields in place; all prior rows remain 2D gallery images.
const galleryColumns = new Set(db.prepare('PRAGMA table_info(gallery_images)').all().map((column) => column.name));
if (!galleryColumns.has('kind')) {
  db.exec("ALTER TABLE gallery_images ADD COLUMN kind TEXT NOT NULL DEFAULT 'gallery' CHECK (kind IN ('gallery', 'panorama'))");
}
if (!galleryColumns.has('initial_view')) {
  db.exec('ALTER TABLE gallery_images ADD COLUMN initial_view TEXT');
}

const expectedPasswordSalt = crypto.randomBytes(16);
const expectedPasswordHash = crypto.scryptSync(ADMIN_PASSWORD, expectedPasswordSalt, 64);
const sessions = new Map();
const loginAttempts = new Map();

const galleryRepository = new GalleryRepository(db);

function seedInitialGallery() {
  if (galleryRepository.isSeeded()) return;

  const seeds = [
    { file: 'toan-canh.jpg', name: 'Toàn cảnh khu di tích', description: 'Toàn cảnh không gian di tích nhìn từ trên cao.' },
    { file: 'cong-vao.jpg', name: 'Cổng vào', description: 'Lối vào và mái cổng của khu di tích.' },
    { file: 'khong-gian-san.jpg', name: 'Không gian sân', description: 'Khoảng sân và cảnh quan trong khuôn viên.' },
    { file: 'net-kien-truc.jpg', name: 'Nét kiến trúc', description: 'Chi tiết cổng và kiến trúc truyền thống.' },
    { file: 'khong-gian-ben-trong.jpg', name: 'Không gian bên trong', description: 'Không gian bên trong công trình di tích.' },
    { file: 'goc-nhin-san.jpg', name: 'Góc nhìn sân di tích', description: 'Một góc nhìn từ sân di tích.' }
  ];
  const copied = [];
  db.exec('BEGIN IMMEDIATE');
  try {
    for (const item of seeds) {
      const source = path.join(ROOT, 'gallery', item.file);
      if (!fs.existsSync(source)) continue;
      const targetName = `${crypto.randomUUID()}.jpg`;
      const target = path.join(IMAGE_DIR, targetName);
      fs.copyFileSync(source, target, fs.constants.COPYFILE_EXCL);
      copied.push(target);
      const now = new Date().toISOString();
      galleryRepository.create({
        name: item.name,
        description: item.description,
        filename: targetName,
        isVisible: true,
        createdAt: now,
        updatedAt: now
      });
    }
    galleryRepository.markSeeded();
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    for (const file of copied) {
      try { fs.unlinkSync(file); } catch (cleanupError) { /* keep the original startup error */ }
    }
    throw error;
  }
}

seedInitialGallery();

function setSecurityHeaders(response) {
  response.setHeader('X-Content-Type-Options', 'nosniff');
  response.setHeader('X-Frame-Options', 'DENY');
  response.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
  response.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; font-src 'self' data:; object-src 'none'; base-uri 'self'; frame-ancestors 'none'");
}

function sendJson(response, status, body, extraHeaders = {}) {
  setSecurityHeaders(response);
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...extraHeaders
  });
  response.end(JSON.stringify(body));
}

async function readJson(request, maxBytes = MAX_JSON_BYTES) {
  let size = 0;
  let tooLarge = false;
  const chunks = [];
  for await (const chunk of request) {
    size += chunk.length;
    if (size > maxBytes) tooLarge = true;
    else chunks.push(chunk);
  }
  if (tooLarge) throw httpError(413, 'Dữ liệu gửi lên vượt quá giới hạn.');
  if (size === 0) return {};
  try {
    const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      throw httpError(400, 'Dữ liệu JSON phải là một đối tượng.');
    }
    return body;
  } catch (error) {
    if (Number.isInteger(error.status)) throw error;
    throw httpError(400, 'Dữ liệu JSON không hợp lệ.');
  }
}

function parseCookies(header = '') {
  const cookies = new Map();
  for (const piece of header.split(';')) {
    const separator = piece.indexOf('=');
    if (separator < 0) continue;
    const key = piece.slice(0, separator).trim();
    const value = piece.slice(separator + 1).trim();
    if (key) cookies.set(key, value);
  }
  return cookies;
}

function getSession(request) {
  const token = parseCookies(request.headers.cookie).get(SESSION_COOKIE);
  if (!token) return null;
  const session = sessions.get(token);
  if (!session) return null;
  if (session.expiresAt <= Date.now()) {
    sessions.delete(token);
    return null;
  }
  session.expiresAt = Date.now() + SESSION_TTL_MS;
  return { token, session };
}

function requireAdmin(request) {
  const current = getSession(request);
  if (!current) throw httpError(401, 'Vui lòng đăng nhập Admin.');
  return current;
}

function requireSameOrigin(request) {
  const origin = request.headers.origin;
  const host = request.headers.host;
  const fetchSite = request.headers['sec-fetch-site'];
  if (!origin || !host || fetchSite === 'cross-site') throw httpError(403, 'Yêu cầu không hợp lệ.');
  let parsed;
  try { parsed = new URL(origin); } catch (error) { throw httpError(403, 'Nguồn yêu cầu không hợp lệ.'); }
  if (!['http:', 'https:'].includes(parsed.protocol) || parsed.host.toLowerCase() !== host.toLowerCase()) {
    throw httpError(403, 'Nguồn yêu cầu không hợp lệ.');
  }
}

function isRateLimited(address) {
  const entry = loginAttempts.get(address);
  if (!entry) return false;
  if (entry.blockedUntil && entry.blockedUntil > Date.now()) return true;
  if (entry.startedAt + LOGIN_WINDOW_MS < Date.now()) {
    loginAttempts.delete(address);
    return false;
  }
  return false;
}

function recordLoginFailure(address) {
  const now = Date.now();
  let entry = loginAttempts.get(address);
  if (!entry || entry.startedAt + LOGIN_WINDOW_MS < now) entry = { count: 0, startedAt: now, blockedUntil: 0 };
  entry.count += 1;
  if (entry.count >= LOGIN_MAX_ATTEMPTS) entry.blockedUntil = now + LOGIN_WINDOW_MS;
  loginAttempts.set(address, entry);
}

function safeStringEqual(left, right) {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function setSessionCookie(response, token, maxAgeSeconds) {
  const attributes = [
    `${SESSION_COOKIE}=${token}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Strict',
    `Max-Age=${maxAgeSeconds}`
  ];
  if (IS_PRODUCTION) attributes.push('Secure');
  response.setHeader('Set-Cookie', attributes.join('; '));
}

async function serveImage(response, row) {
  const absolutePath = path.join(IMAGE_DIR, row.image_file);
  try {
    await fs.promises.access(absolutePath, fs.constants.R_OK);
    setSecurityHeaders(response);
    response.writeHead(200, {
      'Content-Type': row.image_file.endsWith('.png') ? 'image/png' : row.image_file.endsWith('.webp') ? 'image/webp' : 'image/jpeg',
      'Content-Length': (await fs.promises.stat(absolutePath)).size,
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff'
    });
    fs.createReadStream(absolutePath).pipe(response);
  } catch (error) {
    sendJson(response, 404, { error: 'Không tìm thấy file ảnh.' });
  }
}

function contentType(filePath) {
  const extension = path.extname(filePath).toLowerCase();
  return ({
    '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
    '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp',
    '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.woff2': 'font/woff2'
  })[extension] || 'application/octet-stream';
}

const staticRootFiles = new Set([
  'index.html', 'data.js', 'index.js', 'style.css', 'admin.css', 'admin.js'
]);
const staticDirectories = new Set(['css', 'js', 'vendor', 'tiles', 'img', 'assets']);
const blockedDirectories = new Set(['.git', '.agents', '.codex', 'node_modules', 'storage', 'server', 'gallery']);

async function serveStatic(request, response, pathname) {
  if (!['GET', 'HEAD'].includes(request.method)) return sendJson(response, 405, { error: 'Phương thức không hỗ trợ.' });
  let decoded;
  try { decoded = decodeURIComponent(pathname); } catch (error) { return sendJson(response, 400, { error: 'Đường dẫn không hợp lệ.' }); }
  if (decoded === '/admin.html' || decoded === '/admin/') {
    setSecurityHeaders(response);
    response.writeHead(308, { Location: '/admin', 'Cache-Control': 'no-cache' });
    return response.end();
  }
  const isAdminRoute = decoded === '/admin';
  const relative = isAdminRoute ? 'admin.html' : decoded === '/' ? 'index.html' : decoded.replace(/^\/+/, '');
  const parts = relative.split(/[\\/]+/).filter(Boolean);
  if (!parts.length || parts.some((part) => part.startsWith('.')) || blockedDirectories.has(parts[0])) {
    return sendJson(response, 404, { error: 'Không tìm thấy trang.' });
  }
  if (parts.length === 1 && !staticRootFiles.has(parts[0]) && !(isAdminRoute && parts[0] === 'admin.html')) {
    return sendJson(response, 404, { error: 'Không tìm thấy trang.' });
  }
  if (parts.length > 1 && !staticDirectories.has(parts[0])) return sendJson(response, 404, { error: 'Không tìm thấy tài nguyên.' });
  const absolutePath = path.resolve(ROOT, ...parts);
  const relativeToRoot = path.relative(ROOT, absolutePath);
  if (relativeToRoot.startsWith('..') || path.isAbsolute(relativeToRoot)) return sendJson(response, 404, { error: 'Không tìm thấy tài nguyên.' });
  try {
    const stat = await fs.promises.stat(absolutePath);
    if (!stat.isFile()) return sendJson(response, 404, { error: 'Không tìm thấy tài nguyên.' });
    setSecurityHeaders(response);
    response.writeHead(200, {
      'Content-Type': contentType(absolutePath),
      'Content-Length': stat.size,
      'Cache-Control': 'no-cache'
    });
    if (request.method === 'HEAD') response.end();
    else fs.createReadStream(absolutePath).pipe(response);
  } catch (error) {
    sendJson(response, 404, { error: 'Không tìm thấy tài nguyên.' });
  }
}

async function handleApi(request, response, url) {
  const pathname = url.pathname;
  const method = request.method;

  if (pathname === '/api/auth/session' && method === 'GET') {
    return sendJson(response, 200, { authenticated: Boolean(getSession(request)) });
  }

  if (pathname === '/api/auth/login' && method === 'POST') {
    requireSameOrigin(request);
    const address = request.socket.remoteAddress || 'unknown';
    if (isRateLimited(address)) throw httpError(429, 'Đăng nhập tạm khóa. Hãy thử lại sau 15 phút.');
    const body = await readJson(request, 16 * 1024);
    const username = typeof body.username === 'string' ? body.username.trim() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const suppliedHash = crypto.scryptSync(password, expectedPasswordSalt, 64);
    const valid = safeStringEqual(username, ADMIN_USERNAME) && crypto.timingSafeEqual(suppliedHash, expectedPasswordHash);
    if (!valid) {
      recordLoginFailure(address);
      throw httpError(401, 'Tên đăng nhập hoặc mật khẩu không đúng.');
    }
    loginAttempts.delete(address);
    const token = crypto.randomBytes(32).toString('base64url');
    sessions.set(token, { expiresAt: Date.now() + SESSION_TTL_MS });
    setSessionCookie(response, token, Math.floor(SESSION_TTL_MS / 1000));
    return sendJson(response, 200, { authenticated: true });
  }

  if (pathname === '/api/auth/logout' && method === 'POST') {
    requireSameOrigin(request);
    const current = requireAdmin(request);
    sessions.delete(current.token);
    setSessionCookie(response, '', 0);
    return sendJson(response, 200, { authenticated: false });
  }

  if (pathname === '/api/gallery' && method === 'GET') {
    return sendJson(response, 200, galleryRepository.listVisible().map(toPublicImage));
  }

  if (pathname.startsWith('/api/admin/')) requireAdmin(request);

  if (pathname === '/api/admin/gallery' && method === 'GET') {
    return sendJson(response, 200, galleryRepository.listAll().map(toAdminImage));
  }

  const adminMedia = /^\/api\/admin\/media\/([0-9a-f-]{36}\.(?:jpg|png|webp))$/i.exec(pathname);
  if (adminMedia && method === 'GET') {
    const row = galleryRepository.findByFile(adminMedia[1]);
    if (!row) throw httpError(404, 'Không tìm thấy ảnh.');
    return serveImage(response, row);
  }

  if (pathname === '/api/admin/gallery' && method === 'POST') {
    requireSameOrigin(request);
    const body = await readJson(request);
    const fields = normalizeFields(body, true);
    const uploaded = await saveUploadedImage(body.imageDataUrl, IMAGE_DIR, fields.kind);
    const now = new Date().toISOString();
    let image;
    try {
      image = galleryRepository.create({
        ...fields,
        filename: uploaded.filename,
        createdAt: now,
        updatedAt: now
      });
    } catch (error) {
      await removeImage(uploaded.filename, IMAGE_DIR).catch(() => {});
      throw error;
    }
    return sendJson(response, 201, toAdminImage(image));
  }

  const visibilityRoute = /^\/api\/admin\/gallery\/(\d+)\/visibility$/.exec(pathname);
  if (visibilityRoute && method === 'PATCH') {
    requireSameOrigin(request);
    const id = Number(visibilityRoute[1]);
    const row = galleryRepository.findById(id);
    if (!row) throw httpError(404, 'Không tìm thấy ảnh.');
    const body = await readJson(request, 16 * 1024);
    if (typeof body.isVisible !== 'boolean') throw httpError(400, 'Trạng thái hiển thị không hợp lệ.');
    const updated = galleryRepository.setVisibility(id, body.isVisible, new Date().toISOString());
    return sendJson(response, 200, toAdminImage(updated));
  }

  const galleryRoute = /^\/api\/admin\/gallery\/(\d+)$/.exec(pathname);
  if (galleryRoute && method === 'PUT') {
    requireSameOrigin(request);
    const id = Number(galleryRoute[1]);
    const current = galleryRepository.findById(id);
    if (!current) throw httpError(404, 'Không tìm thấy ảnh.');
    const body = await readJson(request);
    if (body.kind !== undefined && body.kind !== current.kind) {
      throw httpError(400, 'Không thể đổi loại ảnh sau khi tạo. Hãy tạo ảnh trong đúng mục 360 hoặc thư viện.');
    }
    const fields = normalizeFields(body, false, current);
    let uploaded = null;
    if (body.imageDataUrl !== undefined) uploaded = await saveUploadedImage(body.imageDataUrl, IMAGE_DIR, fields.kind);
    const now = new Date().toISOString();
    let updated;
    try {
      updated = galleryRepository.update(id, {
        ...fields,
        filename: uploaded?.filename || current.image_file,
        updatedAt: now
      });
    } catch (error) {
      if (uploaded) await removeImage(uploaded.filename, IMAGE_DIR).catch(() => {});
      throw error;
    }
    if (uploaded) await removeImage(current.image_file, IMAGE_DIR);
    return sendJson(response, 200, toAdminImage(updated));
  }

  if (galleryRoute && method === 'DELETE') {
    requireSameOrigin(request);
    const id = Number(galleryRoute[1]);
    const current = galleryRepository.findById(id);
    if (!current) throw httpError(404, 'Không tìm thấy ảnh.');
    galleryRepository.remove(id);
    await removeImage(current.image_file, IMAGE_DIR);
    return sendJson(response, 200, { deleted: true, id });
  }

  throw httpError(404, 'Không tìm thấy API.');
}

async function handleMedia(request, response, pathname) {
  if (request.method !== 'GET' && request.method !== 'HEAD') throw httpError(405, 'Phương thức không hỗ trợ.');
  const match = /^\/media\/([0-9a-f-]{36}\.(?:jpg|png|webp))$/i.exec(pathname);
  if (!match) throw httpError(404, 'Không tìm thấy ảnh.');
  const row = galleryRepository.findByFile(match[1]);
  if (!row || !row.is_visible || row.kind !== 'gallery') throw httpError(404, 'Không tìm thấy ảnh.');
  if (request.method === 'HEAD') {
    const absolutePath = path.join(IMAGE_DIR, row.image_file);
    const stat = await fs.promises.stat(absolutePath);
    setSecurityHeaders(response);
    response.writeHead(200, { 'Content-Type': contentType(row.image_file), 'Content-Length': stat.size, 'Cache-Control': 'no-cache' });
    return response.end();
  }
  return serveImage(response, row);
}

const server = http.createServer(async (request, response) => {
  try {
    const url = new URL(request.url, `http://${request.headers.host || 'localhost'}`);
    if (url.pathname.startsWith('/api/')) return await handleApi(request, response, url);
    if (url.pathname.startsWith('/media/')) return await handleMedia(request, response, url.pathname);
    return await serveStatic(request, response, url.pathname);
  } catch (error) {
    if (response.headersSent) {
      response.destroy();
      return;
    }
    const status = Number.isInteger(error.status) ? error.status : 500;
    if (status >= 500) process.stderr.write(`${error.stack || error}\n`);
    return sendJson(response, status, { error: status >= 500 ? 'Đã xảy ra lỗi máy chủ.' : error.message });
  }
});

const sessionCleanup = setInterval(() => {
  const now = Date.now();
  for (const [token, session] of sessions) if (session.expiresAt <= now) sessions.delete(token);
  for (const [address, item] of loginAttempts) {
    if ((item.blockedUntil || item.startedAt + LOGIN_WINDOW_MS) <= now) loginAttempts.delete(address);
  }
}, 10 * 60 * 1000);
sessionCleanup.unref();

server.listen(PORT, process.env.HOST || '127.0.0.1', () => {
  process.stdout.write(`360 Lý Nhân server listening on http://${process.env.HOST || '127.0.0.1'}:${PORT}\n`);
});

function shutdown() {
  server.close(() => {
    db.close();
    process.exit(0);
  });
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
