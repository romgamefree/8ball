# 🎱 8 Ball Billiards Online

Nền tảng bi-a HTML5 hướng tới trải nghiệm chơi online công bằng, nhẹ và dễ mở rộng.

## Định hướng sản phẩm

- Chơi 1v1 online và chơi với AI.
- Không nạp thẻ, không thanh toán, không giao dịch tiền thật.
- Không pay-to-win.
- Điểm và XP chỉ nhận được từ việc chơi.
- Điểm dùng để mở khóa cue, bàn, bóng, avatar và hiệu ứng cosmetic.
- Skin không được thay đổi lực đánh, độ chính xác, spin hoặc vật lý.
- Server xác nhận kết quả trận và phần thưởng; client không được tự cộng điểm.

## Trạng thái hiện tại

- Gameplay Canvas/Phaser đang chạy local trong [assets/src/01phaser.js](./assets/src/01phaser.js).
- Lớp platform nội bộ nằm tại [assets/src/platform.js](./assets/src/platform.js).
- Trang chính nằm tại [index.html](./index.html), nhúng gameplay từ [play.html](./play.html) qua iframe.
- Không mở trực tiếp bằng `file://`: Phaser cần HTTP để tải JSON, bitmap font và audio không bị CORS chặn.
- Chạy local bằng `./serve-local.sh`, sau đó mở `http://127.0.0.1:8000/`.
- Các tích hợp quảng cáo, payment, analytics và publisher SDK bên ngoài đã được loại khỏi gameplay hiện tại; vị trí quảng cáo trong layout chỉ là placeholder.
- Online multiplayer, tài khoản, matchmaking và inventory vẫn là các hạng mục tiếp theo.

## Công nghệ dự kiến

### Client

- HTML5 Canvas và Phaser hiện có.
- WebSocket để nhận/gửi sự kiện trận đấu.
- Client chỉ hiển thị trạng thái do server xác nhận.
- Cache asset tĩnh bằng CDN và trình duyệt.

### Backend

- Node.js + TypeScript.
- WebSocket với `ws` hoặc Socket.IO.
- Redis cho matchmaking, room tạm thời và presence.
- PostgreSQL cho tài khoản, trận đấu, XP, coin và inventory.
- Object storage/CDN cho ảnh skin và asset tĩnh.

## Kiến trúc online

```text
Browser
   │ WebSocket
   ▼
Load Balancer / WebSocket Gateway
   ├── Matchmaking
   ├── Room Service
   ├── Authoritative Game Server
   └── Result/Reward Service
          ├── Redis: room, queue, presence
          └── PostgreSQL: users, matches, inventory
```

Server là nguồn sự thật duy nhất. Người chơi gửi lệnh đánh, không gửi kết quả:

```json
{
  "type": "shot",
  "matchId": "match_123",
  "sequence": 18,
  "angle": 1.42,
  "power": 0.78,
  "spinX": 0.1,
  "spinY": -0.2
}
```

Server kiểm tra đúng lượt, giới hạn thông số, mô phỏng/xác nhận cú đánh rồi phát kết quả cho cả hai người chơi. Cách này giảm băng thông và hạn chế gian lận hơn việc đồng bộ tọa độ bóng liên tục.

## Kế hoạch phát triển

### Phase 1 — Tách gameplay và chuẩn hóa trạng thái

- Tách logic bàn, lượt chơi, cú đánh và kết quả khỏi file bundle hiện tại.
- Định nghĩa `GameState`, `ShotCommand`, `ShotResult` và `MatchResult`.
- Viết test cho vật lý, luật 8-ball và các tình huống foul.

### Phase 2 — Online MVP

- Server WebSocket tối giản.
- Tạo phòng bằng mã.
- 2 người chơi trong một trận.
- Đồng bộ lượt đánh, timeout, disconnect và reconnect.
- Chưa cần đăng nhập hoặc marketplace.

### Phase 3 — Tài khoản và phần thưởng

- Guest account trước, đăng nhập sau.
- XP, level và coin được cộng ở server.
- Inventory cosmetic.
- Lịch sử trận và thống kê cơ bản.

### Phase 4 — Matchmaking và công bằng

- Matchmaking theo khu vực và ping.
- Elo/MMR để ghép người tương đương.
- Rate limit, replay/shot log và phát hiện hành vi bất thường.
- Không cho client tự quyết định vật lý hoặc phần thưởng.

### Phase 5 — Chịu tải lớn

- Tách gateway WebSocket khỏi game room workers.
- Redis Pub/Sub hoặc Streams để điều phối room giữa nhiều instance.
- PostgreSQL connection pooling và read replicas khi cần.
- Autoscaling theo số connection, room đang hoạt động và CPU.
- Load test theo từng mốc: 100, 1.000, 10.000 và 100.000 người online.

## Hệ thống rank và mùa giải

Rank hiển thị và MMR matchmaking được tách riêng:

- MMR ẩn dùng để ghép người chơi có kỹ năng tương đương.
- Rank hiển thị dùng để thể hiện tiến trình và trao thưởng cosmetic.
- Không có vật phẩm hoặc thanh toán nào làm tăng MMR hay lợi thế gameplay.

### Bậc rank dự kiến

