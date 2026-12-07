export type Customer = {
  id: string
  name: string      // bắt buộc
  phone: string     // có thể để trống
  address: string   // có thể để trống
  note: string      // ghi chú nội bộ, ví dụ "khách quen, hay mua móc khóa"
}

export type CustomerInput = Omit<Customer, 'id'>
