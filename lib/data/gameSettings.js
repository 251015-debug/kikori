export async function getItemFixedDamage(supabase) {
  const { data, error } = await supabase
    .from("app_settings")
    .select("value")
    .eq("key", "item_fixed_damage")
    .maybeSingle();

  if (error) throw error;
  if (!data) throw new Error("Item fixed damage setting is missing");

  const damage = Number(data.value);
  if (!Number.isFinite(damage) || damage <= 0) {
    throw new Error("Item fixed damage setting is invalid");
  }

  return damage;
}

export async function getEffectiveUsdJpy(supabase) {
  const { data: override, error: overrideError } = await supabase
    .from("fx_overrides")
    .select("usd_jpy")
    .eq("id", 1)
    .maybeSingle();

  if (overrideError) throw overrideError;
  if (override) {
    const rate = Number(override.usd_jpy);
    if (!Number.isFinite(rate) || rate <= 0) {
      throw new Error("Manual USD/JPY rate is invalid");
    }
    return rate;
  }

  const { data: fxRow, error: fxError } = await supabase
    .from("fx_daily")
    .select("usd_jpy")
    .not("usd_jpy", "is", null)
    .order("rate_date", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (fxError) throw fxError;
  if (!fxRow) return null;

  const rate = Number(fxRow.usd_jpy);
  if (!Number.isFinite(rate) || rate <= 0) {
    throw new Error("USD/JPY rate is invalid");
  }

  return rate;
}
