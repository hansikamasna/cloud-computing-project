const API_KEY = 'a39dc1790d2619b9ade30eb3bd700782';
const city = 'Hyderabad';

fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`)
  .then(response => response.json())
  .then(data => console.log(data))
  .catch(error => console.error('Error:', error));