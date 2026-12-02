'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

function httpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function getStoredInitialView(current) {
  if (!current || !current.initial_view) return null;
  try { return JSON.parse(current.initial_view); }
  catch (error) { return null; }
}

function normalizeInitialView(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw httpError(400, 'Hãy đặt góc nhìn ban đầu cho ảnh 360.');
  }
  const { yaw, pitch, fov } = value;
  if (![yaw, pitch, fov].every(Number.isFinite) ||
      Math.abs(yaw) > Math.PI * 2 || Math.abs(pitch) > Math.PI / 2 ||
      fov < Math.PI / 180 || fov > Math.PI * 2 / 3) {
    throw httpError(400, 'Thông số góc nhìn 360 không hợp lệ.');
  }
  return { yaw, pitch, fov };
}

function normalizeFields(body, creating, current = {}) {
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const description = body.description === undefined && !creating
    ? (current.description || '')
    : (typeof body.description === 'string' ? body.description.trim() : '');
  const kind = body.kind === undefined ? (current.kind || 'gallery') : body.kind;
  if (!name || name.length > 120) throw httpError(400, 'Tên ảnh là bắt buộc và tối đa 120 ký tự.');
  if (description.length > 2000) throw httpError(400, 'Mô tả tối đa 2000 ký tự.');
  if (typeof body.isVisible !== 'boolean') throw httpError(400, 'Trạng thái hiển thị không hợp lệ.');
  if (kind !== 'gallery' && kind !== 'panorama') throw httpError(400, 'Loại ảnh không hợp lệ.');

  let initialView = body.initialView === undefined ? getStoredInitialView(current) : body.initialView;
  if (kind === 'panorama') {
    if (initialView === null && creating) initialView = { yaw: 0, pitch: 0, fov: Math.PI / 2 };
    initialView = normalizeInitialView(initialView);
  } else if (initialView !== null && initialView !== undefined) {
    throw httpError(400, 'Ảnh thư viện không nhận thông số góc nhìn 360.');
  } else {
    initialView = null;
  }

  return { name, description, isVisible: body.isVisible, kind, initialView };
}

function readImageDimensions(buffer, mime) {
  if (mime === 'image/png') {
    if (buffer.length < 24) return null;
    return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
  }
  if (mime !== 'image/jpeg' || buffer.length < 4) return null;

  const startOfFrameMarkers = new Set([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf]);
  let offset = 2;
  while (offset + 4 < buffer.length) {
    while (offset < buffer.length && buffer[offset] !== 0xff) offset++;
    while (offset < buffer.length && buffer[offset] === 0xff) offset++;
    if (offset >= buffer.length) break;
    const marker = buffer[offset++];
    if (marker === 0xd9 || marker === 0xda) break;
    if ((marker >= 0xd0 && marker <= 0xd7) || marker === 0x01) continue;
    if (offset + 2 > buffer.length) break;
    const segmentLength = buffer.readUInt16BE(offset);
    if (segmentLength < 2 || offset + segmentLength > buffer.length) break;
    if (startOfFrameMarkers.has(marker) && segmentLength >= 7) {
      return { height: buffer.readUInt16BE(offset + 3), width: buffer.readUInt16BE(offset + 5) };
    }
    offset += segmentLength;
  }
  return null;
}

function decodeImageDataUrl(value, kind = 'gallery') {
  if (typeof value !== 'string') throw httpError(400, 'Vui lòng chọn file ảnh.');
  const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/.exec(value);
  if (!match) throw httpError(400, 'Chỉ hỗ trợ JPG, JPEG, PNG hoặc WEBP.');
  const mime = match[1];
  const buffer = Buffer.from(match[2], 'base64');
  if (!buffer.length || buffer.length > MAX_IMAGE_BYTES) throw httpError(413, 'Ảnh phải nhỏ hơn hoặc bằng 10 MB.');
  if (kind === 'panorama' && mime === 'image/webp') {
    throw httpError(400, 'Ảnh 360 cần là JPEG hoặc PNG equirectangular tỷ lệ 2:1.');
  }

  const isJpeg = mime === 'image/jpeg' && buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  const isPng = mime === 'image/png' && buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  const isWebp = mime === 'image/webp' && buffer.length >= 12 && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP';
  if (!(isJpeg || isPng || isWebp)) throw httpError(400, 'Nội dung file không khớp với định dạng ảnh đã chọn.');
  if (kind === 'panorama') {
    const dimensions = readImageDimensions(buffer, mime);
    if (!dimensions || !dimensions.width || dimensions.width !== dimensions.height * 2) {
      throw httpError(400, 'Ảnh 360 cần có tỷ lệ equirectangular 2:1.');
    }
    if (dimensions.width > 32768) throw httpError(400, 'Ảnh 360 vượt quá độ phân giải tối đa 32768 × 16384.');
  }
  return { buffer, extension: mime === 'image/jpeg' ? '.jpg' : mime === 'image/png' ? '.png' : '.webp' };
}

async function storeImage(dataUrl, imageDirectory, kind = 'gallery') {
  const image = decodeImageDataUrl(dataUrl, kind);
  const filename = `${crypto.randomUUID()}${image.extension}`;
  const absolutePath = path.join(imageDirectory, filename);
  await fs.promises.writeFile(absolutePath, image.buffer, { flag: 'wx' });
  return { filename, absolutePath };
}

async function removeImage(filename, imageDirectory) {
  try {
    await fs.promises.unlink(path.join(imageDirectory, filename));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
}

function toPublicDto(row) {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    imageUrl: `/media/${encodeURIComponent(row.image_file)}`,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function toAdminDto(row) {
  return {
    ...toPublicDto(row),
    imageUrl: `/api/admin/media/${encodeURIComponent(row.image_file)}`,
    isVisible: Boolean(row.is_visible),
    kind: row.kind || 'gallery',
    initialView: getStoredInitialView(row)
  };
}

module.exports = { normalizeFields, storeImage, removeImage, toPublicDto, toAdminDto, httpError };
