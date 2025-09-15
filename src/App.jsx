// src/App.jsx
import { useState, useEffect } from "react";
import "./index.css";
import {
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  Legend,
} from "recharts";

function App() {
  const [query, setQuery] = useState("");
  const [country, setCountry] = useState(null);
  const [weather, setWeather] = useState(null);
  const [images, setImages] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const [suggestions, setSuggestions] = useState([]);
  const [timeInfo, setTimeInfo] = useState(null);
  const [history, setHistory] = useState([]);

  // ✅ Sync body class with darkMode
  useEffect(() => {
    document.body.classList.toggle("light-mode", !darkMode);
  }, [darkMode]);

  // ✅ Fetch all countries for suggestions
  useEffect(() => {
    const fetchCountries = async () => {
      try {
        const res = await fetch("https://restcountries.com/v3.1/all");
        if (!res.ok) throw new Error("Failed to load countries list");
        const data = await res.json();
        setSuggestions(data.map((c) => c.name.common));
      } catch (err) {
        console.error(err.message);
      }
    };
    fetchCountries();
  }, []);

  const handleSearch = async (searchQuery = query) => {
    try {
      setError("");
      setCountry(null);
      setWeather(null);
      setImages([]);
      setTimeInfo(null);
      setLoading(true);

      // 1- Country data
      const res = await fetch(
        `https://restcountries.com/v3.1/name/${searchQuery}`
      );
      if (!res.ok) throw new Error("❌ Country not found");
      const data = await res.json();
      const selectedCountry = data[0];
      setCountry(selectedCountry);

      // ✅ Add to history
      setHistory((prev) => [
        ...prev,
        {
          name: selectedCountry.name.common,
          population: selectedCountry.population,
        },
      ]);

      // 2- Weather data
      if (selectedCountry.capital && selectedCountry.capital[0]) {
        const city = selectedCountry.capital[0];
        const weatherRes = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=6bd4488cf38ec0dd999eb582527c9ce1&units=metric&lang=en`
        );
        if (weatherRes.ok) {
          const weatherData = await weatherRes.json();
          setWeather(weatherData);
        } else {
          console.warn("⚠️ Failed to fetch weather");
        }
      }

      // 3- Tourist images from Pixabay
      const countryName = selectedCountry.name.common;
      const imgRes = await fetch(
        `https://pixabay.com/api/?key=52305269-70d710bd37b4791f033f7ad9f&q=${encodeURIComponent(
          countryName
        )}&image_type=photo&per_page=6`
      );
      if (imgRes.ok) {
        const imgData = await imgRes.json();
        setImages(imgData.hits || []);
      } else {
        console.warn("⚠️ Failed to fetch images");
      }

      // 4- Local time info
      if (selectedCountry.timezones && selectedCountry.timezones[0]) {
        const tz = selectedCountry.timezones[0];
        const timeRes = await fetch(
          `https://worldtimeapi.org/api/timezone/${tz}`
        );
        if (timeRes.ok) {
          const timeData = await timeRes.json();
          setTimeInfo(timeData);
        } else {
          console.warn("⚠️ Failed to fetch time info");
        }
      }
    } catch (err) {
      setError(err.message || "Unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  // ✅ تجهيز بيانات الطقس للـ LineChart
  const weatherDataChart = weather
    ? [
        {
          name: weather.name,
          Temperature: weather.main.temp,
          Humidity: weather.main.humidity,
        },
      ]
    : [];

  return (
    <div className={darkMode ? "app dark" : "app light"}>
      <header>
        <h1>🔎 Country Search</h1>
        <button className="toggle-btn" onClick={() => setDarkMode(!darkMode)}>
          {darkMode ? "☀️" : "🌙"}
        </button>
      </header>

      {/* ✅ Search */}
      <div className="search-container">
        <div className="search-box">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type country name (e.g. Egypt)"
          />
          <button onClick={() => handleSearch()}>Search</button>

          {query.length > 1 && (
            <ul className="suggestions">
              {suggestions
                .filter((name) =>
                  name.toLowerCase().startsWith(query.toLowerCase())
                )
                .slice(0, 6)
                .map((name) => (
                  <li
                    key={name}
                    onClick={() => {
                      setQuery(name);
                      handleSearch(name);
                    }}
                  >
                    {name}
                  </li>
                ))}
            </ul>
          )}
        </div>
      </div>

      {loading && <p>⏳ Loading...</p>}
      {error && <p className="error">{error}</p>}

      {country && (
        <div className="card">
          <h2>{country.name.common}</h2>
          <p>🌍 Capital: {country.capital?.[0] || "N/A"} </p>
          <p>👥 Population: {country.population.toLocaleString()}</p>
          <p>
            💰 Currency:{" "}
            {Object.values(country.currencies || {})[0]?.name || "N/A"}
          </p>
          <p>
            🗣️ Languages:{" "}
            {country.languages
              ? Object.values(country.languages).join(", ")
              : "N/A"}
          </p>
          <p>🕒 Timezone: {country.timezones?.[0] || "N/A"}</p>
          <img src={country.flags.png} alt="Country flag" className="flag" />

          {country.latlng && (
            <iframe
              title="map"
              src={`https://www.google.com/maps?q=${country.latlng[0]},${country.latlng[1]}&z=5&output=embed`}
              width="100%"
              height="250"
              style={{ border: 0, marginTop: "10px", borderRadius: "8px" }}
              allowFullScreen
            ></iframe>
          )}
        </div>
      )}

      {timeInfo && (
        <div className="card">
          <h3>🕒 Local Time</h3>
          <p>
            📅 Date: {new Date(timeInfo.datetime).toLocaleDateString("en-US")}
          </p>
          <p>
            ⌚ Time: {new Date(timeInfo.datetime).toLocaleTimeString("en-US")}
          </p>
        </div>
      )}

      {weather && (
        <div className="card">
          <h3>🌤️ Weather in {weather.name}</h3>
          <p>Temperature: {weather.main.temp}°C</p>
          <p>Description: {weather.weather[0].description}</p>
          <p>Humidity: {weather.main.humidity}%</p>
          <p>
            🕒 Last update:{" "}
            {new Date(weather.dt * 1000).toLocaleString("en-US")}
          </p>

          {/* ✅ Weather Chart */}
          <LineChart width={350} height={200} data={weatherDataChart}>
            <Line type="monotone" dataKey="Temperature" stroke="#8884d8" />
            <Line type="monotone" dataKey="Humidity" stroke="#82ca9d" />
            <CartesianGrid stroke="#ccc" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
          </LineChart>
        </div>
      )}

      {images.length > 0 && (
        <div className="card">
          <h3>📸 Tourist Places</h3>
          <div className="images-grid">
            {images.map((img) => (
              <img key={img.id} src={img.webformatURL} alt={img.tags} />
            ))}
          </div>
        </div>
      )}

      {history.length > 1 && (
        <div className="card">
          <h3>📊 Population Comparison</h3>
          <BarChart width={400} height={250} data={history}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="population" fill="#82ca9d" />
          </BarChart>
        </div>
      )}
    </div>
  );
}

export default App;
