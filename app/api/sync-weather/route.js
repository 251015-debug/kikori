import { createClient } from "@/lib/supabase/client"
import { mapWeatherCode } from "@/lib/weather/mapWeatherCode";

// export const runtime = "nodejs";
// export const dynamic = "force-dynamic"


export async function POST(){
    const supabase = await createClient()
    const {data: { user } , error: authError } =  await supabase.auth.getUser();
    if(authError || !user){
        return Response.json(
            {ok :false, error: "unauthorized"},
            {status : 401}
        )
    }
    const adminUserId = process.env.ADMIN_USER_ID;

    if(!adminUserId || user.id !== adminUserId){
        return Response.json(
            {ok: false, error: "forbidden"},
            {status : 403}
        )
    }

    try{
        const {data: regions,error: regionsError } = await supabase.from("regions")
                                                                   .select("code,lat, lon");
        if(regionsError) throw regionsError;
        
        let savedCount = 0;
        for(const region of regions){
            const url = new URL("https://api.open-meteo.com/v1/forecast");
            url.searchParams.set("latitude,",region.lat);
            url.searchParams.set("longitude", region.lon);
            url.searchParams.set("hourly","weather_code,wind_speed_10m");
            url.searchParams.set("forecast_days","1");
            url.searchParams.set("timezone","UTC");
            
            const response = await fetch(url,{
                cache: "no-store",
                signal: AbortSignal.timeout(15000),
            });
            if(!response.ok){
                throw new Error(`Open-Meteo returned ${response.status}`)
            }
            const payload = await response.json();
            const times = payload.hourly?.time ?? [];
            const weatherCodes = payload.hourly?.wind_speed_10m ?? [];

            const rows = times.map((time,index) => ({
                region_code : region.code,
                observer_at : new Date(time).toISOString(),
                weather_type :mapWeatherCode(weatherCodes[index]),
                wind_speed: windSpeeds[index],
                status:"ok",
            }))

            if(rows.length === 0) continue;

             const { error: saveError } = await supabase
                .from("weather_hourly")
                .upsert(rows, {
                onConflict: "region_code,observed_at",
                });

            if (saveError) throw saveError;
            savedCount += rows.length;
            }

            return Response.json({ ok: true, savedCount });
        } catch (error) {
            console.error("Weather sync failed:", error);
             return Response.json(
                { ok: false, error: "weather_sync_failed" },
                { status: 500 }
            );
 
        }
                        
}

