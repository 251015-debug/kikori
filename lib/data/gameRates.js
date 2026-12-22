import { calculateGaugeRate } from "@/lib/game/calculateGaugeRate";

export async function updateGameRates(supabase, usdJpy) {
  const { data: regions, error: regionsError } = await supabase
    .from("regions")
    .select("code");

  if (regionsError) throw regionsError;
  if (!regions?.length) return 0;

  const { data: weatherOverrides, error: overridesError } = await supabase
    .from("weather_overrides")
    .select("region_code, weather_type")
    .in("region_code", regions.map((region) => region.code));

  if (overridesError) throw overridesError;

  const overrideByRegion = new Map(
    (weatherOverrides ?? []).map((override) => [
      override.region_code,
      override.weather_type,
    ])
  );

  const rateRows = [];

  for (const region of regions ?? []) {
    let weatherType = overrideByRegion.get(region.code);
    if (!weatherType) {
      const { data: weather, error: weatherError } = await supabase
        .from("weather_hourly")
        .select("weather_type")
        .eq("region_code", region.code)
        .not("weather_type", "is", null)
        .order("observed_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (weatherError) throw weatherError;
      weatherType = weather?.weather_type;
    }

    if (!weatherType) continue;

    const { gaugeDamagePerHour } = calculateGaugeRate(
      weatherType,
      Number(usdJpy)
    );

    rateRows.push({
      region_code: region.code,
      gauge_damage_per_hour: gaugeDamagePerHour,
      weather_type: weatherType,
      usd_jpy: Number(usdJpy),
      calculated_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
  }

  if (rateRows.length === 0) {
    return 0;
  }

  const { error: saveError } = await supabase
    .from("game_rates")
    .upsert(rateRows, { onConflict: "region_code" });

  if (saveError) throw saveError;

  return rateRows.length;
}