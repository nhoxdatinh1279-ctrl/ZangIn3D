/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Màu thương hiệu, ước lượng từ logo Zang In 3D. Chỉnh lại khi có mã màu chính xác.
        brand: {
          blue: '#1F5FBF',
          sky: '#3BAEE6',
          pink: '#F08CA8',
        },
        ink: '#0F1F3D',
        paper: '#F4F7FB',
      },
      fontFamily: {
        display: ['Unbounded', 'sans-serif'],
        body: ['"Be Vietnam Pro"', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
