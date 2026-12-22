"use client";

import { useEffect, useState } from "react";

const WEATHER_OPTIONS = [
  { value: "sunny", label: "晴れ" },
  { value: "cloudy", label: "曇り" },
  { value: "rain", label: "雨" },
  { value: "snow", label: "雪" },
  { value: "strong_wind", label: "強風" },
];

const WEATHER_LABELS = Object.fromEntries(
  WEATHER_OPTIONS.map(({ value, label }) => [value, label])
);

export default function AdminActions() {
  const [settings, setSettings] = useState(null);
  const [itemDamage, setItemDamage] = useState("");
  const [weatherRegion, setWeatherRegion] = useState("");
  const [weatherType, setWeatherType] = useState("sunny");
  const [fxRate, setFxRate] = useState("");
  const [updating, setUpdating] = useState("");
  const [messages, setMessages] = useState({});
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let isCurrent = true;

    async function loadSettings() {
      try {
        const response = await fetch("/api/admin/game-controls");
        const result = await response.json();
        if (!response.ok) throw new Error(result.error ?? "settings_read_failed");
        if (!isCurrent) return;

        setSettings(result);
        setItemDamage(String(result.itemFixedDamage));
        setWeatherRegion(result.regions[0]?.code ?? "");
        setFxRate(result.fxRate === null ? "" : String(result.fxRate));
      } catch {
        if (isCurrent) {
          setLoadError("管理設定を読み込めませんでした。再読み込みしてください。");
        }
      }
    }

    loadSettings();
    return () => {
      isCurrent = false;
    };
  }, []);

  async function runSync(type) {
    if (updating) return;

    const isWeather = type === "weather";
    const endpoint = isWeather ? "/api/sync-weather" : "/api/sync-fx";
    const messageKey = isWeather ? "weatherSync" : "fxSync";

    setUpdating(type);
    setMessages((current) => ({ ...current, [messageKey]: "" }));

    try {
      const response = await fetch(endpoint, { method: "POST" });
      const result = await response.json();

      if (!response.ok) throw new Error(result.error ?? "update_failed");

      if (isWeather) {
        setSettings((current) => ({
          ...current,
          weatherOverrides: {},
        }));
        setMessages((current) => ({
          ...current,
          weatherSync: `天気を更新しました（${result.savedCount}件）。手動設定を解除しました。`,
        }));
      } else {
        setSettings((current) => ({
          ...current,
          fxRate: result.usdJpy,
          isFxManual: false,
        }));
        setFxRate(String(result.usdJpy));
        setMessages((current) => ({
          ...current,
          fxSync: `為替を更新しました（${result.rateDate}）。手動設定を解除しました。`,
        }));
      }
    } catch {
      setMessages((current) => ({
        ...current,
        [messageKey]: "更新できませんでした。もう一度お試しください。",
      }));
    } finally {
      setUpdating("");
    }
  }

  async function saveSetting(type, value, messageKey, successMessage) {
    if (updating) return;

    setUpdating(type);
    setMessages((current) => ({ ...current, [messageKey]: "" }));

    try {
      const response = await fetch("/api/admin/game-controls", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, ...value }),
      });
      const result = await response.json();

      if (!response.ok) {
        if (result.settingSaved) {
          setMessages((current) => ({
            ...current,
            [messageKey]:
              "設定は保存されましたが、ゲームレートの再計算に失敗しました。同期を再実行してください。",
          }));
          return;
        }
        throw new Error(result.error ?? "setting_update_failed");
      }

      if (type === "item_damage") {
        setSettings((current) => ({
          ...current,
          itemFixedDamage: result.itemFixedDamage,
        }));
      } else if (type === "weather") {
        setSettings((current) => ({
          ...current,
          weatherOverrides: {
            ...current.weatherOverrides,
            [weatherRegion]: weatherType,
          },
        }));
      } else if (type === "fx") {
        setSettings((current) => ({
          ...current,
          fxRate: result.usdJpy,
          isFxManual: true,
        }));
      }

      setMessages((current) => ({
        ...current,
        [messageKey]:
          type === "weather" && result.ratePending
            ? `${successMessage} 為替未登録のため、ゲームレートは為替同期後に更新されます。`
            : successMessage,
      }));
    } catch {
      setMessages((current) => ({
        ...current,
        [messageKey]: "設定を保存できませんでした。入力値と権限を確認してください。",
      }));
    } finally {
      setUpdating("");
    }
  }

  async function forceRotateTrees() {
    if (updating) return;

    const confirmed = window.confirm(
      "全地域の進行中の木を現在時刻まで計算し、未達成の木を記録してから新しい木を作成します。自然に達成済みの木は達成記録になります。実行しますか？"
    );
    if (!confirmed) return;

    setUpdating("rotation");
    setMessages((current) => ({ ...current, rotation: "" }));

    try {
      const response = await fetch("/api/admin/rotate-weekly-trees", {
        method: "POST",
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "tree_rotation_failed");

      setMessages((current) => ({
        ...current,
        rotation: `切替完了：達成 ${result.completedTrees}本、未達成 ${result.unfinishedTrees}本、新規作成 ${result.insertedTrees}本`,
      }));
    } catch {
      setMessages((current) => ({
        ...current,
        rotation: "木の切替に失敗しました。状態を確認してから再試行してください。",
      }));
    } finally {
      setUpdating("");
    }
  }

  if (loadError) {
    return <p role="alert">{loadError}</p>;
  }

  if (!settings) {
    return <p role="status">管理設定を読み込み中...</p>;
  }

  const selectedRegion = settings.regions.find(
    (region) => region.code === weatherRegion
  );

  return (
    <div className="space-y-5">
      <section className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-3 rounded-xl border p-5">
          <h2 className="font-bold">天気データ</h2>
          <button
            type="button"
            onClick={() => runSync("weather")}
            disabled={updating !== ""}
            className="rounded-lg bg-emerald-700 px-4 py-2 font-semibold text-white disabled:cursor-wait disabled:opacity-60"
          >
            {updating === "weather" ? "天気を更新中…" : "天気を更新"}
          </button>
          <p className="text-sm text-gray-500">
            為替データ（APIまたは手動設定）が必要です。同期すると地域ごとの手動天気設定を解除します。
          </p>
          {messages.weatherSync && (
            <p role="status">{messages.weatherSync}</p>
          )}
        </div>

        <div className="space-y-3 rounded-xl border p-5">
          <h2 className="font-bold">為替データ</h2>
          <button
            type="button"
            onClick={() => runSync("fx")}
            disabled={updating !== ""}
            className="rounded-lg bg-emerald-700 px-4 py-2 font-semibold text-white disabled:cursor-wait disabled:opacity-60"
          >
            {updating === "fx" ? "為替を更新中…" : "為替を更新"}
          </button>
          <p className="text-sm text-gray-500">
            同期すると手動為替レートを解除します。
          </p>
          {messages.fxSync && <p role="status">{messages.fxSync}</p>}
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-3 rounded-xl border p-5">
          <h2 className="font-bold">アイテム効果</h2>
          <p className="text-sm text-gray-600">
            すべてのアイテム共通の固定ダメージ
          </p>
          <label className="block text-sm">
            減少HP
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={itemDamage}
              onChange={(event) => setItemDamage(event.target.value)}
              className="mt-1 w-full rounded border px-3 py-2"
            />
          </label>
          <button
            type="button"
            onClick={() =>
              saveSetting(
                "item_damage",
                { value: Number(itemDamage) },
                "itemDamage",
                "アイテム効果を保存しました。"
              )
            }
            disabled={updating !== ""}
            className="rounded-lg bg-emerald-700 px-4 py-2 font-semibold text-white disabled:cursor-wait disabled:opacity-60"
          >
            {updating === "item_damage" ? "保存中…" : "効果を保存"}
          </button>
          {messages.itemDamage && (
            <p role="status">{messages.itemDamage}</p>
          )}
        </div>

        <div className="space-y-3 rounded-xl border p-5">
          <h2 className="font-bold">地域の手動天気</h2>
          <label className="block text-sm">
            地域
            <select
              value={weatherRegion}
              onChange={(event) => setWeatherRegion(event.target.value)}
              className="mt-1 w-full rounded border px-3 py-2"
            >
              {settings.regions.map((region) => (
                <option key={region.code} value={region.code}>
                  {region.name}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            天気
            <select
              value={weatherType}
              onChange={(event) => setWeatherType(event.target.value)}
              className="mt-1 w-full rounded border px-3 py-2"
            >
              {WEATHER_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={() =>
              saveSetting(
                "weather",
                { regionCode: weatherRegion, weatherType },
                "weatherOverride",
                `${selectedRegion?.name ?? "地域"}の天気を設定しました。`
              )
            }
            disabled={updating !== "" || !weatherRegion}
            className="rounded-lg bg-emerald-700 px-4 py-2 font-semibold text-white disabled:cursor-wait disabled:opacity-60"
          >
            {updating === "weather" ? "保存中…" : "天気を設定"}
          </button>
          <p className="text-sm text-gray-500">
            {settings.weatherOverrides[weatherRegion]
              ? `現在の手動設定：${WEATHER_LABELS[settings.weatherOverrides[weatherRegion]]}`
              : "手動設定なし"}
            。次の天気同期で解除されます。
          </p>
          {messages.weatherOverride && (
            <p role="status">{messages.weatherOverride}</p>
          )}
        </div>

        <div className="space-y-3 rounded-xl border p-5">
          <h2 className="font-bold">手動為替レート</h2>
          <p className="text-sm text-gray-600">
            現在値：{settings.fxRate ?? "未登録"}
            {settings.isFxManual ? "（手動）" : "（API）"}
          </p>
          <label className="block text-sm">
            USD / JPY
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={fxRate}
              onChange={(event) => setFxRate(event.target.value)}
              className="mt-1 w-full rounded border px-3 py-2"
            />
          </label>
          <button
            type="button"
            onClick={() =>
              saveSetting(
                "fx",
                { value: Number(fxRate) },
                "fxOverride",
                "手動為替レートを保存しました。"
              )
            }
            disabled={updating !== ""}
            className="rounded-lg bg-emerald-700 px-4 py-2 font-semibold text-white disabled:cursor-wait disabled:opacity-60"
          >
            {updating === "fx" ? "保存中…" : "為替を設定"}
          </button>
          <p className="text-sm text-gray-500">
            次の為替同期で解除されます。
          </p>
          {messages.fxOverride && <p role="status">{messages.fxOverride}</p>}
        </div>
      </section>

      <section className="space-y-3 rounded-xl border border-amber-300 bg-amber-50 p-5">
        <h2 className="font-bold">木を強制切替</h2>
        <p className="text-sm text-gray-700">
          全地域の木を現在時刻まで計算し、未達成の木を記録してから新しい木を作成します。新しい木は通常の週次スケジュールに従います。
        </p>
        <button
          type="button"
          onClick={forceRotateTrees}
          disabled={updating !== ""}
          className="rounded-lg bg-amber-700 px-4 py-2 font-semibold text-white disabled:cursor-wait disabled:opacity-60"
        >
          {updating === "rotation" ? "切替中…" : "全地域の木を切替"}
        </button>
        {messages.rotation && <p role="status">{messages.rotation}</p>}
      </section>
    </div>
  );
}
