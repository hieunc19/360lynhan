# 360° Lý Nhân

Trang tham quan vẫn dùng HTML/CSS/JavaScript tĩnh và Marzipano. Admin quản lý ảnh thư viện 2D và panorama 360° qua API Node.js và SQLite; ảnh 360 được lưu cùng góc nhìn ban đầu, không đọc hay cập nhật `data.js` hoặc các ảnh panorama hiện hữu trong `tiles/`.

## Chạy tại máy

Yêu cầu Node.js 24.15 trở lên. Phiên bản này có module SQLite tích hợp `node:sqlite`, nên dự án không cần cài package npm ngoài.

1. Sao chép `.env.example` thành `.env`.
2. Đặt `ADMIN_PASSWORD` thành mật khẩu riêng dài ít nhất 12 ký tự. Không dùng mật khẩu mẫu trong `.env.example`.
3. Chạy `npm start` rồi mở `http://127.0.0.1:3000`.
4. Chọn **Quản trị thư viện ảnh** ở menu. Đăng nhập bằng `ADMIN_USERNAME` và `ADMIN_PASSWORD` trong `.env`.

> Không mở `index.html` trực tiếp bằng `file://`. Trang cần Node server để gọi API và lưu ảnh.

## Chạy trên hosting

Đặt `HOST=0.0.0.0`, cấp ổ đĩa lưu trữ bền vững qua `GALLERY_STORAGE_DIR` và đặt `NODE_ENV=production`. Đưa website ra Internet qua HTTPS; reverse proxy cần chuyển tiếp `Host` gốc để kiểm tra cùng nguồn hoạt động đúng. Dùng mật khẩu Admin riêng, dài và ngẫu nhiên.

## Lưu trữ

- SQLite tự tạo tại `storage/gallery.sqlite` khi server chạy lần đầu.
- Ảnh tải lên được lưu tại `storage/gallery-images/` với tên file ngẫu nhiên.
- Sáu ảnh đang dùng trong thư viện cũ được sao chép thành ảnh 2D độc lập ở `gallery/`, rồi seed vào database lần đầu. Ảnh nguồn trong `tiles/` không bị sửa.
- Ảnh mới được phân loại là `gallery` (2D) hoặc `panorama` (360). Panorama lưu JSON `yaw`, `pitch`, `fov` trong SQLite và không xuất hiện ở API thư viện công khai.
- Panorama mới hiện được quản lý và xem trước trong Admin; tour công khai hiện vẫn nạp cảnh tĩnh từ `data.js` và `tiles/`, nên ảnh mới chưa tự xuất hiện trong tour.
- Sao lưu toàn bộ thư mục `storage/` để giữ database và các ảnh đã tải lên. Trên hosting, `GALLERY_STORAGE_DIR` phải trỏ tới ổ đĩa có dữ liệu bền vững.

## API thư viện

- `GET /api/gallery`: chỉ trả ảnh thư viện 2D đang hiển thị; panorama 360 không được trả về.
- `GET /api/admin/gallery`: danh sách đầy đủ, cần đăng nhập.
- `POST /api/admin/gallery`: thêm ảnh, cần đăng nhập.
- `PUT /api/admin/gallery/:id`: sửa tên, mô tả, trạng thái hoặc file ảnh, cần đăng nhập.
- `PATCH /api/admin/gallery/:id/visibility`: ẩn/hiện ảnh, cần đăng nhập.
- `DELETE /api/admin/gallery/:id`: xóa bản ghi và file ảnh, cần đăng nhập.

Ảnh thư viện 2D hỗ trợ JPG, JPEG, PNG, WEBP; panorama hỗ trợ JPEG/PNG equirectangular tỷ lệ 2:1. Mỗi file tối đa 10 MB. Cookie phiên Admin là `HttpOnly` và `SameSite=Strict`; khi chạy production, đặt `NODE_ENV=production` sau HTTPS để bật thuộc tính `Secure`.

## Kiểm tra

Chạy `npm test` để kiểm tra đăng nhập, bảo vệ API, tải ảnh, thêm/sửa/ẩn/hiện/xóa và việc ảnh ẩn không xuất hiện công khai. Bộ kiểm tra dùng thư mục lưu trữ tạm riêng.
