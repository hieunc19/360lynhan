(() => {
  'use strict';

  const PAGE_SIZE = 12;
  const MAX_FILE_BYTES = 10 * 1024 * 1024;
  const MIME_BY_EXTENSION = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };
  const state = { images: [], search: '', filter: 'all', page: 1, editingId: null, editingItem: null, file: null, previewUrl: null, busy: false };

  const el = {
    loginView: document.getElementById('login-view'), loginForm: document.getElementById('login-form'),
    loginUsername: document.getElementById('login-username'), loginPassword: document.getElementById('login-password'),
    loginError: document.getElementById('login-error'), loginSubmit: document.getElementById('login-submit'),
    app: document.getElementById('admin-app'), logout: document.getElementById('logout-button'),
    search: document.getElementById('search-input'), filter: document.getElementById('status-filter'),
    grid: document.getElementById('gallery-grid'), empty: document.getElementById('empty-state'),
    resultCount: document.getElementById('result-count'), message: document.getElementById('page-message'),
    pagination: document.getElementById('pagination'), paginationLabel: document.getElementById('pagination-label'),
    previous: document.getElementById('previous-page'), next: document.getElementById('next-page'),
    dialog: document.getElementById('photo-dialog'), form: document.getElementById('photo-form'),
    dialogTitle: document.getElementById('dialog-title'), photoName: document.getElementById('photo-name'),
    description: document.getElementById('photo-description'), visibleToggle: document.getElementById('photo-visible'),
    preview: document.getElementById('photo-preview'), previewFilename: document.getElementById('preview-filename'),
    file: document.getElementById('gallery-file'), dropzone: document.getElementById('gallery-dropzone'),
    libraryPreview: document.getElementById('library-preview'), dialogError: document.getElementById('dialog-error'),
    save: document.getElementById('save-photo'), spinner: document.getElementById('preview-spinner')
  };

  async function request(url, options = {}) {
    const headers = new Headers(options.headers || {});
    headers.set('Accept', 'application/json');
    if (options.body !== undefined) {
      headers.set('Content-Type', 'application/json');
      options.body = JSON.stringify(options.body);
    }
    const response = await fetch(url, { ...options, headers, credentials: 'same-origin' });
    let body = null;
    try { body = await response.json(); } catch (error) { body = null; }
    if (response.status === 401 && url !== '/api/auth/login' && url !== '/api/auth/session') {
      showLogin('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
    }
    if (!response.ok) {
      const error = new Error(body?.error || 'Không thể hoàn tất yêu cầu.');
      error.status = response.status;
      throw error;
    }
    return body;
  }

  function showLogin(message = '') {
    el.app.hidden = true;
    el.loginView.hidden = false;
    el.loginError.textContent = message;
    state.busy = false;
    el.loginSubmit.disabled = false;
  }

  function showApp() {
    el.loginView.hidden = true;
    el.app.hidden = false;
  }

  function showPageMessage(message = '', isError = false) {
    el.message.textContent = message;
    el.message.classList.toggle('is-error', isError);
  }

  function formatDate(value) {
    const date = new Date(value);
    if (!Number.isFinite(date.getTime())) return 'Không rõ ngày';
    return new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(date);
  }

  function createAction(label, action, id, className = '') {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `card-action ${className}`.trim();
    button.dataset.action = action;
    button.dataset.id = String(id);
    button.textContent = label;
    return button;
  }

  function createCard(item, index) {
    const article = document.createElement('article');
    article.className = 'photo-card';
    const number = document.createElement('span');
    number.className = 'photo-index';
    number.textContent = String(index + 1);

    const media = document.createElement('div');
    media.className = 'photo-card-image';
    const image = document.createElement('img');
    image.src = item.imageUrl;
    image.alt = item.name;
    image.loading = 'lazy';
    const typeBadge = document.createElement('span');
    typeBadge.className = 'photo-type-badge is-gallery';
    typeBadge.textContent = 'Ảnh thư viện';
    media.append(image, typeBadge);

    const content = document.createElement('div');
    content.className = 'photo-card-content';
    const title = document.createElement('h3');
    title.textContent = item.name;
    const details = document.createElement('p');
    details.className = 'photo-description';
    details.textContent = item.description || 'Chưa có mô tả.';
    const status = document.createElement('span');
    status.className = `visibility-badge${item.isVisible ? '' : ' is-hidden'}`;
    status.textContent = item.isVisible ? 'Đang hiển thị' : 'Đang ẩn';
    content.append(title, details, status);

    const date = document.createElement('time');
    date.className = 'photo-date';
    date.dateTime = item.createdAt;
    date.textContent = formatDate(item.createdAt);
    const actions = document.createElement('div');
    actions.className = 'photo-card-actions';
    actions.append(createAction('Chỉnh sửa', 'edit', item.id));
    actions.append(createAction(item.isVisible ? 'Ẩn ảnh' : 'Hiện ảnh', 'visibility', item.id));
    actions.append(createAction('Xóa', 'delete', item.id, 'delete'));
    article.append(number, media, content, date, actions);
    return article;
  }

  function render() {
    const query = el.search.value.trim().toLocaleLowerCase('vi');
    const filtered = state.images.filter((item) => {
      const matchesName = !query || item.name.toLocaleLowerCase('vi').includes(query);
      const matchesStatus = state.filter === 'all' || (state.filter === 'visible' ? item.isVisible : !item.isVisible);
      return matchesName && matchesStatus;
    });
    const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    state.page = Math.min(state.page, pageCount);
    const start = (state.page - 1) * PAGE_SIZE;
    el.grid.replaceChildren(...filtered.slice(start, start + PAGE_SIZE).map(createCard));
    el.empty.hidden = filtered.length > 0;
    el.resultCount.textContent = `${filtered.length} ảnh${query || state.filter !== 'all' ? ' phù hợp' : ''}`;
    el.pagination.hidden = filtered.length <= PAGE_SIZE;
    el.paginationLabel.textContent = filtered.length ? `${start + 1}–${Math.min(start + PAGE_SIZE, filtered.length)} / ${filtered.length}` : '0 ảnh';
    el.previous.disabled = state.page <= 1;
    el.next.disabled = state.page >= pageCount;
  }

  async function loadGallery() {
    showPageMessage('Đang tải danh sách ảnh…');
    try {
      const images = await request('/api/admin/gallery');
      if (!Array.isArray(images)) throw new Error('Dữ liệu thư viện không hợp lệ.');
      // Keep existing 360 panorama records untouched; this Admin manages 2D library images only.
      state.images = images.filter((item) => !item.kind || item.kind === 'gallery');
      state.page = 1;
      render();
      showPageMessage('');
    } catch (error) {
      showPageMessage(error.message || 'Không tải được danh sách ảnh.', true);
    }
  }

  async function checkSession() {
    try {
      const session = await request('/api/auth/session');
      if (session.authenticated) {
        showApp();
        await loadGallery();
      } else showLogin();
    } catch (error) {
      showLogin('Không kết nối được API quản trị. Hãy chạy website qua server Node.js.');
    }
  }

  async function login(event) {
    event.preventDefault();
    if (state.busy) return;
    state.busy = true;
    el.loginSubmit.disabled = true;
    el.loginError.textContent = '';
    try {
      await request('/api/auth/login', {
        method: 'POST', body: { username: el.loginUsername.value.trim(), password: el.loginPassword.value }
      });
      el.loginPassword.value = '';
      showApp();
      await loadGallery();
    } catch (error) {
      el.loginError.textContent = error.message || 'Đăng nhập thất bại.';
    } finally {
      state.busy = false;
      el.loginSubmit.disabled = false;
    }
  }

  async function logout() {
    try { await request('/api/auth/logout', { method: 'POST', body: {} }); }
    catch (error) { showPageMessage(error.message, true); }
    state.images = [];
    showLogin('');
  }

  function revokePreview() {
    if (state.previewUrl) URL.revokeObjectURL(state.previewUrl);
    state.previewUrl = null;
  }

  function resetFileSelection() {
    revokePreview();
    state.file = null;
    el.file.value = '';
    el.libraryPreview.hidden = true;
    el.dropzone.hidden = false;
    el.preview.removeAttribute('src');
    el.previewFilename.textContent = '';
  }

  function openDialog(item = null) {
    resetFileSelection();
    state.editingId = item ? item.id : null;
    state.editingItem = item;
    el.form.reset();
    el.dialogTitle.textContent = item ? 'Chỉnh sửa ảnh thư viện' : 'Thêm ảnh thư viện';
    el.photoName.value = item?.name || '';
    el.description.value = item?.description || '';
    el.visibleToggle.checked = item ? item.isVisible : true;
    el.dialogError.textContent = '';
    if (item) {
      el.dropzone.hidden = true;
      el.libraryPreview.hidden = false;
      el.preview.src = item.imageUrl;
      el.preview.alt = item.name;
      el.previewFilename.textContent = 'Ảnh hiện tại · chọn file mới nếu muốn thay thế';
    }
    el.dialog.showModal();
    window.setTimeout(() => el.photoName.focus(), 0);
  }

  function closeDialog() {
    if (el.dialog.open) el.dialog.close();
    resetFileSelection();
    state.editingId = null;
    state.editingItem = null;
  }

  function fileMime(file) {
    const extension = file.name.split('.').pop().toLowerCase();
    const expected = MIME_BY_EXTENSION[extension];
    if (!expected || (file.type && file.type !== expected)) return '';
    return expected;
  }

  async function loadImage(src) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Không thể mở ảnh này. Hãy chọn file ảnh hợp lệ.'));
      image.src = src;
    });
  }

  async function selectFile(file) {
    if (!file) return;
    const mime = fileMime(file);
    if (!mime) {
      el.dialogError.textContent = 'Chỉ hỗ trợ ảnh JPG, JPEG, PNG hoặc WEBP.';
      el.file.value = '';
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      el.dialogError.textContent = 'Dung lượng ảnh vượt quá giới hạn 10 MB.';
      el.file.value = '';
      return;
    }

    const url = URL.createObjectURL(file);
    try {
      const image = await loadImage(url);
      if (!image.naturalWidth || !image.naturalHeight) throw new Error('Ảnh không có kích thước hợp lệ.');
      revokePreview();
      state.file = file;
      state.previewUrl = url;
      el.preview.src = url;
      el.preview.alt = file.name;
      el.previewFilename.textContent = `${file.name} · ${image.naturalWidth} × ${image.naturalHeight} · ${(file.size / 1024 / 1024).toFixed(2)} MB`;
      el.libraryPreview.hidden = false;
      el.dropzone.hidden = true;
      el.dialogError.textContent = '';
    } catch (error) {
      URL.revokeObjectURL(url);
      el.dialogError.textContent = error.message;
    } finally {
      el.file.value = '';
    }
  }

  function fileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.addEventListener('load', () => {
        const mime = fileMime(file);
        const encoded = String(reader.result).replace(/^data:[^;]+;/, `data:${mime};`);
        resolve(encoded);
      });
      reader.addEventListener('error', () => reject(new Error('Không đọc được file ảnh.')));
      reader.readAsDataURL(file);
    });
  }

  async function savePhoto(event) {
    event.preventDefault();
    if (state.busy) return;
    const name = el.photoName.value.trim();
    if (!name) {
      el.dialogError.textContent = 'Vui lòng nhập tên ảnh.';
      el.photoName.focus();
      return;
    }
    if (!state.editingId && !state.file) {
      el.dialogError.textContent = 'Vui lòng chọn ảnh cho thư viện.';
      return;
    }

    state.busy = true;
    el.save.disabled = true;
    el.spinner.hidden = false;
    el.dialogError.textContent = '';
    try {
      const body = {
        name,
        description: el.description.value.trim(),
        isVisible: el.visibleToggle.checked,
        kind: 'gallery',
        initialView: null
      };
      if (state.file) body.imageDataUrl = await fileAsDataUrl(state.file);
      if (state.editingId) {
        await request(`/api/admin/gallery/${state.editingId}`, { method: 'PUT', body });
      } else {
        await request('/api/admin/gallery', { method: 'POST', body });
      }
      const wasEditing = Boolean(state.editingId);
      closeDialog();
      showPageMessage(wasEditing ? 'Đã cập nhật ảnh thư viện.' : 'Đã thêm ảnh thư viện.');
      await loadGallery();
    } catch (error) {
      el.dialogError.textContent = error.message || 'Không lưu được ảnh.';
    } finally {
      state.busy = false;
      el.save.disabled = false;
      el.spinner.hidden = true;
    }
  }

  async function toggleVisibility(id) {
    const item = state.images.find((photo) => String(photo.id) === id);
    if (!item) return;
    try {
      await request(`/api/admin/gallery/${id}/visibility`, {
        method: 'PATCH', body: { isVisible: !item.isVisible }
      });
      showPageMessage(item.isVisible ? 'Đã ẩn ảnh.' : 'Ảnh đã được hiển thị công khai.');
      await loadGallery();
    } catch (error) {
      showPageMessage(error.message || 'Không đổi được trạng thái ảnh.', true);
    }
  }

  async function deletePhoto(id) {
    const item = state.images.find((photo) => String(photo.id) === id);
    if (!item || !window.confirm(`Bạn có chắc muốn xóa ảnh “${item.name}” khỏi thư viện?`)) return;
    try {
      await request(`/api/admin/gallery/${id}`, { method: 'DELETE' });
      showPageMessage('Đã xóa ảnh và file lưu trữ.');
      await loadGallery();
    } catch (error) {
      showPageMessage(error.message || 'Không xóa được ảnh.', true);
    }
  }

  function handleDrop(event) {
    event.preventDefault();
    el.dropzone.classList.remove('is-dragover');
    const file = event.dataTransfer?.files?.[0];
    if (file) selectFile(file);
  }

  el.loginForm.addEventListener('submit', login);
  el.logout.addEventListener('click', logout);
  document.getElementById('add-photo-button').addEventListener('click', () => openDialog());
  document.getElementById('refresh-gallery').addEventListener('click', loadGallery);
  document.getElementById('close-dialog').addEventListener('click', closeDialog);
  document.getElementById('cancel-dialog').addEventListener('click', closeDialog);
  document.getElementById('select-gallery-file').addEventListener('click', () => el.file.click());
  document.getElementById('choose-gallery-again').addEventListener('click', () => el.file.click());
  el.file.addEventListener('change', () => selectFile(el.file.files?.[0]));
  el.dropzone.addEventListener('dragover', (event) => { event.preventDefault(); el.dropzone.classList.add('is-dragover'); });
  el.dropzone.addEventListener('dragleave', () => el.dropzone.classList.remove('is-dragover'));
  el.dropzone.addEventListener('drop', handleDrop);
  el.form.addEventListener('submit', savePhoto);
  el.search.addEventListener('input', () => { state.page = 1; render(); });
  el.filter.addEventListener('change', () => { state.filter = el.filter.value; state.page = 1; render(); });
  el.previous.addEventListener('click', () => { state.page -= 1; render(); });
  el.next.addEventListener('click', () => { state.page += 1; render(); });
  el.grid.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    if (button.dataset.action === 'edit') {
      const item = state.images.find((photo) => String(photo.id) === button.dataset.id);
      if (item) openDialog(item);
    } else if (button.dataset.action === 'visibility') toggleVisibility(button.dataset.id);
    else if (button.dataset.action === 'delete') deletePhoto(button.dataset.id);
  });
  el.dialog.addEventListener('click', (event) => { if (event.target === el.dialog) closeDialog(); });
  el.dialog.addEventListener('cancel', (event) => { event.preventDefault(); closeDialog(); });

  checkSession();
})();
