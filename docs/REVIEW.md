# REVIEW – Rà soát cuối theo đặc tả (bước 16)

Ngày rà soát: 25/12/2026. Người rà soát: Claude Opus 5.6 (AI), chưa có người thứ hai xem lại.

## 1. Kết luận

- Ở chế độ Dữ liệu mẫu, ứng dụng đáp ứng cả 16 tính năng và 8 quy tắc nghiệp vụ. Kịch bản demo 5 phút chạy trọn ở 1280 px và 390 px.
- **Chưa chạy với Claude hay Gemini thật**, vì máy không có API key. Phần này mới được kiểm bằng phản hồi giả lập. Cần chạy `pnpm ai:smoke` trước khi dùng AI thật.
- Rà soát tìm ra 9 lỗi và đã sửa hết. Lỗi nặng nhất chỉ xuất hiện khi dùng AI thật: kết quả bị cắt giữa chừng vì phần suy nghĩ của model chiếm hết giới hạn đầu ra.
- 40 câu hỏi lấy ngẫu nhiên, giải lại độc lập: đúng cả 40.
- Trước khi mở công khai cần xử lý ba việc ở mục 6.1: tài khoản demo gọi được AI thật, chưa có trần lượt AI cho toàn hệ thống, dữ liệu mẫu chưa có giáo viên Toán duyệt.

Cách ghi: **Đạt** là đã thấy chạy đúng bằng test hoặc trên ứng dụng; **Đạt một phần** là đúng ở chế độ mẫu, phần còn lại ghi rõ; **Chưa kiểm được** là chưa có điều kiện để thử.

## 2. Bảng đối chiếu

### 2.1 Tính năng (docs/01 §4)

Ảnh `step16-NN` nằm trong [docs/screenshots](screenshots/), mỗi màn hình có bản 1280 và 390. "Demo E2E" là [e2e/tests/demo.spec.ts](../e2e/tests/demo.spec.ts).

