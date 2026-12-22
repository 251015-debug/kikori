import { createClient } from "@/lib/supabase/server";
import { updateGameRates } from "@/lib/data/gameRates";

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

    const url = new URL("https://api.frankfurter.dev/v1/latest");
    url.searchParams.set("base", "USD");
    url.searchParams.set("symbols", "JPY");

    const response = await fetch(url, {
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
      throw new Error(`Frankfurter returned ${response.status}`);
    }

    const payload = await response.json();
    const usdJpy = payload.rates?.JPY;
    const rateDate = payload.date;

    if (
      typeof usdJpy !== "number" ||
      !Number.isFinite(usdJpy) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(rateDate ?? "")
    ) {
      throw new Error("Frankfurter response did not include a valid USD/JPY rate");
    }

    const { error: saveError } = await supabase
      .from("fx_daily")
      .upsert(
        {
          rate_date: rateDate,
          usd_jpy: usdJpy,
          status: "ok",
          is_fallback: false,
        },
        { onConflict: "rate_date" }
        
      );
      

    if (saveError) throw saveError;

    const { error: clearOverrideError } = await supabase
      .from("fx_overrides")
      .delete()
      .eq("id", 1);

    if (clearOverrideError) throw clearOverrideError;

    const updatedRateCount = await updateGameRates(supabase, usdJpy);

    return Response.json({ ok: true, rateDate, usdJpy ,updatedRateCount });
  } catch (error) {
    console.error("FX sync failed:", error);

    return Response.json(
      { ok: false, error: "fx_sync_failed" },
      { status: 500 }
    );
  }
}
