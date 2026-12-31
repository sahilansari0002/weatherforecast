import { create } from 'zustand';
import axios from 'axios';

function conditions(code: number, day: number) {
  const [icon, description] =
    code === 0
      ? ['01', 'Clear sky']
      : code === 1
        ? ['02', 'Mostly clear']
        : code === 2
          ? ['03', 'Partly cloudy']
          : code === 3
            ? ['04', 'Overcast']
            : code <= 48
              ? ['50', 'Fog']
              : code <= 57
                ? ['09', 'Drizzle']
                : code <= 67
                  ? ['10', 'Rain']
                  : code <= 77
                    ? ['13', 'Snow']
                    : code <= 82
                      ? ['09', 'Rain showers']
                      : code <= 86
                        ? ['13', 'Snow showers']
                        : ['11', 'Thunderstorms'];
  return { icon: icon + (day ? 'd' : 'n'), description };
}

async function forecast(query: string) {
  const [name, country] = query.split(',').map((s) => s.trim());
  const result = await axios.get(
    'https://geocoding-api.open-meteo.com/v1/search',
    {
      timeout: 12000,
      params: {
        name,
        count: 10,
        countryCode: country?.length === 2 ? country.toUpperCase() : undefined,
      },
    },
  );
  const city = result.data.results?.find(
    (c: { country: string; country_code: string; admin1: string }) =>
      !country ||
      [c.country, c.country_code, c.admin1].some(
        (v) => v?.toLowerCase() === country.toLowerCase(),
      ),
  );
  if (!city) return null;
  const { data } = await axios.get('https://api.open-meteo.com/v1/forecast', {
    timeout: 12000,
    params: {
      latitude: city.latitude,
      longitude: city.longitude,
      timezone: 'auto',
      forecast_days: 7,
      timeformat: 'unixtime',
      wind_speed_unit: 'ms',
      current:
        'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,surface_pressure,wind_speed_10m,wind_direction_10m',
      hourly: 'temperature_2m,weather_code,is_day,precipitation_probability',
      daily:
        'sunrise,sunset,temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code,uv_index_max',
    },
  });
  const { current: c, daily: d, hourly: h } = data;
  const slots = h.time
    .map((dt: number, i: number) => ({
      dt,
      temp: h.temperature_2m[i],
      rain: h.precipitation_probability[i],
      ...conditions(h.weather_code[i], h.is_day[i]),
    }))
    .filter((slot: { dt: number }) => slot.dt > c.time)
    .filter((_: unknown, i: number) => i % 3 === 0)
    .slice(0, 8) as Array<{
    dt: number;
    rain: number | null;
    temp: number;
    description: string;
    icon: string;
  }>;
  return {
    name: city.name,
    timezone: data.timezone,
    dt: c.time,
    slots,
    week: (d.time as number[]).map((dt, i) => ({
      dt,
      low: d.temperature_2m_min[i] as number,
      high: d.temperature_2m_max[i] as number,
      rain: d.precipitation_probability_max[i] as number | null,
      uv: d.uv_index_max[i] as number | null,
      ...conditions(d.weather_code[i], 1),
    })),
    condition: conditions(c.weather_code, c.is_day),
    main: {
      temp: c.temperature_2m,
      feels_like: c.apparent_temperature,
      humidity: c.relative_humidity_2m,
      pressure: c.surface_pressure,
      temp_min: d.temperature_2m_min[0],
      temp_max: d.temperature_2m_max[0],
    },
    sys: {
      country: city.country_code,
      sunrise: d.sunrise[0],
      sunset: d.sunset[0],
    },
    wind: { speed: c.wind_speed_10m, deg: c.wind_direction_10m },
  };
}

interface WeatherState {
  weather: Awaited<ReturnType<typeof forecast>>;
  loading: boolean;
  error: string | null;
  unit: 'celsius' | 'fahrenheit';
  fetchWeather: (query: string) => Promise<void>;
  setUnit: (unit: 'celsius' | 'fahrenheit') => void;
  convertTemp: (temp: number) => number;
}
export const useWeatherStore = create<WeatherState>((set, get) => ({
  weather: null,
  loading: false,
  error: null,
  unit: 'celsius',
  setUnit: (unit) => set({ unit }),
  convertTemp: (temp) =>
    get().unit === 'fahrenheit' ? (temp * 9) / 5 + 32 : temp,
  fetchWeather: async (query) => {
    set({ loading: true, error: null });
    try {
      const weather = await forecast(query);
      set({
        weather,
        error: weather ? null : 'No matching city found',
        loading: false,
      });
    } catch {
      set({
        error: 'Weather service unavailable',
        loading: false,
        weather: null,
      });
    }
  },
}));
