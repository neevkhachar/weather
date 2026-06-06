// ─── OpenWeatherMap API Response Interfaces ───

export interface OWMCurrentResponse {
  coord: { lon: number; lat: number };
  weather: { id: number; main: string; description: string; icon: string }[];
  main: {
    temp: number;
    feels_like: number;
    temp_min: number;
    temp_max: number;
    pressure: number;
    humidity: number;
  };
  visibility: number;
  wind: { speed: number; deg: number; gust?: number };
  clouds: { all: number };
  dt: number;
  sys: { country: string; sunrise: number; sunset: number };
  timezone: number;
  name: string;
}

export interface OWMForecastResponse {
  list: OWMForecastItem[];
  city: {
    name: string;
    country: string;
    timezone: number;
  };
}

export interface OWMForecastItem {
  dt: number;
  main: {
    temp: number;
    feels_like: number;
    temp_min: number;
    temp_max: number;
    pressure: number;
    humidity: number;
  };
  weather: { id: number; main: string; description: string; icon: string }[];
  wind: { speed: number; deg: number; gust?: number };
  visibility: number;
  pop: number;
  dt_txt: string;
}

// ─── App-level Interfaces ───

export interface CurrentWeather {
  city: string;
  country: string;
  temperature: number;
  feelsLike: number;
  tempMin: number;
  tempMax: number;
  humidity: number;
  pressure: number;
  windSpeed: number;
  windDeg: number;
  visibility: number;
  cloudiness: number;
  description: string;
  icon: string;
  weatherMain: string;
  sunrise: number;
  sunset: number;
  dt: number;
  timezone: number;
}

export interface DailyForecast {
  date: Date;
  dayName: string;
  avgTemp: number;
  minTemp: number;
  maxTemp: number;
  avgHumidity: number;
  avgWindSpeed: number;
  avgPressure: number;
  icon: string;
  description: string;
  weatherMain: string;
  isExtended: boolean; // true for days 6-7 with no real data
}

export interface ForecastAverages {
  avgTemp: number;
  avgHumidity: number;
  avgWindSpeed: number;
  avgPressure: number;
  days: number;
}

export interface WeatherState {
  currentWeather: CurrentWeather | null;
  forecast: DailyForecast[];
  averages: ForecastAverages | null;
  loading: boolean;
  error: string | null;
  city: string;
}

// ─── Utility Functions ───

export function mapCurrentWeather(res: OWMCurrentResponse): CurrentWeather {
  return {
    city: res.name,
    country: res.sys.country,
    temperature: Math.round(res.main.temp),
    feelsLike: Math.round(res.main.feels_like),
    tempMin: Math.round(res.main.temp_min),
    tempMax: Math.round(res.main.temp_max),
    humidity: res.main.humidity,
    pressure: res.main.pressure,
    windSpeed: res.wind.speed,
    windDeg: res.wind.deg,
    visibility: res.visibility,
    cloudiness: res.clouds.all,
    description: res.weather[0]?.description || '',
    icon: res.weather[0]?.icon || '01d',
    weatherMain: res.weather[0]?.main || '',
    sunrise: res.sys.sunrise,
    sunset: res.sys.sunset,
    dt: res.dt,
    timezone: res.timezone,
  };
}

export function mapForecastToDays(res: OWMForecastResponse): DailyForecast[] {
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  // Group forecast items by date
  const grouped: { [key: string]: OWMForecastItem[] } = {};
  for (const item of res.list) {
    const date = new Date(item.dt * 1000);
    const key = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
    if (!grouped[key]) {
      grouped[key] = [];
    }
    grouped[key].push(item);
  }

  const dailyForecasts: DailyForecast[] = [];

  for (const key of Object.keys(grouped)) {
    const items = grouped[key];
    const date = new Date(items[0].dt * 1000);

    const temps = items.map(i => i.main.temp);
    const humidities = items.map(i => i.main.humidity);
    const winds = items.map(i => i.wind.speed);
    const pressures = items.map(i => i.main.pressure);

    // Find the most common weather icon (midday preferred)
    const middayItem = items.find(i => {
      const h = new Date(i.dt * 1000).getHours();
      return h >= 11 && h <= 15;
    }) || items[Math.floor(items.length / 2)];

    dailyForecasts.push({
      date,
      dayName: dayNames[date.getDay()],
      avgTemp: Math.round(temps.reduce((a, b) => a + b, 0) / temps.length),
      minTemp: Math.round(Math.min(...temps)),
      maxTemp: Math.round(Math.max(...temps)),
      avgHumidity: Math.round(humidities.reduce((a, b) => a + b, 0) / humidities.length),
      avgWindSpeed: Math.round(winds.reduce((a, b) => a + b, 0) / winds.length * 10) / 10,
      avgPressure: Math.round(pressures.reduce((a, b) => a + b, 0) / pressures.length),
      icon: middayItem.weather[0]?.icon || '01d',
      description: middayItem.weather[0]?.description || '',
      weatherMain: middayItem.weather[0]?.main || '',
      isExtended: false,
    });
  }

  // Sort by date
  dailyForecasts.sort((a, b) => a.date.getTime() - b.date.getTime());

  // Pad to 7 days if needed
  while (dailyForecasts.length < 7) {
    const lastDate = dailyForecasts[dailyForecasts.length - 1]?.date || new Date();
    const nextDate = new Date(lastDate);
    nextDate.setDate(nextDate.getDate() + 1);
    dailyForecasts.push({
      date: nextDate,
      dayName: dayNames[nextDate.getDay()],
      avgTemp: 0,
      minTemp: 0,
      maxTemp: 0,
      avgHumidity: 0,
      avgWindSpeed: 0,
      avgPressure: 0,
      icon: '01d',
      description: 'No data',
      weatherMain: 'N/A',
      isExtended: true,
    });
  }

  return dailyForecasts.slice(0, 7);
}

export function calculateAverages(forecasts: DailyForecast[]): ForecastAverages {
  // Calculate averages for next 4 days (excluding today)
  const next4 = forecasts.slice(1, 5).filter(f => !f.isExtended);
  if (next4.length === 0) {
    return { avgTemp: 0, avgHumidity: 0, avgWindSpeed: 0, avgPressure: 0, days: 0 };
  }
  return {
    avgTemp: Math.round(next4.reduce((s, f) => s + f.avgTemp, 0) / next4.length),
    avgHumidity: Math.round(next4.reduce((s, f) => s + f.avgHumidity, 0) / next4.length),
    avgWindSpeed: Math.round(next4.reduce((s, f) => s + f.avgWindSpeed, 0) / next4.length * 10) / 10,
    avgPressure: Math.round(next4.reduce((s, f) => s + f.avgPressure, 0) / next4.length),
    days: next4.length,
  };
}
