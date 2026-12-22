import { getAdminAuthorization } from "@/lib/auth/admin";
import { getEffectiveUsdJpy } from "@/lib/data/gameSettings";
import { updateGameRates } from "@/lib/data/gameRates";
import { createClient } from "@/lib/supabase/server";

const WEATHER_TYPES = new Set([
  "sunny",
  "cloudy",
  "rain",
  "snow",
  "strong_wind",
]);

function isPositiveFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}

export async function GET() {
  const supabase = await createClient();

  try {
    const authorization = await getAdminAuthorization(supabase);
    if (authorization.error) {
      return Response.json(
        { ok: false, error: authorization.error },
        { status: authorization.status }
      );
    }

    const [
      { data: regions, error: regionsError },
      { data: itemSetting, error: itemSettingError },
      { data: weatherOverrides, error: weatherOverridesError },
      { data: fxOverride, error: fxOverrideError },
      { data: fxDaily, error: fxDailyError },
    ] = await Promise.all([
      supabase.from("regions").select("code, name").order("code"),
      supabase
        .from("app_settings")
        .select("value")
        .eq("key", "item_fixed_damage")
        .maybeSingle(),
      supabase
        .from("weather_overrides")
        .select("region_code, weather_type"),
      supabase.from("fx_overrides").select("usd_jpy").eq("id", 1).maybeSingle(),
      supabase
        .from("fx_daily")
        .select("usd_jpy")
        .not("usd_jpy", "is", null)
        .order("rate_date", { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);

    const queryError =
      regionsError ??
      itemSettingError ??
      weatherOverridesError ??
      fxOverrideError ??
      fxDailyError;
    if (queryError) throw queryError;
    if (!itemSetting) throw new Error("Item damage setting is missing");

    const itemFixedDamage = Number(itemSetting.value);
    if (!isPositiveFiniteNumber(itemFixedDamage)) {
      throw new Error("Item damage setting is invalid");
    }

    const fxRate = fxOverride?.usd_jpy ?? fxDaily?.usd_jpy ?? null;

    return Response.json({
      ok: true,
      regions: regions ?? [],
      itemFixedDamage,
      weatherOverrides: Object.fromEntries(
        (weatherOverrides ?? []).map((row) => [
          row.region_code,
          row.weather_type,
        ])
      ),
      fxRate: fxRate === null ? null : Number(fxRate),
      isFxManual: Boolean(fxOverride),
    });
  } catch (error) {
    console.error("Admin game controls read failed:", error);
    return Response.json(
      { ok: false, error: "settings_read_failed" },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  const supabase = await createClient();
  let settingSaved = false;

  try {
    const authorization = await getAdminAuthorization(supabase);
    if (authorization.error) {
      return Response.json(
        { ok: false, error: authorization.error },
        { status: authorization.status }
      );
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return Response.json(
        { ok: false, error: "invalid_request" },
        { status: 400 }
      );
    }

    if (body?.type === "item_damage") {
      if (!isPositiveFiniteNumber(body.value)) {
        return Response.json(
          { ok: false, error: "invalid_item_damage" },
          { status: 400 }
        );
      }

      const { error } = await supabase.from("app_settings").upsert(
        {
          key: "item_fixed_damage",
          value: String(body.value),
          updated_at: new Date().toISOString(),
        },
        { onConflict: "key" }
      );

      if (error) throw error;
      return Response.json({ ok: true, itemFixedDamage: body.value });
    }

    if (body?.type === "weather") {
      if (
        typeof body.regionCode !== "string" ||
        !WEATHER_TYPES.has(body.weatherType)
      ) {
        return Response.json(
          { ok: false, error: "invalid_weather_setting" },
          { status: 400 }
        );
      }

      const { data: region, error: regionError } = await supabase
        .from("regions")
        .select("code")
        .eq("code", body.regionCode)
        .maybeSingle();

      if (regionError) throw regionError;
      if (!region) {
        return Response.json(
          { ok: false, error: "region_not_found" },
          { status: 404 }
        );
      }

      const { error: saveError } = await supabase
        .from("weather_overrides")
        .upsert(
          {
            region_code: body.regionCode,
            weather_type: body.weatherType,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "region_code" }
        );

      if (saveError) throw saveError;
      settingSaved = true;

      const usdJpy = await getEffectiveUsdJpy(supabase);
      const updatedRateCount =
        usdJpy === null ? 0 : await updateGameRates(supabase, usdJpy);

      return Response.json({
        ok: true,
        weatherType: body.weatherType,
        updatedRateCount,
        ratePending: usdJpy === null,
      });
    }

    if (body?.type === "fx") {
      if (!isPositiveFiniteNumber(body.value)) {
        return Response.json(
          { ok: false, error: "invalid_fx_rate" },
          { status: 400 }
        );
      }

      const { error: saveError } = await supabase
        .from("fx_overrides")
        .upsert(
          { id: 1, usd_jpy: body.value, updated_at: new Date().toISOString() },
          { onConflict: "id" }
        );

      if (saveError) throw saveError;
      settingSaved = true;

      const updatedRateCount = await updateGameRates(supabase, body.value);
      return Response.json({
        ok: true,
        usdJpy: body.value,
        updatedRateCount,
      });
    }

    return Response.json(
      { ok: false, error: "unknown_setting_type" },
      { status: 400 }
    );
  } catch (error) {
    console.error("Admin game control update failed:", error);
    return Response.json(
      {
        ok: false,
        error: settingSaved
          ? "setting_saved_but_rate_update_failed"
          : "setting_update_failed",
        settingSaved,
      },
      { status: 500 }
    );
  }
}
