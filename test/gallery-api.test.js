'use strict';

const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { DatabaseSync } = require('node:sqlite');
const fs = require('node:fs/promises');
const net = require('node:net');
const os = require('node:os');
const path = require('node:path');
const { deflateSync } = require('node:zlib');
const { setTimeout: delay } = require('node:timers/promises');
const { test } = require('node:test');

const ROOT = path.resolve(__dirname, '..');
const expectedSeedDescriptions = new Map([
  ['Toàn cảnh khu di tích', 'Khoảng sân gạch rộng và mặt chính công trình nhìn từ trung tâm sân.'],
  ['Cổng vào', 'Góc nhìn chính diện cổng Nghi môn và các chi tiết hai bên vòm.'],
  ['Không gian sân', 'Bể non bộ, mặt nước và cảnh quan cây xanh cạnh sân gạch.'],
  ['Nét kiến trúc', 'Hàng hiên, cột gỗ và kết cấu mái nhìn từ phía sân.'],
  ['Không gian bên trong', 'Gian thờ với bàn thờ, đồ thờ và các tàn lọng trang trí.'],
  ['Góc nhìn sân di tích', 'Bậc đá và khoảng sân phía trước dãy nhà.']
]);

async function reservePort() {
  const socket = net.createServer();
  await new Promise((resolve, reject) => {
    socket.once('error', reject);
    socket.listen(0, '127.0.0.1', resolve);
  });
  const { port } = socket.address();
  await new Promise((resolve, reject) => socket.close((error) => error ? reject(error) : resolve()));
  return port;
}

async function startServer(port, storageDirectory) {
  const child = spawn(process.execPath, [path.join(ROOT, 'server.js')], {
    cwd: ROOT,
    env: {
      ...process.env,
      PORT: String(port),
      HOST: '127.0.0.1',
      NODE_ENV: 'test',
      ADMIN_USERNAME: 'gallery-test-admin',
      ADMIN_PASSWORD: 'test-password-just-for-api',
      GALLERY_STORAGE_DIR: storageDirectory
    },
    stdio: ['ignore', 'pipe', 'pipe']
  });

  let output = '';
  child.stdout.setEncoding('utf8').on('data', (chunk) => { output += chunk; });
  child.stderr.setEncoding('utf8').on('data', (chunk) => { output += chunk; });
  const baseUrl = `http://127.0.0.1:${port}`;
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (child.exitCode !== null) throw new Error(`Server exited before it was ready.\n${output}`);
    try {
      const response = await fetch(`${baseUrl}/api/auth/session`, { signal: AbortSignal.timeout(500) });
      if (response.ok) return { child, baseUrl, output: () => output };
    } catch (error) {
      await delay(100);
    }
  }
  child.kill();
  throw new Error(`Server did not start in time.\n${output}`);
}

function imageFilename(imageUrl) {
  return path.basename(new URL(imageUrl, 'http://localhost').pathname);
}

function jpegDimensions(buffer) {
  let offset = 2;
  const startOfFrameMarkers = new Set([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf]);
  while (offset + 4 < buffer.length) {
    while (offset < buffer.length && buffer[offset] !== 0xff) offset += 1;
    while (offset < buffer.length && buffer[offset] === 0xff) offset += 1;
    if (offset >= buffer.length) break;
    const marker = buffer[offset++];
    if (marker === 0xd9 || marker === 0xda) break;
    if (offset + 2 > buffer.length) break;
    const segmentLength = buffer.readUInt16BE(offset);
    if (segmentLength < 2 || offset + segmentLength > buffer.length) break;
    if (startOfFrameMarkers.has(marker) && segmentLength >= 7) {
      return { width: buffer.readUInt16BE(offset + 5), height: buffer.readUInt16BE(offset + 3) };
    }
    offset += segmentLength;
  }
  return null;
}

function pngChunk(type, data) {
  const typeBytes = Buffer.from(type, 'ascii');
  const chunkData = Buffer.concat([typeBytes, data]);
  let crc = 0xffffffff;
  for (const byte of chunkData) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  const header = Buffer.alloc(4);
  header.writeUInt32BE(data.length);
  const checksum = Buffer.alloc(4);
  checksum.writeUInt32BE((crc ^ 0xffffffff) >>> 0);
  return Buffer.concat([header, chunkData, checksum]);
}

