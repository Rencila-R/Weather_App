const searchForm = document.getElementById('search-form');
const cityInput = document.getElementById('city-input');
const weatherDisplay = document.getElementById('weather-display');
const errorBox = document.getElementById('error-message');

// DOM Output Matrix Elements
const cityName = document.getElementById('city-name');
const weatherDesc = document.getElementById('weather-desc');
const tempValue = document.getElementById('temp-value');
const humidityValue = document.getElementById('humidity-value');
const windValue = document.getElementById('wind-value');

// Handle Form Submit Event
searchForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const city = cityInput.value.trim();
    if (!city) return;

    // Reset previous views
    hideError();
    weatherDisplay.classList.add('hidden');

    try {
        // Step 1: Fetch Coordinates (Latitude & Longitude) for the City Name
        const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
        const geoResponse = await fetch(geoUrl);
       
        if (!geoResponse.ok) {
            throw new Error('Network response failed while locating city.');
        }

        const geoData = await geoResponse.json();

        // Comprehensive Error Handling: Check if city exists in API database
        if (!geoData.results || geoData.results.length === 0) {
            throw new Error('City not found. Please verify the name and try again.');
        }

        // Parsing nested JSON fields
        const { name, latitude, longitude, country } = geoData.results[0];

        // Step 2: Fetch actual weather metrics using parsed coordinates
        const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code`;
        const weatherResponse = await fetch(weatherUrl);

        if (!weatherResponse.ok) {
            throw new Error('Failed to retrieve weather records from database.');
        }

        const weatherData = await weatherResponse.json();

        // Step 3: Render dynamic weather data state
        renderWeatherData(name, country, weatherData.current);

    } catch (error) {
        showError(error.message);
    }
});

// Render processed JSON payload dynamically
function renderWeatherData(city, country, currentData) {
    cityName.textContent = `${city}, ${country}`;
    tempValue.textContent = Math.round(currentData.temperature_2m);
    humidityValue.textContent = `${currentData.relative_humidity_2m}%`;
    windValue.textContent = `${currentData.wind_speed_10m} km/h`;

    // Simple code mapping helper to parse nested conditions
    weatherDesc.textContent = interpretWeatherCode(currentData.weather_code);

    // Smooth UI transition
    weatherDisplay.classList.remove('hidden');
}

// Helper code map architecture for Open-Meteo state codes
function interpretWeatherCode(code) {
    if (code === 0) return 'Clear Sky';
    if (code >= 1 && code <= 3) return 'Mainly Clear / Partly Cloudy';
    if (code >= 45 && code <= 48) return 'Foggy Atmosphere';
    if (code >= 51 && code <= 67) return 'Drizzle / Rain Showers';
    if (code >= 71 && code <= 77) return 'Snow Fall';
    if (code >= 80 && code <= 82) return 'Heavy Rain Showers';
    if (code >= 95 && code <= 99) return 'Thunderstorm Activity';
    return 'Overcast / Cloudy';
}

function showError(message) {
    errorBox.textContent = message;
    errorBox.classList.remove('hidden');
}

function hideError() {
    errorBox.textContent = '';
    errorBox.classList.add('hidden');
}