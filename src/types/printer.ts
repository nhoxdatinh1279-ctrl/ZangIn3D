export type Printer = {
  id: string
  name: string            // tên gọi trong shop, ví dụ "P2S số 1"
  model: string           // dòng máy, ví dụ "Bambu Lab P2S"
  power_w: number         // công suất khi in (W)
  purchase_price: number  // giá mua (đồng)
  lifespan_hours: number  // tuổi thọ dự kiến (giờ)
  hours_used: number      // số giờ đã in
  note: string
}
