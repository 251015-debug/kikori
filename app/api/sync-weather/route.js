import { createClient } from "@/lib/supabase/server";
import { mapWeatherCode } from "@/lib/weather/mapWeatherCode";
import { updateGameRates } from "@/lib/data/gameRates";
import { getEffectiveUsdJpy } from "@/lib/data/gameSettings";

export async function POST() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return Response.json(
      { ok: false, error: "unauthorized" },
      { status: 401 }
    );
  }

  try {
    const { data: admin, error: adminError } = await supabase
      .from("admins")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (adminError) throw adminError;

    if (!admin) {
      return Response.json(
        { ok: false, error: "forbidden" },
        { status: 403 }
      );
    }

    const { data: regions, error: regionsError } = await supabase
      .from("regions")
      .select("code, lat, lon");

    if (regionsError) throw regionsError;

    const rows = [];

    for (const region of regions ?? []) {
      const url = new URL("https://api.open-meteo.com/v1/forecast");
      url.searchParams.set("latitude", String(region.lat));
      url.searchParams.set("longitude", String(region.lon));
      url.searchParams.set("hourly", "weather_code,wind_speed_10m");
      url.searchParams.set("forecast_days", "1");
      url.searchParams.set("timezone", "UTC");

      const response = await fetch(url, {
        cache: "no-store",
        signal: AbortSignal.timeout(15000),
      });

      if (!response.ok) {
        throw new Error(`Open-Meteo returned ${response.status}`);
      }

      const payload = await response.json();
      const times = payload.hourly?.time ?? [];
      const weatherCodes = payload.hourly?.weather_code ?? [];
      const windSpeeds = payload.hourly?.wind_speed_10m ?? [];

      if (
        times.length !== weatherCodes.length ||
        times.length !== windSpeeds.length
      ) {
        throw new Error(`Incomplete weather data for ${region.code}`);
      }

      for (let index = 0; index < times.length; index += 1) {
        rows.push({
          region_code: region.code,
          observed_at: new Date(times[index]).toISOString(),
          weather_type: mapWeatherCode(weatherCodes[index]),
          wind_speed: windSpeeds[index],
          status: "ok",
        });
      }
    }

    if (rows.length > 0) {
      const { error: saveError } = await supabase
        .from("weather_hourly")
        .upsert(rows, {
          onConflict: "region_code,observed_at",
        });

      if (saveError) throw saveError;
    }
    const usdJpy = await getEffectiveUsdJpy(supabase);
    if (usdJpy === null) {
      throw new Error("No exchange rate is available");
    }

    const { error: clearOverridesError } = await supabase
      .from("weather_overrides")
      .delete()
      .not("region_code", "is", null);

    if (clearOverridesError) throw clearOverridesError;

    const updatedRateCount = await updateGameRates(supabase, usdJpy);

    return Response.json({ ok: true, savedCount: rows.length , updatedRateCount });
  } catch (error) {
    console.error("Weather sync failed:", error);

    return Response.json(
      { ok: false, error: "weather_sync_failed" },
      { status: 500 }
    );
  }
}
