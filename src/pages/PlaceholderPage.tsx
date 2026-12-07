type Props = {
  title: string
}

export default function PlaceholderPage({ title }: Props) {
  return (
    <section className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
      <h1 className="mb-2 text-lg font-semibold text-slate-700">{title}</h1>
      <p>Chưa làm. Sẽ được thêm theo lộ trình.</p>
    </section>
  )
}
