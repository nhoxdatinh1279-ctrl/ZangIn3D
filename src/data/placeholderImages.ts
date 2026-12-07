// Ảnh minh họa tạo trong code để test thư viện ảnh. Khi có ảnh thật, thay bằng đường dẫn ảnh.
const svgDataUrl = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`

// Ảnh thực tế giả: nền màu, một vòng tròn, ghi tên và số thứ tự.
export function placeholderPhoto(name: string, index: number, total: number, tint: string): string {
  return svgDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800">
  <rect width="800" height="800" fill="${tint}"/>
  <circle cx="400" cy="360" r="${140 + index * 25}" fill="#FFFFFF" opacity="0.75"/>
  <text x="400" y="600" font-family="Arial" font-size="44" text-anchor="middle" fill="#0F1F3D">${name}</text>
  <text x="400" y="660" font-family="Arial" font-size="32" text-anchor="middle" fill="#0F1F3D">Ảnh thực tế ${index + 1}/${total}</text>
</svg>`)
}

// Ảnh 3D giả: khung dây xoay theo góc khác nhau để thấy rõ đã chuyển ảnh.
export function placeholderRender(name: string, index: number, total: number): string {
  const angle = index * 40
  return svgDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800">
  <rect width="800" height="800" fill="#EEF4FF"/>
  <g transform="rotate(${angle} 400 400)" fill="none" stroke="#1F5FBF" stroke-width="5" stroke-linejoin="round">
    <polygon points="280,320 400,250 520,320 400,390"/>
    <polygon points="280,320 280,460 400,530 400,390"/>
    <polygon points="520,320 520,460 400,530 400,390"/>
  </g>
  <text x="400" y="640" font-family="Arial" font-size="44" text-anchor="middle" fill="#1F5FBF">${name}</text>
  <text x="400" y="700" font-family="Arial" font-size="32" text-anchor="middle" fill="#1F5FBF">Mô hình 3D ${index + 1}/${total}</text>
</svg>`)
}
