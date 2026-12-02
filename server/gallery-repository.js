'use strict';

class GalleryRepository {
  constructor(database) {
    this.database = database;
    this.selectVisible = database.prepare(`
      SELECT id, name, description, image_file, is_visible, kind, initial_view, created_at, updated_at
      FROM gallery_images WHERE is_visible = 1 AND kind = 'gallery' ORDER BY created_at DESC, id DESC
    `);
    this.selectAll = database.prepare(`
      SELECT id, name, description, image_file, is_visible, kind, initial_view, created_at, updated_at
      FROM gallery_images ORDER BY created_at DESC, id DESC
    `);
    this.selectById = database.prepare('SELECT * FROM gallery_images WHERE id = ?');
    this.selectByFile = database.prepare('SELECT * FROM gallery_images WHERE image_file = ?');
    this.insertImage = database.prepare(`
      INSERT INTO gallery_images(name, description, image_file, is_visible, kind, initial_view, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    this.updateImage = database.prepare(`
      UPDATE gallery_images
      SET name = ?, description = ?, image_file = ?, is_visible = ?, kind = ?, initial_view = ?, updated_at = ?
      WHERE id = ?
    `);
    this.updateVisibility = database.prepare('UPDATE gallery_images SET is_visible = ?, updated_at = ? WHERE id = ?');
    this.deleteImage = database.prepare('DELETE FROM gallery_images WHERE id = ?');
    this.selectMeta = database.prepare('SELECT value FROM app_meta WHERE key = ?');
    this.insertMeta = database.prepare('INSERT INTO app_meta(key, value) VALUES (?, ?)');
  }

  listVisible() { return this.selectVisible.all(); }
  listAll() { return this.selectAll.all(); }
  findById(id) { return this.selectById.get(id) || null; }
  findByFile(filename) { return this.selectByFile.get(filename) || null; }
  create(image) {
    const result = this.insertImage.run(
      image.name, image.description, image.filename, image.isVisible ? 1 : 0,
      image.kind || 'gallery', image.initialView ? JSON.stringify(image.initialView) : null,
      image.createdAt, image.updatedAt
    );
    return this.findById(Number(result.lastInsertRowid));
  }
  update(id, image) {
    this.updateImage.run(
      image.name, image.description, image.filename, image.isVisible ? 1 : 0,
      image.kind || 'gallery', image.initialView ? JSON.stringify(image.initialView) : null,
      image.updatedAt, id
    );
    return this.findById(id);
  }
  setVisibility(id, isVisible, updatedAt) {
    this.updateVisibility.run(isVisible ? 1 : 0, updatedAt, id);
    return this.findById(id);
  }
  remove(id) { return this.deleteImage.run(id); }
  isSeeded() { return Boolean(this.selectMeta.get('gallery_seed_v1')); }
  markSeeded() { this.insertMeta.run('gallery_seed_v1', 'done'); }
}

module.exports = GalleryRepository;
