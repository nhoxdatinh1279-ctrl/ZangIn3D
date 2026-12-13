// Ghi chú về từng loại nhựa, hiện khi rê chuột vào tên nhựa ở trang trưng bày.
// Khóa là tên nhựa viết hoa, khớp với normalizeMaterial. Loại chưa có ghi chú thì chỉ hiện tên.
export const MATERIAL_NOTES: Record<string, string> = {
  PLA: 'PLA là nhựa sinh học, dễ in, ít cong vênh, bề mặt mịn và có nhiều màu. Hợp với mô hình trang trí và đồ để bàn. Không chịu nhiệt tốt, nên tránh để gần nguồn nhiệt hoặc trong xe nắng.',
  'PLA SILK': 'PLA Silk có bề mặt bóng như lụa, ánh kim và màu sắc nổi bật. Độ bền gần như PLA thường, hợp với đồ trang trí muốn nổi bật. Không chịu nhiệt tốt.',
  PETG: 'PETG bền hơn PLA, chịu va đập và độ ẩm tốt, chịu nhiệt cao hơn. Bề mặt bóng và có thể trong suốt. Hợp với hộp đựng và đồ dùng hằng ngày.',
}