| Mã | Kết quả | Bằng chứng |
|---|---|---|
| F01 Tài khoản, demo | Đạt | [app.test.ts](../apps/api/src/app.test.ts) (đăng ký, cookie httpOnly, sai mật khẩu); [demo.test.ts](../apps/api/src/demo.test.ts) (khôi phục dữ liệu); ảnh 01 |
| F02 Hồ sơ học sinh | Đạt | [flow.test.ts](../apps/api/src/tests/flow.test.ts), [attention.test.ts](../packages/core/src/attention.test.ts) (cờ "cần chú ý"); thử trực tiếp: xóa học sinh không để lại dòng mồ côi; ảnh 03 |
| F03 Soạn đề bằng AI | Đạt một phần | Đề mẫu soạn trong 2,6 giây, đúng cơ cấu, hiện tiến độ từng câu (ảnh 06, 07); [mock.test.ts](../packages/ai/src/providers/mock.test.ts), [exam-check.test.ts](../packages/ai/src/exam-check.test.ts). AI thật chưa thử |
| F04 Gợi ý độ khó | Đạt | [difficulty.test.ts](../packages/core/src/difficulty.test.ts) đủ mọi nhánh; khung "Vì sao đề này?" ở ảnh 06 |
| F05 Xem, sửa, in đề | Đạt | [data-table.spec.ts](../e2e/tests/data-table.spec.ts) in đề 10 câu gọn trong 2 trang A4; [questionDraft.test.ts](../apps/web/src/features/exam/questionDraft.test.ts); ảnh 08, 14 |
| F06 Kiểm tra chéo | Đạt một phần | [answers.test.ts](../packages/core/src/answers.test.ts), [rules.test.ts](../apps/api/src/tests/rules.test.ts); Demo E2E bước 5. Với AI thật, câu tự luận nhiều ý có thể bị báo lệch oan (mục 6.2) |
| F07 Chấm nhanh | Đạt | Đề 8 câu: 9 lần chạm và 1 lần lưu (yêu cầu ≤ 10); [causes.test.ts](../apps/web/src/features/grading/causes.test.ts), [mobile-grading.spec.ts](../e2e/tests/mobile-grading.spec.ts); ảnh 09 |
| F08 Phân tích lỗi | Đạt một phần | [mock.test.ts](../packages/ai/src/providers/mock.test.ts), [ai.test.ts](../apps/api/src/tests/ai.test.ts); ảnh 10. AI thật chưa thử |
| F09 Bản đồ lỗ hổng | Đạt | [skill-map.test.ts](../packages/core/src/skill-map.test.ts); ảnh 04, 05 |
| F10 Báo cáo phụ huynh | Đạt một phần | [report-summary.test.ts](../packages/core/src/report-summary.test.ts), [public-privacy.spec.ts](../e2e/tests/public-privacy.spec.ts); ảnh 11, 12. Tin nhắn do AI thật viết chưa thử |
| F11 Ngân hàng câu hỏi | Đạt | [library.test.ts](../apps/api/src/tests/library.test.ts), [composeDraft.test.ts](../apps/web/src/features/bank/composeDraft.test.ts); ảnh 13 |
| F12 Kho lỗi | Đạt | 677 lỗi cho 322 kỹ năng; [library.test.ts](../apps/api/src/tests/library.test.ts), [errorTree.test.ts](../apps/web/src/features/error-library/errorTree.test.ts) |
| F13 Đính kèm đề mẫu | Đạt một phần | [library.test.ts](../apps/api/src/tests/library.test.ts) nhận ảnh, PDF, Word và chặn file sai. Chưa biết AI thật bám mẫu tốt tới đâu |
| F14 Chấm từ ảnh | Đạt một phần | [photoSuggestions.test.ts](../apps/web/src/features/grading/photoSuggestions.test.ts), [library.test.ts](../apps/api/src/tests/library.test.ts) (chỉ đề xuất, không tự lưu). Chưa thử với ảnh vở thật |
| F15 Tổng quan | Đạt | [library.test.ts](../apps/api/src/tests/library.test.ts) (số liệu, tuần theo giờ Việt Nam); ảnh 02 |
| F16 Chế độ AI, Cài đặt | Đạt | [env.test.ts](../apps/api/src/env.test.ts) đủ các trường hợp chọn chế độ; `/api/health` không chứa key |

### 2.2 Quy tắc nghiệp vụ (docs/01 §5)

| Mã | Kết quả | Bằng chứng |
|---|---|---|
| R1 Đề 3–20 câu, 4 phương án | Đạt | Schema trong [packages/shared](../packages/shared/src/schemas/); [rules.test.ts](../apps/api/src/tests/rules.test.ts) |
| R2 Chấm đủ câu và độ vừa sức | Đạt | [rules.test.ts](../apps/api/src/tests/rules.test.ts): thiếu một trong hai → 400, không lưu gì |
| R3 Sửa đề → kiểm tra "đã cũ" | Đạt | [rules.test.ts](../apps/api/src/tests/rules.test.ts); [ai.test.ts](../apps/api/src/tests/ai.test.ts) cho trường hợp sửa trong lúc AI đang giải |
| R4 Chấm lại → phân tích lại | Đạt | [rules.test.ts](../apps/api/src/tests/rules.test.ts), [ai.test.ts](../apps/api/src/tests/ai.test.ts) |
| R5 Chỉ thấy dữ liệu của mình | Đạt | [rules.test.ts](../apps/api/src/tests/rules.test.ts); thử trực tiếp 24 route bằng phiên của gia sư khác: không route nào trả dữ liệu |
| R6 Phiếu công khai không lộ dữ liệu | Đạt | [public-privacy.spec.ts](../e2e/tests/public-privacy.spec.ts), [public-report.test.ts](../packages/core/src/public-report.test.ts) |
| R7 60 lượt AI mỗi giờ | Đạt | [ai.test.ts](../apps/api/src/tests/ai.test.ts), kể cả gọi song song; [unlimited.test.ts](../apps/api/src/tests/unlimited.test.ts). Một lượt soạn tính là 1 dù có thể gọi AI tới 4 lần |
| R8 Kiểm schema, thử lại 1 lần | Đạt | [retry.test.ts](../packages/ai/src/retry.test.ts), [remote.test.ts](../packages/ai/src/providers/remote.test.ts), dùng phản hồi giả lập |