function makePng(width, height) {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8;
  header[9] = 6;
  const rows = Buffer.alloc(height * (width * 4 + 1));
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    signature,
    pngChunk('IHDR', header),
    pngChunk('IDAT', deflateSync(rows)),
    pngChunk('IEND', Buffer.alloc(0))
  ]);
}

test('gallery API protects admin and completes 2D image CRUD', async (t) => {
  const port = await reservePort();
  const storageDirectory = await fs.mkdtemp(path.join(os.tmpdir(), 'lynhan-gallery-test-'));
  const { child, baseUrl, output } = await startServer(port, storageDirectory);
  t.after(async () => {
    if (child.exitCode === null) child.kill();
    if (child.exitCode === null) await Promise.race([
      new Promise((resolve) => child.once('exit', resolve)),
      delay(3000)
    ]);
    await fs.rm(storageDirectory, { recursive: true, force: true });
  });

  const origin = baseUrl;
  const request = (route, { method = 'GET', body, cookie, requestOrigin = origin } = {}) => {
    const headers = { Accept: 'application/json' };
    if (requestOrigin) headers.Origin = requestOrigin;
    if (cookie) headers.Cookie = cookie;
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    return fetch(`${baseUrl}${route}`, {
      method,
      headers,
      body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
      signal: AbortSignal.timeout(5000)
    });
  };

  const adminPage = await fetch(`${baseUrl}/admin`);
  assert.equal(adminPage.status, 200);
  assert.match(adminPage.headers.get('content-type'), /^text\/html/);
  assert.match(await adminPage.text(), /Quản trị thư viện ảnh/);
  assert.equal((await fetch(`${baseUrl}/admin.css`)).status, 200);
  assert.equal((await fetch(`${baseUrl}/admin.js`)).status, 200);
  const fontResponse = await fetch(`${baseUrl}/fonts/Geist-Variable.woff2`);
  assert.equal(fontResponse.status, 200);
  assert.equal(fontResponse.headers.get('content-type'), 'font/woff2');
  assert.deepEqual(
    Buffer.from(await fontResponse.arrayBuffer()),
    await fs.readFile(path.join(ROOT, 'fonts', 'Geist-Variable.woff2'))
  );

  const legacyAdminPage = await fetch(`${baseUrl}/admin.html`, { redirect: 'manual' });
  assert.equal(legacyAdminPage.status, 308);
  assert.equal(legacyAdminPage.headers.get('location'), '/admin');

  const unauthorized = await request('/api/admin/gallery');
  assert.equal(unauthorized.status, 401);

  const publicSeed = await request('/api/gallery');
  assert.equal(publicSeed.status, 200);
  const seedImages = await publicSeed.json();
  assert.equal(seedImages.length, 6, 'first startup seeds the existing 2D gallery');
  assert.ok(seedImages.every((image) => image.imageUrl.startsWith('/media/')));
  const seededDatabase = new DatabaseSync(path.join(storageDirectory, 'gallery.sqlite'), { readOnly: true });
  assert.equal(seededDatabase.prepare('SELECT value FROM app_meta WHERE key = ?')
    .get('gallery_preview_migration_v2').value, 'done');
  seededDatabase.close();
  assert.deepEqual(new Set(seedImages.map((image) => image.name)), new Set(expectedSeedDescriptions.keys()));
  for (const image of seedImages) {
    assert.equal(image.description, expectedSeedDescriptions.get(image.name));
    const media = await request(image.imageUrl);
    assert.equal(media.status, 200);
    assert.match(media.headers.get('content-type'), /^image\/jpeg/);
    const bytes = Buffer.from(await media.arrayBuffer());
    assert.deepEqual([...bytes.subarray(0, 3)], [0xff, 0xd8, 0xff]);
    assert.deepEqual(jpegDimensions(bytes), { width: 1600, height: 900 });
  }

  const externalLogin = await request('/api/auth/login', {
    method: 'POST',
    body: { username: 'gallery-test-admin', password: 'test-password-just-for-api' },
    requestOrigin: 'https://untrusted.example'
  });
  assert.equal(externalLogin.status, 403, 'login rejects a cross-origin request');

  const wrongLogin = await request('/api/auth/login', {
    method: 'POST',
    body: { username: 'gallery-test-admin', password: 'wrong-password' }
  });
  assert.equal(wrongLogin.status, 401);

  const login = await request('/api/auth/login', {
    method: 'POST',
    body: { username: 'gallery-test-admin', password: 'test-password-just-for-api' }
  });
  assert.equal(login.status, 200, output());
  const setCookie = login.headers.get('set-cookie') || '';
  const cookie = setCookie.split(';', 1)[0];
  assert.match(cookie, /^lynhan_admin_session=/);

  const adminSeed = await request('/api/admin/gallery', { cookie });
  assert.equal(adminSeed.status, 200);
  assert.equal((await adminSeed.json()).length, 6);

  const imageBytes = await fs.readFile(path.join(ROOT, 'gallery', 'toan-canh.jpg'));
  const imageDataUrl = `data:image/jpeg;base64,${imageBytes.toString('base64')}`;
  const invalidBody = await request('/api/admin/gallery', { method: 'POST', cookie, body: 'null' });
  assert.equal(invalidBody.status, 400, 'non-object JSON is rejected');
  const invalidImage = await request('/api/admin/gallery', {
    method: 'POST', cookie,
    body: { name: 'Ảnh lỗi', description: '', isVisible: true, imageDataUrl: 'data:image/jpeg;base64,AA==' }
  });
  assert.equal(invalidImage.status, 400, 'file signature is checked before storage');

  const createdResponse = await request('/api/admin/gallery', {
    method: 'POST', cookie,
    body: { name: 'Ảnh kiểm thử', description: 'Mô tả ban đầu', isVisible: true, imageDataUrl }
  });
  assert.equal(createdResponse.status, 201, output());
  const created = await createdResponse.json();
  assert.equal(created.name, 'Ảnh kiểm thử');
  const createdFilename = imageFilename(created.imageUrl);
  assert.equal((await fs.stat(path.join(storageDirectory, 'gallery-images', createdFilename))).isFile(), true);

  const published = await request('/api/gallery');
  assert.ok((await published.json()).some((image) => image.id === created.id));

  const unauthenticatedMedia = await request(created.imageUrl);
  assert.equal(unauthenticatedMedia.status, 401, 'admin image endpoint requires login');

  const metadataOnlyEdit = await request(`/api/admin/gallery/${created.id}`, {
    method: 'PUT', cookie,
    body: { name: 'Ảnh kiểm thử đã đổi tên', description: 'Mô tả đã đổi', isVisible: true }
  });
  assert.equal(metadataOnlyEdit.status, 200);
  assert.equal(imageFilename((await metadataOnlyEdit.json()).imageUrl), createdFilename, 'metadata edits keep the current file');

  const replacementDataUrl = `data:image/jpeg;base64,${(await fs.readFile(path.join(ROOT, 'gallery', 'cong-vao.jpg'))).toString('base64')}`;
  const editedResponse = await request(`/api/admin/gallery/${created.id}`, {
    method: 'PUT', cookie,
    body: { name: 'Ảnh đã sửa', description: 'Mô tả đã cập nhật', isVisible: true, imageDataUrl: replacementDataUrl }
  });
  assert.equal(editedResponse.status, 200);
  const edited = await editedResponse.json();
  assert.equal(edited.name, 'Ảnh đã sửa');
  assert.equal(edited.description, 'Mô tả đã cập nhật');
  const editedFilename = imageFilename(edited.imageUrl);
  assert.notEqual(editedFilename, createdFilename);
  await assert.rejects(fs.stat(path.join(storageDirectory, 'gallery-images', createdFilename)));

  const hiddenResponse = await request(`/api/admin/gallery/${created.id}/visibility`, {
    method: 'PATCH', cookie, body: { isVisible: false }
  });
  assert.equal(hiddenResponse.status, 200);
  assert.equal((await hiddenResponse.json()).isVisible, false);
  const hiddenPublic = await request('/api/gallery');
  assert.ok(!(await hiddenPublic.json()).some((image) => image.id === created.id));
  const hiddenMedia = await request(`/media/${editedFilename}`);
  assert.equal(hiddenMedia.status, 404, 'hidden images cannot be fetched publicly');
  const adminMedia = await request(edited.imageUrl, { cookie });
  assert.equal(adminMedia.status, 200);
  assert.deepEqual([...new Uint8Array(await adminMedia.arrayBuffer()).subarray(0, 3)], [0xff, 0xd8, 0xff]);

  const shownResponse = await request(`/api/admin/gallery/${created.id}/visibility`, {
    method: 'PATCH', cookie, body: { isVisible: true }
  });
  assert.equal(shownResponse.status, 200);
  assert.ok((await (await request('/api/gallery')).json()).some((image) => image.id === created.id));

  const deleted = await request(`/api/admin/gallery/${created.id}`, { method: 'DELETE', cookie });
  assert.equal(deleted.status, 200);
  assert.deepEqual(await deleted.json(), { deleted: true, id: created.id });
  await assert.rejects(fs.stat(path.join(storageDirectory, 'gallery-images', editedFilename)));
  assert.ok(!(await (await request('/api/gallery')).json()).some((image) => image.id === created.id));

  const panoramaDataUrl = `data:image/png;base64,${makePng(64, 32).toString('base64')}`;
  const panoramaResponse = await request('/api/admin/gallery', {
    method: 'POST', cookie,
    body: {
      name: 'Panorama kiểm thử', description: 'Góc nhìn đã chỉnh trong Marzipano',
      isVisible: true, kind: 'panorama', initialView: { yaw: 0.4, pitch: -0.1, fov: 1.2 },
      imageDataUrl: panoramaDataUrl
    }
  });
  assert.equal(panoramaResponse.status, 201, output());
  const panorama = await panoramaResponse.json();
  assert.equal(panorama.kind, 'panorama');
  assert.deepEqual(panorama.initialView, { yaw: 0.4, pitch: -0.1, fov: 1.2 });
  assert.ok(!(await (await request('/api/gallery')).json()).some((image) => image.id === panorama.id),
    '360 panoramas never appear in the public 2D gallery');
  const panoramaFilename = imageFilename(panorama.imageUrl);
  assert.equal((await request(`/media/${panoramaFilename}`)).status, 404,
    '360 panorama media is not publicly addressable through the 2D media route');
  assert.equal((await request(panorama.imageUrl, { cookie })).status, 200,
    '360 panorama media remains available to authenticated Admin');

  const panoramaAdminList = await request('/api/admin/gallery', { cookie });
  assert.equal(panoramaAdminList.status, 200);
  assert.ok((await panoramaAdminList.json()).some((image) => image.id === panorama.id && image.kind === 'panorama'));

  const invalidRatio = await request('/api/admin/gallery', {
    method: 'POST', cookie,
    body: {
      name: 'Panorama sai tỷ lệ', description: '', isVisible: true, kind: 'panorama',
      initialView: { yaw: 0, pitch: 0, fov: Math.PI / 2 },
      imageDataUrl: `data:image/png;base64,${makePng(32, 32).toString('base64')}`
    }
  });
  assert.equal(invalidRatio.status, 400, 'the server independently validates equirectangular 2:1 dimensions');

  const invalidView = await request(`/api/admin/gallery/${panorama.id}`, {
    method: 'PUT', cookie,
    body: {
      name: 'Panorama kiểm thử', description: '', isVisible: true, kind: 'panorama',
      initialView: { yaw: 0, pitch: 2, fov: 1.2 }
    }
  });
  assert.equal(invalidView.status, 400, 'the server rejects invalid pitch metadata');

  const logout = await request('/api/auth/logout', { method: 'POST', cookie, body: {} });
  assert.equal(logout.status, 200);
  assert.equal((await request('/api/admin/gallery', { cookie })).status, 401);
});

