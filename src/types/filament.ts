export type Spool = {
  id: string
  brand: string
  material: string
  color: string               // mã màu hex, ví dụ #1F5FBF
  color_name?: string         // tên màu, ví dụ "Xanh dương". Trống thì chỉ hiện mã hex
  net_weight_g: number
  remaining_g: number
  purchase_price: number
  spool_count?: number        // số cuộn đã mua của dòng nhựa này (tăng khi Reload)
  used_count?: number         // số cuộn đã dùng hết (tăng khi Hết nhựa)
}
