import { useState } from "react";

function CountrySearch() {
  const [query, setQuery] = useState("");
  const [country, setCountry] = useState(null);
  const [weather, setWeather] = useState(null);
  const [images, setImages] = useState([]);
  const [error, setError] = useState("");

  const handleSearch = async () => {
    try {
      setError("");
      setCountry(null);
      setWeather(null);
      setImages([]);

      // 1- بيانات الدولة
      const res = await fetch(`https://restcountries.com/v3.1/name/${query}`);
      if (!res.ok) throw new Error("الدولة مش موجودة");
      const data = await res.json();
      const selectedCountry = data[0];
      setCountry(selectedCountry);

      // 2- بيانات الطقس (لو في عاصمة)
      if (selectedCountry.capital && selectedCountry.capital[0]) {
        const city = selectedCountry.capital[0];
        const weatherRes = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=YOUR_OPENWEATHER_KEY&units=metric&lang=ar`
        );
        const weatherData = await weatherRes.json();
        if (weatherRes.ok) setWeather(weatherData);
      }

      // 3- صور سياحية من Unsplash (باستخدام المفتاح بتاعك)
      const countryName = selectedCountry.name.common;
      const imgRes = await fetch(
        `https://api.unsplash.com/search/photos?query=${countryName}&client_id=6bd4488cf38ec0dd999eb582527c9ce1&per_page=6`
      );
      const imgData = await imgRes.json();
      if (imgRes.ok) setImages(imgData.results);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">🔎 ابحث عن دولة</h1>
      <div className="flex gap-2 mb-4">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="اكتب اسم الدولة (مثال: Egypt)"
          className="border p-2 flex-grow rounded"
        />
        <button
          onClick={handleSearch}
          className="bg-blue-500 text-white px-4 py-2 rounded"
        >
          بحث
        </button>
      </div>

      {error && <p className="text-red-500">{error}</p>}

      {country && (
        <div className="p-4 border rounded shadow mb-4">
          <h2 className="text-xl font-semibold mb-2">{country.name.common}</h2>
          <p>🌍 العاصمة: {country.capital?.[0] || "غير متوفرة"}</p>
          <p>👥 السكان: {country.population.toLocaleString()}</p>
          <p>💰 العملة: {Object.values(country.currencies || {})[0]?.name}</p>
          <img
            src={country.flags.png}
            alt="علم الدولة"
            className="w-32 mt-2 border"
          />
        </div>
      )}

      {weather && (
        <div className="p-4 border rounded shadow mb-4">
          <h3 className="text-lg font-semibold mb-2">
            🌤️ الطقس في {weather.name}
          </h3>
          <p>درجة الحرارة: {weather.main.temp}°C</p>
          <p>الوصف: {weather.weather[0].description}</p>
          <p>الرطوبة: {weather.main.humidity}%</p>
        </div>
      )}

      {images.length > 0 && (
        <div className="mt-6">
          <h3 className="text-lg font-semibold mb-4">📸 أماكن سياحية</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {images.map((img) => (
              <img
                key={img.id}
                src={img.urls.small}
                alt={img.alt_description}
                className="rounded shadow"
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default CountrySearch;
