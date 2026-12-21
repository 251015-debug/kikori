import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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

  const adminUserId = process.env.ADMIN_USER_ID;

  if (!adminUserId || user.id !== adminUserId) {
    return Response.json(
      { ok: false, error: "forbidden" },
      { status: 403 }
    );
  }

  try {
    const today = new Date().toISOString().slice(0, 10);
    const url = new URL(`https://api.frankfurter.dev/v1/${today}`);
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

    if (typeof usdJpy !== "number" || !rateDate) {
      throw new Error("Frankfurter response did not include USD/JPY");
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

    return Response.json({ ok: true, rateDate, usdJpy });
  } catch (error) {
    console.error("FX sync failed:", error);

    return Response.json(
      { ok: false, error: "fx_sync_failed" },
      { status: 500 }
    );
  }
}