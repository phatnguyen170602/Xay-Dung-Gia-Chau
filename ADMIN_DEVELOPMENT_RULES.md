# GIA CHAU CONSTRUCTION – ADMIN DEVELOPMENT RULES

Áp dụng các quy tắc sau cho TẤT CẢ các nhiệm vụ phát triển Admin Dashboard.

## 1. BẮT BUỘC KIỂM TRA TRƯỚC KHI CODE

Mỗi lần bắt đầu một nhiệm vụ mới, phải:

1. Đọc lại `prisma/schema.prisma`.
2. Đọc `prisma.config.ts`.
3. Kiểm tra Prisma Client hiện tại.
4. Kiểm tra các migration trong `prisma/migrations`.
5. Kiểm tra cấu trúc bảng và quan hệ thực tế trong Supabase PostgreSQL.
6. Kiểm tra các API, Server Actions và Repository đã có.
7. Kiểm tra Authentication, Session và RBAC hiện tại.
8. Kiểm tra các component UI có thể tái sử dụng.

Không sử dụng thông tin schema từ trí nhớ hoặc suy đoán từ các nhiệm vụ trước.

Database thực tế và Prisma Schema phải được đối chiếu. Nếu phát hiện khác biệt, hãy báo cáo trước khi triển khai CRUD.

## 2. NGUYÊN TẮC DATABASE

- PostgreSQL trên Supabase là database chính.
- Prisma ORM 7.10.1.
- Không sử dụng dữ liệu giả trong chức năng CRUD thực tế.
- Không hardcode ID, role ID hoặc các giá trị lấy từ database.
- Không tự tạo field không tồn tại trong schema.
- Không tự ý thay đổi schema.
- Không sử dụng `prisma db push` thay thế migration.
- Không reset database.
- Không xóa dữ liệu hiện có.
- Chỉ tạo migration khi thực sự cần thiết và phải báo cáo trước khi áp dụng.

## 3. NGUYÊN TẮC CRUD

Mỗi module cần triển khai đầy đủ chức năng phù hợp:

- Create.
- Read.
- Update.
- Delete hoặc Soft Delete nếu nghiệp vụ yêu cầu.

Yêu cầu kỹ thuật:

- Sử dụng Server Actions hoặc Route Handlers phù hợp với kiến trúc hiện tại.
- Validate dữ liệu bằng Zod.
- Kiểm tra Authentication và RBAC phía server.
- Không tin tưởng dữ liệu gửi từ client.
- Xử lý lỗi rõ ràng.
- Sử dụng transaction khi nhiều thao tác database cần đảm bảo tính nhất quán.
- Tránh N+1 queries.
- Chỉ truy vấn những trường cần thiết.
- Sử dụng pagination phía server.
- Hỗ trợ tìm kiếm, lọc và sắp xếp phía server.
- Có loading, empty, error và success states.
- Refresh hoặc cập nhật dữ liệu sau thao tác thành công.

## 4. NGUYÊN TẮC UI/UX

- Giữ phong cách Modern Enterprise Dashboard.
- Sử dụng component hiện có.
- Không tạo lại những component đã tồn tại.
- Responsive Desktop, Tablet và Mobile.
- Hỗ trợ Light Mode và Dark Mode.
- Đồng nhất typography, spacing, colors và button styles.
- Có confirmation dialog với thao tác nguy hiểm.
- Có toast thông báo.
- Không sử dụng alert() hoặc confirm() mặc định của trình duyệt nếu đã có component phù hợp.

## 5. BẢO MẬT

- Không trả về passwordHash hoặc session token.
- Không để lộ DATABASE_URL và Supabase Secret Key.
- Không chỉ ẩn menu để thực hiện phân quyền.
- Kiểm tra quyền tại Server Actions, Route Handlers và các thao tác dữ liệu.
- Không cho phép người dùng tự gửi role hoặc userId để vượt quyền.
- Không ghi thông tin bí mật vào log.

## 6. QUY TRÌNH HOÀN THÀNH

Sau mỗi nhiệm vụ:

1. Kiểm tra TypeScript.
2. Kiểm tra ESLint nếu dự án có cấu hình.
3. Kiểm tra Prisma nếu có thay đổi liên quan.
4. Kiểm tra build.
5. Kiểm tra CRUD thực tế.
6. Báo cáo các file đã tạo và chỉnh sửa.
7. Báo cáo các vấn đề chưa giải quyết.

Không chuyển sang nhiệm vụ tiếp theo nếu nhiệm vụ hiện tại còn lỗi nghiêm trọng.