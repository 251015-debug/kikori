// src/app/page.jsx
import Link from "next/link";
import { getRegions } from "@/lib/data/regions";
import { getTreesForScenario } from "@/lib/data/trees";
import { getALLWeather } from "@/lib/data/weather";
import BigTree from "@/components/tree/BigTree";

export default async function TopPage() {
  const [regions, trees,weatherByRegion] = await Promise.all([
    getRegions(),
    getTreesForScenario(),
    getALLWeather(),
  ]);

  // Mockの段階では「先頭の木」を応援中の木として大きく表示する
  const focus = trees.find((t) => t.status === "active") ?? trees[0];
  const focusWeather = focus ? weatherByRegion[focus.regionCode] ?? null : null;
  console.log(focus)
  return (
    <main className="mx-auto max-w-3xl p-4">
      <h1 className="text-2xl font-bold">木こりの森</h1>

      {focus ? (
        <section className="mt-6">
          <h2 className="font-semibold">{focus.title}</h2>
          <BigTree tree={focus} weather={focusWeather}/>
        </section>
      ) : (
        <p className="mt-6">次の木を準備中です。</p>
      )}


      <section className="mt-8">
        <h2 className="font-semibold">8地域</h2>
        <ul className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {regions.map((region) => (
            <li key={region.code}>
              <Link href={`/regions/${region.code}`} className="block rounded border p-2">
                {region.name}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}