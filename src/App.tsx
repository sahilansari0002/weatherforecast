import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Star,
  RefreshCw,
  Sun,
  Cloud,
  CloudRain,
  Wind,
  Droplets,
  Sunrise,
  Sunset,
  CloudLightning,
  Moon,
  Snowflake,
  Gauge,
} from 'lucide-react';
import { Navbar } from './components/Navbar';
import { TeamPage } from './components/TeamPage';
import { ContactPage } from './components/ContactPage';
import { WeatherUnit } from './components/WeatherUnit';
import { useWeatherStore } from './store/weather';
import { getWindDirection } from './lib/utils';

function SymbolIcon({ icon }: { icon: string }) {
  const Icon =
    icon === '01n'
      ? Moon
      : {
          '01': Sun,
          '09': CloudRain,
          '10': CloudRain,
          '11': CloudLightning,
          '13': Snowflake,
        }[icon.slice(0, 2)] || Cloud;
  return <Icon aria-hidden size="1em" />;
}
function WeatherContent() {
  const {
    weather: w,
    fetchWeather,
    loading,
    error,
    convertTemp,
    unit,
  } = useWeatherStore();
  const [saved, setSaved] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('weather.saved') || '[]');
    } catch {
      return [];
    }
  });
  const current = w ? [w.name, w.sys.country].filter(Boolean).join(', ') : '';
  const pinned = saved.includes(current);
  function toggleSaved() {
    const next = pinned
      ? saved.filter((c) => c !== current)
      : [current, ...saved];
    setSaved(next);
    try {
      localStorage.setItem('weather.saved', JSON.stringify(next));
    } catch {}
  }
  const [query, setQuery] = useState('');
  const [recent, setRecent] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('weather.recent') || '[]');
    } catch {
      return [];
    }
  });
  useEffect(() => {
    if (!w) return;
    const city = [w.name, w.sys.country].filter(Boolean).join(', ');
    setRecent((old) => [city, ...old.filter((c) => c !== city)].slice(0, 4));
  }, [w]);
  useEffect(() => {
    try {
      localStorage.setItem('weather.recent', JSON.stringify(recent));
    } catch {}
  }, [recent]);
  const time = (dt: number) =>
    dt == null
      ? '—'
      : new Date(dt * 1000).toLocaleTimeString('en-US', {
          timeZone: w?.timezone,
          hour: 'numeric',
          minute: '2-digit',
        });
  const temp = (n: number) => Math.round(convertTemp(n)) + '°';
  const find = (city: string) => {
    if (city.trim() && !loading) {
      setQuery(city.trim());
      fetchWeather(city.trim());
    }
  };
  return (
    <main className="station">
      <div className="controls">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            find(query);
          }}
        >
          <Search />
          <input
            aria-label="City"
            placeholder="Search a city"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button disabled={loading || !query.trim()}>
            {loading ? 'Finding…' : 'Search'}
          </button>
        </form>
        <WeatherUnit />
      </div>
      <div className="cities">
        <small>{recent.length ? 'RECENT' : 'TRY'}</small>
        {(recent.length
          ? recent
          : ['Akola', 'Hyderabad', 'Mumbai', 'Dubai']
        ).map((c) => (
          <button key={c} disabled={loading} onClick={() => find(c)}>
            {c}
          </button>
        ))}
        {recent.length > 0 && (
          <button onClick={() => setRecent([])}>Clear</button>
        )}
      </div>
      {saved.length > 0 && (
        <div className="cities pins">
          <small>SAVED</small>
          {saved.map((city) => (
            <button key={city} disabled={loading} onClick={() => find(city)}>
              {city}
            </button>
          ))}
        </div>
      )}
      {error && (
        <p
          role="alert"
          className="bg-rose-100 text-rose-950 p-4 rounded-xl mb-4"
        >
          {error}. Check the city and try again.
        </p>
      )}
      <section
        className={'vista ' + (w?.condition.icon.endsWith('n') ? 'night' : '')}
        aria-live="polite"
      >
        <svg
          viewBox="0 0 1200 440"
          preserveAspectRatio="xMidYMax slice"
          aria-hidden="true"
        >
          <circle cx="855" cy="184" r="101" fill="#fff6bd" />
          <path
            fill="#d59885"
            d="M0 330L365 140 550 280 742 185 880 260 1050 121 1200 242V440H0"
          />
          <path
            fill="#906e83"
            d="M0 200L310 270 510 190 801 338 1020 224 1200 143V440H0"
          />
          <path
            fill="#41496d"
            d="M0 145L370 220 645 365 981 300 1200 214V440H0"
          />
          <path
            fill="#152f4b"
            d="M0 244L440 312 725 417 1040 340 1200 294V440H0"
          />
          {Array.from({ length: 38 }, (_, i) => (
            <path
              key={i}
              fill="#10233c"
              transform={
                'translate(' +
                i * 34 +
                ' ' +
                (430 - Math.abs(i - 22) * 6) +
                ') scale(' +
                (0.7 + Math.sin(i * 41) * 0.45) +
                ')'
              }
              d="M0 50V-15H-18L-8 -37H-14L0 -72 14 -37H8L18 -15H4V50Z"
            />
          ))}
        </svg>
        <div key={w?.dt} className="reading">
          {w ? (
            <>
              <p>
                {w.name}, {w.sys.country} · {time(w.dt)} local
              </p>
              <h1>
                {temp(w.main.temp)}
                {unit === 'celsius' ? 'C' : 'F'}{' '}
                <SymbolIcon icon={w.condition.icon} />
              </h1>
              <p className="capitalize">
                {w.condition.description} · Feels like {temp(w.main.feels_like)}
              </p>
              <span>
                Low {temp(w.main.temp_min)} / High {temp(w.main.temp_max)}
              </span>
            </>
          ) : (
            <>
              <p>LOCAL WEATHER</p>
              <h1>
                How’s the sky
                <br />
                today?
              </h1>
              <span>
                Pick a city for current conditions and the next 24 hours.
              </span>
            </>
          )}
        </div>
      </section>
      {w && (
        <>
          <div className="weather-actions">
            <button aria-pressed={pinned} onClick={toggleSaved}>
              <Star fill={pinned ? 'currentColor' : 'none'} size={18} />
              {pinned ? 'Saved' : 'Save city'}
            </button>
            <button disabled={loading} onClick={() => find(current)}>
              <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
              Refresh
            </button>
          </div>
          <div className="metrics">
            {[
              [
                Wind,
                'Wind',
                w.wind.speed + ' m/s ' + getWindDirection(w.wind.deg),
              ],
              [Droplets, 'Humidity', w.main.humidity + '%'],
              [Gauge, 'Pressure', w.main.pressure + ' hPa'],
              [Sunrise, 'Sunrise', time(w.sys.sunrise)],
              [Sunset, 'Sunset', time(w.sys.sunset)],
            ].map(([Icon, label, value]: any) => (
              <div key={label}>
                <Icon />
                <span>{label}</span>
                <strong>{value}</strong>
              </div>
            ))}
          </div>
          <h2 className="text-xl font-bold">
            Next 24 hours · every 3 hours, local time
          </h2>
          <div className="hours">
            {w.slots.length
              ? w.slots.map((s) => (
                  <div key={s.dt}>
                    <span>{time(s.dt)}</span>
                    <SymbolIcon icon={s.icon} />
                    <strong>{temp(s.temp)}</strong>
                    <small>{s.description}</small>
                    <small>{s.rain == null ? '' : s.rain + '% rain'}</small>
                  </div>
                ))
              : 'Hourly outlook unavailable.'}
          </div>
          <section className="week">
            <h2 className="text-xl font-bold">7-day forecast</h2>
            {w.week.map((d, i) => (
              <div
                key={d.dt}
                className="day"
                style={{ animationDelay: i * 45 + 'ms' }}
              >
                <strong>
                  {i
                    ? new Date(d.dt * 1000).toLocaleDateString('en-US', {
                        timeZone: w.timezone,
                        weekday: 'short',
                      })
                    : 'Today'}
                </strong>
                <span>
                  <SymbolIcon icon={d.icon} />
                  <span>{d.description}</span>
                </span>
                <span>
                  <Droplets size={16} />
                  {d.rain == null ? '—' : d.rain + '%'}
                </span>
                <small>UV {d.uv ?? '—'}</small>
                <b>
                  {temp(d.high)}{' '}
                  <span className="font-normal text-slate-300">
                    / {temp(d.low)}
                  </span>
                </b>
              </div>
            ))}
          </section>
        </>
      )}
      <footer className="py-6 text-sm text-slate-300">
        Weather data by{' '}
        <a className="underline" href="https://open-meteo.com/">
          Open-Meteo
        </a>{' '}
        · City data by GeoNames
      </footer>
    </main>
  );
}
function App() {
  const [currentPage, setCurrentPage] = useState(() => {
    const page = window.location.pathname.split('/')[1];
    return ['team','contact'].includes(page) ? page : 'weather';
  });

  return (
    <div className="sky min-h-screen">
      <Navbar onPageChange={setCurrentPage} currentPage={currentPage} />

      <AnimatePresence mode="wait">
        {currentPage === 'weather' && (
          <motion.div
            key="weather"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <WeatherContent />
          </motion.div>
        )}

        {currentPage === 'team' && (
          <motion.div
            key="team"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <TeamPage />
          </motion.div>
        )}

        {currentPage === 'contact' && (
          <motion.div
            key="contact"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <ContactPage />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
