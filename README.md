<a name="overview"></a>
<img src="docs/readme-hero.svg" width="100%" alt="Weather Forecast · City search · React · Open-Meteo · Vite">

<p align="center"><a href="https://weathersforecaster.netlify.app"><strong>Live demo ↗</strong></a> &nbsp; ✦ &nbsp; <a href="https://sahil-ali-java-portfolio.compassionatehorn32.chatgpt.site"><strong>Portfolio ↗</strong></a> &nbsp; ✦ &nbsp; <a href="https://www.linkedin.com/in/sahilansari0002/"><strong>LinkedIn ↗</strong></a></p>

**Weather Forecast** · Search by city to inspect weather conditions, wind and humidity. The interface also includes unit controls and sunrise and sunset information.

| Explore | What to look for |
| :--- | :--- |
| [`weather.ts`](src/store/weather.ts) | Follow the Open-Meteo request and state updates. |
| [`WeatherUnit.tsx`](src/components/WeatherUnit.tsx) | Inspect the unit controls. |
| [`App.tsx`](src/App.tsx) | Find how results and loading states are presented. |

## Run locally

City search and forecasts use the public [Open-Meteo](https://open-meteo.com/) endpoints. No API key is required for non-commercial use.

```sh
git clone https://github.com/sahilansari0002/weatherforecast.git
cd weatherforecast
npm ci
npm run dev
```

Open the local URL printed by the development server. Use `npm run build` for a production build.

<a href="https://www.linkedin.com/in/sahilansari0002/"><img src="docs/readme-connect.svg" width="100%" alt="Connect with Sahil Ali on LinkedIn"></a>