### 2.3 Yêu cầu phi chức năng (docs/01 §7)

| Yêu cầu | Kết quả | Bằng chứng |
|---|---|---|
| Trang đầu < 2 giây | Đạt trên máy này | [production.spec.ts](../e2e/tests/production.spec.ts). Chưa đo trên mạng chậm |
| Chế độ mẫu phản hồi < 300 ms | Đạt | Vào tổng quan 104–250 ms; lưu kết quả kèm phân tích 235–255 ms |
| Dùng tốt từ 360 px, không cuộn ngang | Đạt sau khi sửa | 0 px tràn ở 13 màn hình của kịch bản demo (1280 và 390 px); [data-table.spec.ts](../e2e/tests/data-table.spec.ts) ở 360 px |
| Vùng chạm ≥ 44 px | Đạt sau khi sửa | Đo trên 13 màn hình ở 390 px. Liên kết nằm giữa câu văn (mục "Hoạt động gần đây") cao 42 px, giữ nguyên |
| Bàn phím, trình đọc màn hình, sáng/tối | Đạt một phần | [a11y.spec.ts](../e2e/tests/a11y.spec.ts): không còn lỗi axe mức serious/critical. Chưa thử trình đọc màn hình thật |
| Mật khẩu băm, cookie httpOnly + SameSite | Đạt | Better Auth (scrypt); [app.test.ts](../apps/api/src/app.test.ts) |
| Không gửi email, họ tên học sinh cho AI | Đạt sau khi sửa | [ai.test.ts](../apps/api/src/tests/ai.test.ts), [prompts.test.ts](../packages/ai/src/prompts/prompts.test.ts). Tên mà gia sư tự gõ vào ghi chú hoặc tên đề vẫn được gửi |
| Chạy cục bộ bằng `pnpm dev`, CSDL một file | Đạt | Chạy thử trên bản sao mới của mã nguồn (mục 2.4) |

### 2.4 Định nghĩa hoàn thành (docs/04 §6)

| Mục | Kết quả | Bằng chứng |
|---|---|---|
| Cài và chạy trên máy sạch | Đạt | Chép mã sang thư mục mới, không có `node_modules`, `.env`, CSDL; chạy đúng các lệnh trong README; đăng nhập demo được. Vẫn là cùng một máy, chưa thử máy khác |
| Không có key: kịch bản demo chạy được | Đạt | Demo E2E; ảnh 01–13 |
| Có key: soạn đề bằng Claude hoặc Gemini | **Chưa kiểm được** | Việc chọn chế độ có test; chưa gọi API thật |
| F01–F16 hoạt động, F14 với một provider thật | **Đạt một phần** | Đủ ở chế độ mẫu; F14 với provider thật chưa thử |
| lint, typecheck, test, test:e2e xanh | Đạt | Mục 7 |
| Giao diện "Vở ô li", chế độ tối, 360 px | Đạt | Ảnh `step16-*`, `final-14-tong-quan-toi.png`; [a11y.spec.ts](../e2e/tests/a11y.spec.ts) |
| In A4 không vỡ công thức | Đạt | Xuất PDF rồi kiểm số trang và bảng |
| README có ảnh các trang chính | Đạt | 15 ảnh `final-*.png` |
| PROGRESS.md đủ nhật ký | Đạt | [PROGRESS.md](PROGRESS.md). Riêng bước 0 do người dùng tự điền |

## 3. Lỗi tìm được và đã sửa

