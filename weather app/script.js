const API_KEY = '3bcc83e7a3574483b2f34a15f408b2b7';

// DOM Elements
const searchInput = document.querySelector('.search-input');
const searchIcon = document.querySelector('.search-icon');
const locationText = document.querySelector('.location');
const currentTemp = document.querySelector('.hero h1');
const currentDesc = document.querySelector('.hero p');
const metricsCards = document.querySelectorAll('.card h3');
const sidebar = document.querySelector('.sidebar');

// Initial load
window.addEventListener('load', () => getWeatherData('Bengaluru'));

// Event Listeners
searchIcon.addEventListener('click', () => getWeatherData(searchInput.value));
searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') getWeatherData(searchInput.value);
});

async function getWeatherData(city) {
    if (!city) return;

    // Clean the input: remove extra spaces from start/end
    const cleanCity = city.trim();

    try {
        // Use encodeURIComponent to handle cities with spaces (e.g., "San Francisco")
        const currentUrl = `https://api.weatherbit.io/v2.0/current?city=${encodeURIComponent(cleanCity)}&key=${API_KEY}`;
        const forecastUrl = `https://api.weatherbit.io/v2.0/forecast/daily?city=${encodeURIComponent(cleanCity)}&key=${API_KEY}&days=7`;

        const [currRes, foreRes] = await Promise.all([fetch(currentUrl), fetch(forecastUrl)]);
        
        const currData = await currRes.json();
        const foreData = await foreRes.json();
        console.log(currData);

        // Weatherbit returns an empty array if the city is not found
        if (!currData.data || currData.data.length === 0) {
            console.error("City not found database");
            alert(`Sorry, we couldn't find "${cleanCity}". Try adding a country code, e.g., "Paris,FR"`);
            return;
        }

        updateUI(currData.data[0], foreData.data);
    } catch (err) {
        console.error("Network or API Error:", err);
    }
}

function updateUI(current, forecast) {
    // 1. Update Hero Section
    locationText.innerText = `${current.city_name}, ${current.country_code}`;
    currentTemp.innerText = `${Math.round(current.temp)}°c`;
    currentDesc.innerText = current.weather.description;
    const heroIconContainer = document.querySelector('.hero div:last-child');
    const iconCode = current.weather.icon;
    heroIconContainer.innerHTML = `<img src="https://www.weatherbit.io/static/img/icons/${iconCode}.png" alt="weather-icon" style="width: 80px;">`;
    // 2. Update Metrics Cards (Mapping based on your HTML structure)
    // Order: UV, Humidity, Wind, AQI, Visibility, Pressure
    metricsCards[0].innerText = `${current.uv.toFixed(1)} (${getUVLevel(current.uv)})`;
    metricsCards[1].innerText = `${current.rh}%`;
    metricsCards[2].innerText = `${Math.round(current.wind_spd * 3.6)} km/h`;
    metricsCards[3].innerText = `${current.aqi} (${getAQIDesc(current.aqi)})`;
    metricsCards[4].innerText = `${Math.round(current.vis)} km`;
    metricsCards[5].innerText = `${Math.round(current.pres)} hPa`;

    // 3. Update 7-Day Sidebar
    updateSidebar(forecast);
}

function updateSidebar(forecastDays) {
    const h2 = sidebar.querySelector('h2');
    sidebar.innerHTML = ''; 
    sidebar.appendChild(h2);

    forecastDays.forEach(day => {
        const date = new Date(day.valid_date).toLocaleDateString('en', { weekday: 'short' });
        const iconCode = day.weather.icon;
        const row = document.createElement('div');
        row.className = 'forecast-row';
        
        row.innerHTML = `
            <span>${date}</span>
            <img src="https://www.weatherbit.io/static/img/icons/${iconCode}.png" width="35" alt="icon">
            <div class="temp-bar"></div>
            <span>${Math.round(day.max_temp)}°c</span>
        `;
        sidebar.appendChild(row);
    });
}

// Helper Functions
function getUVLevel(uv) {
    if (uv <= 2) return "Low";
    if (uv <= 5) return "Mod";
    if (uv <= 7) return "High";
    return "Extreme";
}

function getAQIDesc(aqi) {
    if (aqi <= 50) return "Good";
    if (aqi <= 100) return "Fair";
    return "Poor";
}