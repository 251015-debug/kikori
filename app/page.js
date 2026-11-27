export default function Home() {
  return (
    <main className="min-h-screen bg-amber-50 text-amber-950 p-8 flex flex-col items-center justify-center">
      <h1 className="text-4xl font-bold tracking-tight mb-4 text-emerald-800">
        木こりの森
      </h1>
      <p className="text-lg text-amber-900/80 mb-6">
        みんなで協力して大木を伐採しよう！
      </p>
      <div className="bg-white p-6 rounded-xl shadow-md border border-amber-200 w-full max-w-md text-center">
        <span className="inline-block px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full text-sm font-semibold mb-4">
          Phase 0 動作確認中
        </span>
        <p className="text-sm text-gray-600">
          Tailwind CSS &amp; Jest &amp; Next.js App Router 正常稼働中
        </p>
      </div>
    </main>
  );
}
