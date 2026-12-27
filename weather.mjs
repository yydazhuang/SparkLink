// Only explicit place searches or rounded coordinates go to Open-Meteo.
const variables =
  "temperature_2m,apparent_temperature,relative_humidity_2m,is_day,weather_code,precipitation,rain,showers,snowfall,snow_depth,wind_speed_10m,wind_direction_10m,cloud_cover";
async function requestSky(url, query) {
  const remote = new URL(url);
  remote.search = new URLSearchParams(query);
  const response = await fetch(remote, {
    redirect: "error",
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw Error("weather-unavailable");
  return response.json();
}
export async function searchPlaces({ name, locale }) {
  if (typeof name !== "string" || name.trim().length < 2 || name.length > 90)
    throw Error("invalid-place");
  const language =
    { "zh-CN": "zh", "zh-TW": "zh", ja: "ja", ko: "ko", es: "es", fr: "fr" }[
      locale
    ] || "en";
  const result = await requestSky(
    "https://geocoding-api.open-meteo.com/v1/search",
    { name: name.trim(), count: 8, language },
  );
  return (result.results || []).map((p) => ({
    name: [...new Set([p.name, p.admin1, p.country].filter(Boolean))].join(
      " · ",
    ),
    lat: +p.latitude.toFixed(2),
    lon: +p.longitude.toFixed(2),
  }));
}
export async function getWeather({ lat, lon }) {
  if (
    !Number.isFinite(lat) ||
    Math.abs(lat) > 90 ||
    !Number.isFinite(lon) ||
    Math.abs(lon) > 180
  )
    throw Error("invalid-place");
  const result = await requestSky("https://api.open-meteo.com/v1/forecast", {
    latitude: lat.toFixed(2),
    longitude: lon.toFixed(2),
    current: variables,
    hourly: "temperature_2m,weather_code,is_day",
    wind_speed_unit: "ms",
    timezone: "auto",
    forecast_days: 2,
  });
  if (
    !Number.isFinite(result.current?.weather_code) ||
    !Number.isFinite(result.current?.temperature_2m)
  )
    throw Error("weather-unavailable");
  // Both timestamps use the selected city's local time. Include tomorrow at midnight.
  const hours = [];
  const h = result.hourly;
  for (let i = 0; i < (h?.time?.length || 0) && hours.length < 5; i++) {
    if (
      h.time[i] <= result.current.time ||
      !Number.isFinite(h.temperature_2m[i])
    )
      continue;
    hours.push({
      time: h.time[i],
      temp: h.temperature_2m[i],
      code: h.weather_code[i],
      day: h.is_day[i],
    });
  }
  return { current: result.current, zone: result.timezone, hours };
}
