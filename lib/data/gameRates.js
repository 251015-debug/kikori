import { calculateGaugeRate } from "@/lib/game/calculateGaugeRate";

export async function updateGameRates(supabase, usdJpy) {
  const { data: regions, error: regionsError } = await supabase
    .from("regions")
    .select("code");

  if (regionsError) throw regionsError;

  const rateRows = [];

  for (const region of regions ?? []) {
    const { data: weather, error: weatherError } = await supabase
      .from("weather_hourly")
      .select("weather_type")
      .eq("region_code", region.code)
      .not("weather_type", "is", null)
      .order("observed_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (weatherError) throw weatherError;
    if (!weather?.weather_type) continue;

    const { gaugeDamagePerHour } = calculateGaugeRate(
      weather.weather_type,
      Number(usdJpy)
    );

    rateRows.push({
      region_code: region.code,
      gauge_damage_per_hour: gaugeDamagePerHour,
      weather_type: weather.weather_type,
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