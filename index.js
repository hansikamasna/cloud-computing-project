import React, { useState, useEffect } from 'react';
import { Cloud, Wind, Droplets, Search, MapPin, Calendar } from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

export default function WeatherDashboard() {
  const [city, setCity] = useState('London');
  const [searchInput, setSearchInput] = useState('');
  const [currentWeather, setCurrentWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [lastUpdated, setLastUpdated] = useState(null);

  const API_KEY = 'a39dc1790d2619b9ade30eb3bd700782'; // Replace with your OpenWeatherMap API key

  const fetchWeatherData = async (cityName) => {
    setLoading(true);
    setError('');

    try {
      const currentResponse = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${cityName}&appid=${API_KEY}&units=metric`
      );

      if (!currentResponse.ok) {
        throw new Error('City not found');
      }

      const currentData = await currentResponse.json();
      setCurrentWeather(currentData);

      const forecastResponse = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${cityName}&appid=${API_KEY}&units=metric`
      );

      const forecastData = await forecastResponse.json();

      const dailyForecast = forecastData.list
        .filter((item, index) => index % 8 === 0)
        .slice(0, 5);

      const processedForecast = dailyForecast.map((item) => ({
        date: new Date(item.dt * 1000).toLocaleDateString('en-US', {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
        }),
        temp: Math.round(item.main.temp),
        humidity: item.main.humidity,
        wind: item.wind.speed,
        description: item.weather[0].description,
      }));

      setForecast(processedForecast);
      setLastUpdated(new Date());
      setCity(cityName);
    } catch (err) {
      setError(err.message || 'Failed to fetch weather data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeatherData(city);

    const interval = setInterval(() => {
      fetchWeatherData(city);
    }, 300000);

    return () => clearInterval(interval);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchInput.trim()) {
      fetchWeatherData(searchInput.trim());
      setSearchInput('');
    }
  };

  const getWeatherIcon = (temp) => {
    if (temp > 25) return '☀️';
    if (temp > 15) return '⛅';
    if (temp > 5) return '☁️';
    return '❄️';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-400 via-blue-500 to-blue-600 flex items-center justify-center p-6">
      <div className="container max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8 pt-8">
          <h1 className="text-4xl md:text-5xl font-extrabold text-white drop-shadow-lg mb-2 flex items-center justify-center gap-3">
            <Cloud size={48} className="text-blue-200" />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-white to-blue-200">
              Weather Dashboard
            </span>
          </h1>
          <p className="text-blue-100 text-lg">
            Real-time weather data from around the world
          </p>
        </div>

        {/* Search Bar */}
        <div className="mb-8">
          <form onSubmit={handleSearch} className="max-w-2xl mx-auto">
            <div className="relative">
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search for a city..."
                className="w-full px-6 py-4 rounded-full text-lg shadow-lg focus:outline-none focus:ring-4 focus:ring-blue-300 focus:ring-offset-2"
              />
              <button
                type="submit"
                className="absolute right-2 top-2 bg-blue-600 text-white p-2 rounded-full hover:bg-blue-700 focus:ring-2 focus:ring-blue-400 transition"
              >
                <Search size={24} />
              </button>
            </div>
          </form>
        </div>

        {error && (
          <div className="bg-red-500 text-white p-4 rounded-lg mb-6 text-center max-w-2xl mx-auto">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-center text-white text-2xl py-20">
            <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-white border-t-transparent"></div>
            <p className="mt-4">Loading weather data...</p>
          </div>
        ) : currentWeather ? (
          <>
            {/* Current Weather Card */}
            <div className="bg-white rounded-3xl shadow-2xl p-8 mb-8">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <MapPin className="text-blue-600" size={24} />
                  <h2 className="text-3xl font-bold text-gray-800">
                    {currentWeather.name}, {currentWeather.sys.country}
                  </h2>
                </div>
                {lastUpdated && (
                  <div className="text-sm text-gray-500">
                    Last updated: {lastUpdated.toLocaleTimeString()}
                  </div>
                )}
              </div>

              <div className="grid md:grid-cols-2 gap-8">
                {/* Temperature Display */}
                <div className="text-center">
                  <div className="text-8xl mb-4">
                    {getWeatherIcon(currentWeather.main.temp)}
                  </div>
                  <div className="text-6xl font-bold text-gray-800 mb-2">
                    {Math.round(currentWeather.main.temp)}°C
                  </div>
                  <div className="text-xl text-gray-600 capitalize">
                    {currentWeather.weather[0].description}
                  </div>
                  <div className="text-gray-500 mt-2">
                    Feels like {Math.round(currentWeather.main.feels_like)}°C
                  </div>
                </div>

                {/* Weather Details */}
                <div className="space-y-4">
                  <div className="bg-blue-50 rounded-xl p-4 flex items-center gap-4">
                    <Droplets className="text-blue-600" size={32} />
                    <div>
                      <div className="text-sm text-gray-600">Humidity</div>
                      <div className="text-2xl font-bold text-gray-800">
                        {currentWeather.main.humidity}%
                      </div>
                    </div>
                  </div>

                  <div className="bg-blue-50 rounded-xl p-4 flex items-center gap-4">
                    <Wind className="text-blue-600" size={32} />
                    <div>
                      <div className="text-sm text-gray-600">Wind Speed</div>
                      <div className="text-2xl font-bold text-gray-800">
                        {currentWeather.wind.speed} m/s
                      </div>
                    </div>
                  </div>

                  <div className="bg-blue-50 rounded-xl p-4 flex items-center gap-4">
                    <Cloud className="text-blue-600" size={32} />
                    <div>
                      <div className="text-sm text-gray-600">Pressure</div>
                      <div className="text-2xl font-bold text-gray-800">
                        {currentWeather.main.pressure} hPa
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 5-Day Forecast */}
            {forecast.length > 0 && (
              <div className="bg-white rounded-3xl shadow-2xl p-8">
                <div className="flex items-center gap-2 mb-6">
                  <Calendar className="text-blue-600" size={28} />
                  <h3 className="text-2xl font-bold text-gray-800">
                    5-Day Forecast
                  </h3>
                </div>

                {/* Forecast Cards */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
                  {forecast.map((day, index) => (
                    <div
                      key={index}
                      className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-4 text-center hover:scale-105 transition-transform"
                    >
                                           <div className="text-sm font-semibold text-gray-700 mb-2">
                        {day.date}
                      </div>
                      <div className="text-4xl mb-2">{getWeatherIcon(day.temp)}</div>
                      <div className="text-2xl font-bold text-gray-800 mb-1">
                        {day.temp}°C
                      </div>
                      <div className="text-xs text-gray-600 capitalize">
                        {day.description}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Temperature Chart */}
                <div className="mt-8 bg-blue-50 rounded-xl p-6 shadow-inner">
                  <h4 className="text-lg font-semibold text-gray-700 mb-4">
                    Temperature Trend
                  </h4>
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={forecast}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="temp"
                        stroke="#2563eb"
                        strokeWidth={3}
                        name="Temperature (°C)"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </>
        ) : null}
      </div>
    </div>
  );
}