| # | Mức | Lỗi | Cách sửa |
|---|---|---|---|
| 1 | Nghiêm trọng (chỉ với AI thật) | Token suy nghĩ của model tính chung vào giới hạn đầu ra. Phân tích, tin nhắn, kiểm tra chéo đặt giới hạn thấp nên kết quả dễ bị cắt và báo sai định dạng. Công tắc "Soạn kỹ" cũng không có tác dụng với Claude | Mỗi tác vụ có mức suy nghĩ riêng và phần dự trữ tương ứng ([llm.ts](../packages/ai/src/providers/llm.ts)) |
| 2 | Cao | Gia sư đã chọn lỗi gợi ý khi chấm nhưng phân tích vẫn nói "chưa đủ thông tin". Lộ ngay ở bước 6 của kịch bản demo | Lỗi đã chọn được coi là nguyên nhân, ở cả dữ liệu mẫu và câu lệnh gửi AI |
| 3 | Cao | Câu có bảng số liệu hiện nguyên dấu gạch của Markdown (8 câu mẫu) | Dựng thành bảng ở mọi nơi hiện đề, kể cả bản in và nền tối ([splitTables.ts](../apps/web/src/components/math/splitTables.ts)) |
| 4 | Trung bình | Màn hình chấm bị cuộn ngang 39 px ở điện thoại khi câu có bảng | Cho cột co lại, bảng cuộn trong khung của nó |
| 5 | Trung bình | Lỗi CSDL khi soạn đề ghi cả giá trị truy vấn ra log, có thể gồm ghi chú về học sinh | Log chỉ còn câu SQL và nguyên nhân |
| 6 | Trung bình | Tên file đính kèm được gửi cho AI, có thể chứa họ tên học sinh | Gửi "file 1", "file 2" thay cho tên |
| 7 | Trung bình | Đăng nhập demo không giới hạn; mỗi lần gọi đều tốn CPU và thêm một phiên | Tối đa 60 lượt mỗi phút cho một địa chỉ ([rateLimit.ts](../apps/api/src/lib/rateLimit.ts)) |
| 8 | Thấp | API thiếu header bảo vệ (`nosniff`, chặn nhúng khung); file chỉ có chữ "WEBP" ở byte 8 được nhận là ảnh | Thêm header; kiểm cả "RIFF" ở đầu file |
| 9 | Thấp | Một số nút và liên kết nhỏ hơn 44 px trên điện thoại (logo, "1 cột/2 cột", tên học sinh, "Tạo tài khoản") | Nới vùng chạm, giữ cỡ chữ |

Các lỗi 2–5, 7, 8 có test được viết trước và chạy ra đỏ rồi mới sửa. Lỗi 1 và 6 có test đi kèm nhưng không ghi lại lần chạy đỏ. Lỗi 9 kiểm bằng số đo trên trình duyệt.

## 4. Bảo mật

| Điểm kiểm | Kết quả |
|---|---|
| API key | Chỉ đọc trong `apps/api/src/env.ts`. Đặt key giả rồi dò mọi phản hồi, log và gói web: không thấy giá trị key |
| Quyền sở hữu (`tutorId`) | 24 route có mã tài nguyên, gọi bằng phiên của gia sư khác: 404, 400 hoặc 422. Chưa đăng nhập: 401 |
| SVG, HTML | SVG được lọc theo danh sách thẻ cho phép trước khi lưu và hiển thị qua thẻ `<img>`. Cả web chỉ có một chỗ chèn HTML, do KaTeX sinh với `trust: false` |
| Upload | Nhận dạng theo byte đầu; ảnh ≤ 5 MB, PDF ≤ 10 trang, tối đa 30 file cho mỗi gia sư. File giả ảnh, file `.exe`, PDF hỏng → 422; 25 MB → 413 |
| Trang phụ huynh | Chỉ trả các trường trong danh sách cho phép; `no-store`, `noindex`; thu hồi có hiệu lực ngay |
| Đăng nhập | Sai mật khẩu 3 lần thì bị chặn tạm (429). Cookie `HttpOnly`, `SameSite=Lax` |
| CSRF, CORS | Biểu mẫu từ trang khác → 403; trình duyệt không cho trang khác gửi JSON kèm cookie |

## 5. Dữ liệu mẫu

Lấy ngẫu nhiên 40 trong 864 câu, giải trước khi xem đáp án: 40/40 khớp. Các phương án nhiễu cũng ra đúng theo lỗi được gắn. Không có câu nào phải sửa. Bốn lớp đều có mặt, gồm cả trắc nghiệm và tự luận.

