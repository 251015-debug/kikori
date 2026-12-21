"use client";

import { useState } from "react";

export default function AdminActions() {
  const [updating, setUpdating] = useState("");
  const [weatherMessage, setWeatherMessage] = useState("");
  const [fxMessage, setFxMessage] = useState("");

  async function runUpdate(type) {
    if (updating) return;

    const isWeather = type === "weather";
    const endpoint = isWeather ? "/api/sync-weather" : "/api/sync-fx";

    setUpdating(type);
    if (isWeather) {
      setWeatherMessage("");
    } else {
      setFxMessage("");
    }

    try {
      const response = await fetch(endpoint, { method: "POST" });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error ?? "update_failed");
      }

      if (isWeather) {
        setWeatherMessage(`天気を更新しました（${result.savedCount}件）`);
      } else {
        setFxMessage(`為替を更新しました（${result.rateDate}）`);
      }
    } catch {
      const message = "更新できませんでした。もう一度お試しください。";

      if (isWeather) {
        setWeatherMessage(message);
      } else {
        setFxMessage(message);
      }
    } finally {
      setUpdating("");
    }
  }

  return (
    <section className="grid gap-4 sm:grid-cols-2">
      <div className="space-y-3 rounded-xl border p-5">
        <h2 className="font-bold">天気データ</h2>

        <button
          type="button"
          onClick={() => runUpdate("weather")}
          disabled={updating !== ""}
          className="rounded-lg bg-emerald-700 px-4 py-2 font-semibold text-white disabled:cursor-wait disabled:opacity-60"
        >
          {updating === "weather" ? "天気を更新中…" : "天気を更新"}
        </button>

        {weatherMessage && <p role="status">{weatherMessage}</p>}
      </div>

      <div className="space-y-3 rounded-xl border p-5">
        <h2 className="font-bold">為替データ</h2>

        <button
          type="button"
          onClick={() => runUpdate("fx")}
          disabled={updating !== ""}
          className="rounded-lg bg-emerald-700 px-4 py-2 font-semibold text-white disabled:cursor-wait disabled:opacity-60"
        >
          {updating === "fx" ? "為替を更新中…" : "為替を更新"}
        </button>

        {fxMessage && <p role="status">{fxMessage}</p>}
      </div>
    </section>
  );
}