| Rank | MMR |
|---|---:|
| Đồng | 0–999 |
| Bạc | 1.000–1.199 |
| Vàng | 1.200–1.399 |
| Bạch Kim | 1.400–1.599 |
| Kim Cương | 1.600–1.799 |
| Cao Thủ | 1.800–1.999 |
| Đại Cao Thủ | 2.000+ |

Mỗi rank có thể chia thành bốn bậc, ví dụ: `Bạc IV → Bạc III → Bạc II → Bạc I → Vàng IV`.

### Tính điểm

- Thắng người có MMR tương đương: khoảng `+20`.
- Thua người có MMR tương đương: khoảng `-20`.
- Thắng người mạnh hơn được cộng nhiều hơn.
- Thua người yếu hơn bị trừ nhiều hơn.
- Người chơi mới có hệ số điều chỉnh cao hơn trong các trận placement.

Server dùng công thức Elo hoặc hệ thống tương đương để tính kết quả. Client không được tự gửi hoặc tự sửa MMR.

### Placement và matchmaking

- Người chơi mới có khoảng 10 trận placement.
- MMR placement có hệ số lớn để nhanh chóng tìm đúng trình độ.
- Matchmaking ưu tiên MMR, khu vực và ping.
- Nếu chờ lâu, server mở rộng khoảng MMR theo từng bước.
- Người chơi mới có dấu hiệu vượt trội sẽ được điều chỉnh MMR nhanh hơn để hạn chế smurf.

### Mùa giải

- Mỗi năm có 2–3 mùa giải.
- Mỗi mùa kéo dài khoảng 4–6 tháng tùy lịch vận hành.
- Cuối mùa dùng reset mềm, không xóa hoàn toàn kỹ năng của người chơi.
- Ví dụ người có MMR 1.800 có thể được đưa về khoảng 1.500–1.600 ở mùa mới.
- Lưu lại rank cao nhất, lịch sử trận và thành tích của từng mùa.
- Phần thưởng mùa giải là skin, avatar, hiệu ứng hoặc danh hiệu cosmetic.
- Mùa mới có thể yêu cầu một số trận placement lại để cập nhật MMR.

### Bảng xếp hạng

- PostgreSQL lưu MMR, rank, season và lịch sử lâu dài.
- Redis Sorted Set dùng cho bảng xếp hạng realtime.
- Chỉ cập nhật người chơi liên quan sau mỗi trận, không tính lại toàn bộ bảng.
- Top ranking có thể cache trong vài giây để giảm tải database.

### Công bằng và chống gian lận

- Server xác nhận thắng/thua, MMR và phần thưởng.
- Mỗi cú đánh có sequence/nonce và được kiểm tra đúng lượt.
- Không cho client tự gửi winner, score hoặc inventory.
- Theo dõi win rate bất thường, farm điểm và nhiều tài khoản guest.
- Rank và phần thưởng không được ảnh hưởng đến lực, spin, độ chính xác hoặc vật lý.

## Chiến lược tối ưu chi phí hạ tầng

- Dùng WebSocket cho sự kiện lượt đánh, không stream vị trí bóng mỗi frame.
- Room chỉ tồn tại khi có người chơi; giải phóng ngay sau trận.
- Redis chỉ giữ dữ liệu tạm thời; dữ liệu lâu dài mới ghi PostgreSQL.
- Gộp batch các event thống kê, không ghi database sau mỗi frame.
- CDN/cache toàn bộ asset tĩnh.
- Dùng một cụm backend stateless trước khi tách thành nhiều service.
- Autoscaling theo tải thực tế, tránh chạy server cố định quá lớn.
- Tách worker realtime và API thông thường để tránh scale lãng phí.
- Log sampling và giới hạn retention; chỉ lưu replay/shot log cần thiết.
- Bắt đầu bằng managed PostgreSQL/Redis nhỏ, chỉ nâng cấp khi có số liệu.

## Mô hình dữ liệu cốt lõi

```text
users
- id
- display_name
- level
- xp
- coins
- rating

matches
- id
- player1_id
- player2_id
- winner_id
- season_id
- mmr_change_player1
- mmr_change_player2
- status
- started_at
- ended_at

rank_history
- user_id
- season_id
- mmr
- rank
- peak_rank
- updated_at

inventory
- user_id
- cosmetic_id
- unlocked_at

match_events
- match_id
- sequence
- event_type
- payload
- created_at
```

## Nguyên tắc chống gian lận

- Server authoritative.
- Mỗi cú đánh có sequence và nonce.
- Kiểm tra lượt, power, angle, spin và thời gian giữa các cú đánh.
- Không tin điểm số, winner hoặc inventory do client gửi.
- Có thể lưu shot log để tái hiện và điều tra trận đáng ngờ.
- Cosmetic không được chứa thông số gameplay.

## Cách chạy bản hiện tại

Mở [index.html](./index.html) trong trình duyệt. Bản hiện tại là bản local; backend online sẽ được bổ sung theo kế hoạch trên.

## Lưu ý bản quyền

Tên, logo, hình ảnh, âm thanh và tài sản của Miniclip/8 Ball Pool không thuộc dự án này. Phiên bản online cần dùng branding và cosmetic tự thiết kế, đồng thời xác minh license của Phaser/p2 và các asset còn lại trước khi phát hành.

## License

License hiện tại của repository cần được xác minh lại với nguồn gốc của gameplay, asset và các thư viện được bundle trước khi công bố thương mại.
