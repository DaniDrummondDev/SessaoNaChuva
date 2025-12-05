const API_KEY = "157f9fa198b476ca44dba588318792f1";

function initializePlayer() {
  const player = document.querySelector("#video-player");

  player.addEventListener("ended", async () => {
    await handleWeatherCheck();
  });
}

async function getUserLocation() {
  if (navigator.geolocation) {
    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          resolve({ latitude, longitude });
        },
        (error) => {
          console.error("Erro ao obter localização:", error.message);
          reject(error);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0
        }
      );
    });
  } else {
    console.error("Geolocalização não é suportada neste navegador.");
    throw new Error("Geolocalização não suportada.");
  }
}

async function checkWeather(lat, lon) {
  const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric&lang=pt`;

  try {
    const response = await fetch(weatherUrl);
    if (!response.ok) {
      throw new Error("Erro ao consultar a API do OpenWeatherMap");
    }

    const data = await response.json();
    console.log("Dados do tempo atual:", data);
    const isRaining = data.weather.some((w) =>
      w.main.toLowerCase().includes("rain")
    );
    const city = data.name;

    return { isRaining, city };
  } catch (error) {
    console.error("Erro ao verificar o clima:", error.message);
    return { isRaining: false, city: "Desconhecida" };
  }
}

// async function checkWeather(lat, lon) {
//   const weatherUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric&lang=pt`;

//   try {
//     const response = await fetch(weatherUrl);
//     if (!response.ok) {
//       throw new Error("Erro ao consultar a API do OpenWeatherMap");
//     }

//     const data = await response.json();
//     console.log("Dados da previsão horária:", data);

//     // Obtém a previsão mais próxima da hora atual
//     const now = new Date();
//     const currentForecast = data.list.find((entry) => {
//       const entryDate = new Date(entry.dt * 1000);
//       return entryDate >= now;
//     });

//     if (currentForecast) {
//       const isRaining = currentForecast.weather.some((w) =>
//         w.main.toLowerCase().includes("rain")
//       );
//       const city = data.city.name;

//       return { isRaining, city };
//     } else {
//       return { isRaining: false, city: "Desconhecida" };
//     }
//   } catch (error) {
//     console.error("Erro ao verificar o clima:", error.message);
//     return { isRaining: false, city: "Desconhecida" };
//   }
// }

// async function checkWeather(lat, lon) {
//   const currentWeatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric&lang=pt`;
//   const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric&lang=pt`;

//   try {
//     const currentWeatherResponse = await fetch(currentWeatherUrl);
//     if (!currentWeatherResponse.ok) {
//       throw new Error("Erro ao consultar a API do OpenWeatherMap para o tempo atual");
//     }

//     const currentWeatherData = await currentWeatherResponse.json();
//     console.log("Dados do tempo atual:", currentWeatherData);

//     const isCurrentlyRaining = currentWeatherData.weather.some((w) =>
//       w.main.toLowerCase().includes("rain")
//     );
//     const city = currentWeatherData.name;

//         const forecastResponse = await fetch(forecastUrl);
//     if (!forecastResponse.ok) {
//       throw new Error("Erro ao consultar a API do OpenWeatherMap para previsão");
//     }
    
//     const forecastData = await forecastResponse.json();
//     console.log("Dados da previsão horária:", forecastData);

//     const now = new Date();
//     const currentForecast = forecastData.list.find((entry) => {
//       const entryDate = new Date(entry.dt * 1000);
//       return entryDate >= now;
//     });

//     if (currentForecast) {
//       const isForecastRaining = currentForecast.weather.some((w) =>
//         w.main.toLowerCase().includes("rain")
//       );

//       return { isRaining: isCurrentlyRaining || isForecastRaining, city };
//     } else {
//       return { isRaining: isCurrentlyRaining, city };
//     }
//   } catch (error) {
//     console.error("Erro ao verificar o clima:", error.message);
//     return { isRaining: false, city: "Desconhecida" };
//   }
// }

async function checkForecast(lat, lon) {
  const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric&lang=pt`;

  try {
    const response = await fetch(forecastUrl);
    if (!response.ok) {
      throw new Error(
        "Erro ao consultar a API do OpenWeatherMap para previsão"
      );
    }

    const data = await response.json();
    console.log("Dados da previsão:", data); // Log para depuração
    const now = new Date();

    const rainForecast = data.list.find((entry) => {
      const entryDate = new Date(entry.dt * 1000);
      const isInNextFiveDays =
        entryDate >= now &&
        entryDate <= new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000);
      const hasRain = entry.weather.some((w) =>
        w.main.toLowerCase().includes("rain")
      );
      return isInNextFiveDays && hasRain;
    });

    if (rainForecast) {
      const rainTime = new Date(rainForecast.dt * 1000);
      const dayOfWeek = rainTime.toLocaleDateString("pt-BR", {
        weekday: "long",
      });
      const temperature = Math.round(rainForecast.main.temp);
      return { dayOfWeek, temperature };
    } else {
      return null;
    }
  } catch (error) {
    console.error("Erro ao verificar a previsão:", error.message);
    return null;
  }
}

// async function handleWeatherCheck() {
//   try {
//     const { latitude, longitude } = await getUserLocation();
//     const { isRaining, city } = await checkWeather(latitude, longitude);

//     console.log("Resultado da verificação do tempo:", { isRaining, city });

//     const noRainDiv = document.querySelector("#no-rain-container");
//     const rainContainer = document.querySelector("#rain-container");

//     const videoContainer = document.querySelector("#video-container");

//     videoContainer.classList.add("hide");
//     videoContainer.classList.remove("show");

//     if (isRaining) {
//       noRainDiv.classList.remove("show");
//       noRainDiv.classList.add("hide");

//       rainContainer.classList.remove("hide");
//       rainContainer.classList.add("show");
//     } else {
//       const forecast = await checkForecast(latitude, longitude);
//       const dayOfWeekDiv = noRainDiv.querySelector(".day-of-week");
//       const temperatureDiv = noRainDiv.querySelector(".temperature");
//       const dayOfWeekImg = dayOfWeekDiv.querySelector("img");

//       if (!dayOfWeekDiv || !temperatureDiv) {
//         console.error(
//           "Elementos '.day-of-week' ou '.temperature' não encontrados!"
//         );
//         return;
//       }

//       if (forecast) {
//         const { dayOfWeek, temperature } = forecast;

//         console.log("Dia da semana retornado pela função:", dayOfWeek);

//         const dayOfWeekToImage = {
//           segunda: "images/segunda.png",
//           terça: "images/terca.png",
//           quarta: "images/quarta.png",
//           quinta: "images/quinta.png",
//           sexta: "images/sexta.png",
//           sábado: "images/sabado.png",
//           domingo: "images/domingo.png",
//         };
        
//         dayOfWeekDiv.textContent = "";
        
//         const normalizedDay = dayOfWeek.replace("-feira", "");
        
//         const newImg = document.createElement("img");
//         newImg.src = dayOfWeekToImage[normalizedDay] || "images/default.png";
//         newImg.alt = dayOfWeek;
//         dayOfWeekDiv.appendChild(newImg);
        
//         temperatureDiv.textContent = `${temperature}°C`;
//       } else {
//         dayOfWeekDiv.textContent = "Sem chuvas em 5 dias";

//         const existingImg = dayOfWeekDiv.querySelector("img");
//         if (existingImg) {
//           existingImg.remove();
//         }

//         temperatureDiv.textContent = "";
//         const icon = document.getElementById("icon");
//         if (icon) {
//           icon.style.display = "none";
//         }
//       }

//       noRainDiv.classList.remove("hide");
//       noRainDiv.classList.add("show");
//     }
//   } catch (error) {
//     console.error("Erro no fluxo de verificação do clima:", error.message);
//   }
// }

async function handleWeatherCheck() {
  try {
    const videoContainer = document.querySelector("#video-container");
    videoContainer.classList.add("hide"); // Esconde o vídeo assim que ele termina

    // Aqui iniciamos a verificação do tempo
    const { latitude, longitude } = await getUserLocation();
    const { isRaining, city } = await checkWeather(latitude, longitude);

    console.log("Resultado da verificação do tempo:", { isRaining, city });

    const noRainDiv = document.querySelector("#no-rain-container");
    const rainContainer = document.querySelector("#rain-container");

    if (isRaining) {
      noRainDiv.classList.remove("show");
      noRainDiv.classList.add("hide");

      rainContainer.classList.remove("hide");
      rainContainer.classList.add("show");
    } else {
      const forecast = await checkForecast(latitude, longitude);
      const dayOfWeekDiv = noRainDiv.querySelector(".day-of-week");
      const temperatureDiv = noRainDiv.querySelector(".temperature");

      if (!dayOfWeekDiv || !temperatureDiv) {
        console.error("Elementos '.day-of-week' ou '.temperature' não encontrados!");
        return;
      }

      if (forecast) {
        const { dayOfWeek, temperature } = forecast;

        console.log("Dia da semana retornado pela função:", dayOfWeek);

        const dayOfWeekToImage = {
          segunda: "images/segunda.png",
          terça: "images/terca.png",
          quarta: "images/quarta.png",
          quinta: "images/quinta.png",
          sexta: "images/sexta.png",
          sábado: "images/sabado.png",
          domingo: "images/domingo.png",
        };
        
        dayOfWeekDiv.textContent = "";
        
        const normalizedDay = dayOfWeek.replace("-feira", "");
        
        const newImg = document.createElement("img");
        newImg.src = dayOfWeekToImage[normalizedDay] || "images/default.png";
        newImg.alt = dayOfWeek;
        dayOfWeekDiv.appendChild(newImg);
        
        temperatureDiv.textContent = `${temperature}°C`;
      } else {
        dayOfWeekDiv.textContent = "Sem chuvas em 5 dias";

        const existingImg = dayOfWeekDiv.querySelector("img");
        if (existingImg) {
          existingImg.remove();
        }

        temperatureDiv.textContent = "";
        const icon = document.getElementById("icon");
        if (icon) {
          icon.style.display = "none";
        }
      }

      noRainDiv.classList.remove("hide");
      noRainDiv.classList.add("show");
    }
  } catch (error) {
    console.error("Erro no fluxo de verificação do clima:", error.message);
  }
}

async function updateVideoSource() {
  var videoPlayer = document.getElementById('video-player');
  var desktopSource = document.getElementById('desktop-video');
  var mobileSource = document.getElementById('mobile-video');

  if (window.innerWidth <= 768) {
    // Altera para o vídeo mobile
    videoPlayer.src = mobileSource.src;
  } else {
    // Altera para o vídeo desktop
    videoPlayer.src = desktopSource.src;
  }

  // Força o vídeo a recarregar
  videoPlayer.load();

  // Verifica se é um dispositivo iOS
  if (isIOS()) {
    // Em dispositivos iOS, o autoplay precisa de uma interação do usuário
    videoPlayer.addEventListener('touchstart', () => {
      videoPlayer.play().catch(error => {
        console.log("Erro ao reproduzir o vídeo:", error);
      });
    });
  } else {
    // Em outros dispositivos, tenta reproduzir imediatamente
    videoPlayer.play().catch(error => {
      console.log("Erro ao reproduzir o vídeo:", error);
    });
  }
}

function isIOS() {
  return /iPhone|iPad|iPod/.test(navigator.userAgent);
}

document.addEventListener("DOMContentLoaded", () => {
  initializePlayer();

  updateVideoSource();

  window.addEventListener('resize', updateVideoSource);
});