test('upgrades a legacy SQLite gallery without changing existing image records', async (t) => {
  const port = await reservePort();
  const storageDirectory = await fs.mkdtemp(path.join(os.tmpdir(), 'lynhan-gallery-migration-'));
  const database = new DatabaseSync(path.join(storageDirectory, 'gallery.sqlite'));
  database.exec(`
    CREATE TABLE gallery_images (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      image_file TEXT NOT NULL UNIQUE,
      is_visible INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    ) STRICT;
    CREATE TABLE app_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL) STRICT;
    INSERT INTO app_meta(key, value) VALUES ('gallery_seed_v1', 'done');
  `);
  database.prepare(`
    INSERT INTO gallery_images(name, description, image_file, is_visible, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run('Ảnh cũ', 'Giữ nguyên khi nâng cấp', 'legacy.jpg', 1, '2025-01-01T00:00:00.000Z', '2025-01-01T00:00:00.000Z');
  database.close();

  const { child, baseUrl } = await startServer(port, storageDirectory);
  t.after(async () => {
    if (child.exitCode === null) child.kill();
    if (child.exitCode === null) await Promise.race([
      new Promise((resolve) => child.once('exit', resolve)),
      delay(3000)
    ]);
    await fs.rm(storageDirectory, { recursive: true, force: true });
  });

  const login = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { Origin: baseUrl, 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ username: 'gallery-test-admin', password: 'test-password-just-for-api' })
  });
  assert.equal(login.status, 200);
  const cookie = (login.headers.get('set-cookie') || '').split(';', 1)[0];
  const adminList = await fetch(`${baseUrl}/api/admin/gallery`, { headers: { Cookie: cookie, Accept: 'application/json' } });
  assert.equal(adminList.status, 200);
  const [legacyImage] = await adminList.json();
  assert.equal(legacyImage.name, 'Ảnh cũ');
  assert.equal(legacyImage.kind, 'gallery');
  assert.equal(legacyImage.initialView, null);

  const publicList = await fetch(`${baseUrl}/api/gallery`);
  assert.deepEqual((await publicList.json()).map((image) => image.id), [legacyImage.id]);
  const legacyDatabase = new DatabaseSync(path.join(storageDirectory, 'gallery.sqlite'), { readOnly: true });
  assert.equal(legacyDatabase.prepare('SELECT value FROM app_meta WHERE key = ?')
    .get('gallery_preview_migration_v2'), undefined, 'incomplete seed data must not be marked migrated');
  legacyDatabase.close();
});

test('migrates only the six original gallery records to preview images once', async (t) => {
  const port = await reservePort();
  const storageDirectory = await fs.mkdtemp(path.join(os.tmpdir(), 'lynhan-gallery-preview-migration-'));
  const imageDirectory = path.join(storageDirectory, 'gallery-images');
  await fs.mkdir(imageDirectory, { recursive: true });

  const seeds = [
    { name: 'Toàn cảnh khu di tích', description: 'old overview' },
    { name: 'Cổng vào', description: 'old gate' },
    { name: 'Không gian sân', description: 'old courtyard' },
    { name: 'Nét kiến trúc', description: 'old architecture' },
    { name: 'Không gian bên trong', description: 'old interior' },
    { name: 'Góc nhìn sân di tích', description: 'old view' }
  ];
  const database = new DatabaseSync(path.join(storageDirectory, 'gallery.sqlite'));
  database.exec(`
    CREATE TABLE gallery_images (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      image_file TEXT NOT NULL UNIQUE,
      is_visible INTEGER NOT NULL DEFAULT 1,
      kind TEXT NOT NULL DEFAULT 'gallery',
      initial_view TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    ) STRICT;
    CREATE TABLE app_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL) STRICT;
    INSERT INTO app_meta(key, value) VALUES ('gallery_seed_v1', 'done');
  `);
  const insert = database.prepare(`INSERT INTO gallery_images
    (name, description, image_file, is_visible, kind, initial_view, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`);
  const originalRows = [];
  for (const [index, seed] of seeds.entries()) {
    const filename = `legacy-${index}.jpg`;
    const createdAt = `2025-01-0${index + 1}T00:00:00.000Z`;
    const row = insert.run(seed.name, seed.description, filename, index === 4 ? 0 : 1, 'gallery', null, createdAt, createdAt);
    originalRows.push({ id: Number(row.lastInsertRowid), ...seed, filename, createdAt, isVisible: index === 4 ? 0 : 1 });
    await fs.writeFile(path.join(imageDirectory, filename), Buffer.from(`backup-${index}`));
  }
  insert.run('Ảnh Admin', 'Giữ nguyên', 'admin-gallery.jpg', 1, 'gallery', null, '2025-02-01T00:00:00.000Z', '2025-02-01T00:00:00.000Z');
  insert.run('Panorama Admin', 'Không thay đổi', 'admin-panorama.jpg', 1, 'panorama',
    JSON.stringify({ yaw: 0.4, pitch: 0.1, fov: 1.2 }), '2025-02-02T00:00:00.000Z', '2025-02-02T00:00:00.000Z');
  database.close();

  const { child, baseUrl, output } = await startServer(port, storageDirectory);
  t.after(async () => {
    if (child.exitCode === null) child.kill();
    if (child.exitCode === null) await Promise.race([
      new Promise((resolve) => child.once('exit', resolve)),
      delay(3000)
    ]);
    await fs.rm(storageDirectory, { recursive: true, force: true });
  });

  const publicResponse = await fetch(`${baseUrl}/api/gallery`);
  assert.equal(publicResponse.status, 200, output());
  const migratedPublic = await publicResponse.json();
  assert.equal(migratedPublic.length, 6, 'the hidden seed remains hidden while the visible Admin image remains published');
  assert.ok(!migratedPublic.some((image) => image.name === 'Không gian bên trong'));
  assert.ok(migratedPublic.some((image) => image.name === 'Ảnh Admin'));
  const adminLogin = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { Origin: baseUrl, 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ username: 'gallery-test-admin', password: 'test-password-just-for-api' })
  });
  assert.equal(adminLogin.status, 200);
  const cookie = (adminLogin.headers.get('set-cookie') || '').split(';', 1)[0];
  const adminResponse = await fetch(`${baseUrl}/api/admin/gallery`, {
    headers: { Cookie: cookie, Accept: 'application/json' }
  });
  assert.equal(adminResponse.status, 200);
  const migratedAdmin = await adminResponse.json();
  assert.equal(migratedAdmin.length, 8);

  const dbAfterMigration = new DatabaseSync(path.join(storageDirectory, 'gallery.sqlite'), { readOnly: true });
  const rowsAfterMigration = dbAfterMigration.prepare('SELECT * FROM gallery_images ORDER BY id').all();
  assert.equal(dbAfterMigration.prepare('SELECT value FROM app_meta WHERE key = ?')
    .get('gallery_preview_migration_v2').value, 'done');
  dbAfterMigration.close();

  for (const original of originalRows) {
    const migrated = rowsAfterMigration.find((row) => row.id === original.id);
    assert.ok(migrated);
    assert.equal(migrated.name, original.name);
    assert.equal(migrated.description, expectedSeedDescriptions.get(original.name));
    assert.equal(migrated.is_visible, original.isVisible);
    assert.equal(migrated.kind, 'gallery');
    assert.equal(migrated.created_at, original.createdAt);
    assert.notEqual(migrated.image_file, original.filename);
    assert.match(migrated.image_file, /^[0-9a-f-]{36}\.jpg$/i);
    assert.equal((await fs.stat(path.join(imageDirectory, original.filename))).isFile(), true,
      'old media remains available as a backup');
    const bytes = await fs.readFile(path.join(imageDirectory, migrated.image_file));
    assert.deepEqual(jpegDimensions(bytes), { width: 1600, height: 900 });
  }

  assert.equal(rowsAfterMigration.find((row) => row.name === 'Ảnh Admin').image_file, 'admin-gallery.jpg');
  assert.equal(rowsAfterMigration.find((row) => row.name === 'Panorama Admin').image_file, 'admin-panorama.jpg');
  assert.deepEqual(rowsAfterMigration.find((row) => row.name === 'Panorama Admin').initial_view,
    JSON.stringify({ yaw: 0.4, pitch: 0.1, fov: 1.2 }));
});
