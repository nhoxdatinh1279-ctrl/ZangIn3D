const PHONE = '0367203822'

// Footer: logo, hotline và hai mã QR (Zalo, chuyển khoản). Nền chuyển màu chậm, các thẻ QR lơ lửng.
export default function Footer() {
  return (
    <footer className="footer-shimmer relative mt-16 overflow-hidden text-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-[1fr_auto] md:items-center">
        <div className="space-y-5">
          {/* Logo có chữ xanh, đặt trên nền trắng để không chìm vào nền xanh của footer */}
          <div className="inline-block rounded-2xl bg-white p-3 shadow-lg">
            <img src="/logo.png" alt="Zang In 3D" className="h-14 w-auto" />
          </div>
          <p className="max-w-md text-sm leading-relaxed text-white/80">
            In 3D theo yêu cầu, từ mô hình trang trí đến đồ gia dụng. Các loại nhựa PLA, PETG, ABS, TPU và ASA.
          </p>
          <a
            href={`tel:${PHONE}`}
            className="inline-flex items-center gap-2 font-display text-xl text-[#FFC2D1] transition hover:text-white focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-sky/50"
          >
            Hotline {PHONE}
          </a>
        </div>

        <div className="flex flex-wrap justify-center gap-4 sm:gap-6 md:justify-end">
          <QrCard src="/zalo/zalo.jpg" title="Nhắn Zalo" caption="Quét để liên hệ" delay={0} />
          <QrCard src="/zalo/payment.jpg" title="Chuyển khoản" caption="Quét để thanh toán" delay={1} />
        </div>
      </div>

      <div className="border-t border-white/10 py-4 text-center text-xs text-white/50">
        © {new Date().getFullYear()} Zang In 3D
      </div>
    </footer>
  )
}

type QrCardProps = {
  src: string
  title: string
  caption: string
  delay: number  // thứ tự lệch pha để hai thẻ không lơ lửng cùng nhịp
}

function QrCard({ src, title, caption, delay }: QrCardProps) {
  return (
    // Lớp ngoài chạy hiệu ứng lơ lửng, lớp trong nhận hiệu ứng rê chuột. Tách ra để hai hiệu ứng không đè nhau.
    <div className="footer-float" style={{ animationDelay: `${delay * 900}ms` }}>
      <figure className="flex h-full w-40 flex-col rounded-2xl bg-white p-3 text-center text-ink shadow-xl transition duration-300 hover:-translate-y-2 hover:shadow-2xl sm:w-44">
        {/* Khung ảnh cố định chiều cao để hai thẻ QR luôn bằng nhau dù tỷ lệ ảnh khác nhau */}
        <div className="flex h-56 items-center justify-center overflow-hidden rounded-xl bg-slate-50">
          <img src={src} alt={title} loading="lazy" className="max-h-full max-w-full object-contain" />
        </div>
        <figcaption className="mt-3">
          <div className="font-display text-sm">{title}</div>
          <div className="text-xs text-slate-500">{caption}</div>
        </figcaption>
      </figure>
    </div>
  )
}
