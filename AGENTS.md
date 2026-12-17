# Quy ước PawCare
- Không đọc, in, stage .env. Chỉ stage đường dẫn cụ thể. Giữ nguyên sample-agent.diff và 9 dòng mẫu.
- Tên mới bằng tiếng Anh. Controller nhận HTTP, service kiểm tra nghiệp vụ trong transaction, repository truy cập MySQL. Không tin số tiền hay trạng thái do client cung cấp.
- Dùng LocalDate và pawcare.today mặc định 2026-12-20, tiền nguyên VND. Kiểm tra trạng thái và sức chứa trong cùng giao dịch ghi.
- Trước commit xem git diff --cached --stat. Trước nộp chạy API với MySQL mẫu riêng, kiểm tra giao diện, npm run build, git status và danh sách file theo dõi. Chỉ ghi bằng chứng đã chạy.