Mẫu này cho thấy kho câu hỏi khá sạch, nhưng 824 câu còn lại chưa được giải lại ở bước này. Người giải cũng là AI, nên vẫn cần giáo viên Toán duyệt trước khi dùng với học sinh.

<details><summary>Mã 40 câu đã giải</summary>

g8-tl-006, g9-gdt-015, g9-ct-013, g6-stn-009, g8-pyt-005, g6-hp-012, g6-tp-007, g6-dx-004, g7-bc-007, g7-qh-013, g8-tl-004, g6-lt-015, g9-hnon-009, g9-ptq-002, g7-quat-004, g9-hnon-005, g9-hs2-002, g9-hs2-001, g6-dx-008, g9-hpt-015, g6-ch-020, g9-hpt-008, g7-st-014, g9-hcau-008, g6-ch-012, g7-tgc-006, g9-pt2-015, g9-hs2-012, g6-dl-003, g6-lt-007, g8-dt-016, g7-goc-007, g6-dl-008, g7-dt-006, g7-hk-007, g8-xs-002, g9-ts-006, g8-hdt-015, g8-hdt-008, g6-lt-013

</details>

## 6. Hạn chế còn lại

### 6.1 Cần xử lý trước khi mở công khai

- **Chưa thử AI thật.** Chưa biết chất lượng đề, thời gian chờ và chi phí. Điền key vào `.env` rồi chạy `pnpm ai:smoke`, sau đó đi lại kịch bản demo.
- **Tài khoản demo gọi được AI thật** nếu máy chủ có key, và chưa có trần lượt AI cho toàn hệ thống. Người lạ có thể dùng hết hạn mức. Khi trình diễn công khai, đặt `AI_FORCE_MOCK=true`.
- **Dữ liệu mẫu chưa có giáo viên Toán duyệt.** Nên xem trước các câu Khó và câu có hình.

### 6.2 Biết trước khi dùng

- Kiểm tra chéo so đáp án theo chuỗi đã chuẩn hóa. Với câu tự luận nhiều ý, AI viết khác cách trình bày là bị báo lệch; gia sư cần tự đọc.
- Tên học sinh mà gia sư gõ trong ghi chú, yêu cầu soạn đề hoặc tên đề vẫn được gửi cho AI.
- Kỹ năng mới làm đúng ở một đề hiện là "Đang lấp", dù em chưa từng sai. Đặc tả không nêu trường hợp này; đây là quyết định từ bước 3.
- Đang điền form soạn đề mà chuyển tab thì mất phần đã điền.
- Công thức soạn bằng Equation của Word không đọc được từ file `.docx`; nên tải lên PDF hoặc ảnh.
- Mới kiểm trên Chromium. Chưa thử Safari, Firefox và trình đọc màn hình.

Danh sách đầy đủ, gồm cả các điểm nhỏ về kỹ thuật, nằm ở mục "Vấn đề tồn đọng" trong [PROGRESS.md](PROGRESS.md).

## 7. Kết quả kiểm tra sau khi sửa

| Lệnh | Kết quả |
|---|---|
| `pnpm lint`, `pnpm typecheck`, `pnpm build` | Không lỗi |
| `pnpm test` | 78 file, 771 test đạt |
| `pnpm coverage` (`packages/core`) | 99,64% câu lệnh, 97,32% nhánh |
| `pnpm mock:validate` | 864 câu hợp lệ |
| `pnpm test:e2e` | 20/20 test đạt |

## 8. Hướng phát triển

1. Thử với AI thật và đo: tỉ lệ câu sai đáp án, thời gian soạn, chi phí mỗi đề. Dùng kết quả đó để chọn model và mức suy nghĩ cho từng tác vụ.
2. So đáp án bằng công cụ tính toán hoặc một lượt AI đối chiếu, thay cho so chuỗi.
3. Thêm biến tắt tài khoản demo và trần lượt AI cho toàn hệ thống.
4. Cho 3–5 gia sư dùng thử một tháng, xem bản đồ lỗ hổng và báo cáo phụ huynh có được dùng đều không.
5. Lưu nháp form soạn đề; cho học sinh làm bài trên máy.
