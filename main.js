// 🔑 Pon aquí tu API key de OpenWeather
const API_KEY = "4fb68c1c4bf2f38bc39d5abdb13f2717";

const formulario = document.getElementById("formulario");
const seccionActual = document.getElementById("actual");
const contenedorDias = document.getElementById("dias");
const tituloPronostico = document.getElementById("titulo-pronostico");
const mensaje = document.getElementById("mensaje");

// 1. Al pulsar "Buscar"
formulario.addEventListener("submit", (evento) => {
  evento.preventDefault(); // Evita que se recargue la página
  const ciudad = document.getElementById("ciudad").value.trim();
  if (ciudad) {
    buscar(ciudad);
  }
});

// 2. Pedir los datos a la API
async function buscar(ciudad) {
  ocultarMensaje();

  try {
    // Tiempo actual
    const urlActual = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(ciudad)}&appid=${API_KEY}&units=metric&lang=es`;
    const respuestaActual = await fetch(urlActual);
    
    if (!respuestaActual.ok) {
      throw new Error(respuestaActual.status === 404 
        ? "No se encontró la ciudad. Revisa el nombre e inténtalo de nuevo." 
        : "Error al conectar con OpenWeather. Revisa tu API Key.");
    }
    const actual = await respuestaActual.json();

    // Pronóstico (40 datos, uno cada 3 horas durante 5 días)
    const urlPronostico = `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(ciudad)}&appid=${API_KEY}&units=metric&lang=es`;
    const respuestaPronostico = await fetch(urlPronostico);
    const pronostico = await respuestaPronostico.json();

    mostrarActual(actual);
    mostrarPronostico(pronostico);

  } catch (error) {
    mostrarError(error.message);
  }
}

// 3. Pintar el tiempo actual
function mostrarActual(datos) {
  const temp = Math.round(datos.main.temp);
  const humedad = datos.main.humidity;
  // La API devuelve m/s; multiplicamos por 3.6 para pasarlo a km/h
  const vientoKmh = Math.round(datos.wind.speed * 3.6);
  const icono = datos.weather[0].icon;
  const descripcion = datos.weather[0].description;

  seccionActual.classList.remove("oculto");
  seccionActual.innerHTML = `
    <div class="actual-principal">
      <img src="https://openweathermap.org/img/wn/${icono}@2x.png" alt="${descripcion}">
      <div>
        <!--Añadimos latitud  y longitud para jugar un poco-->
        <h2>${datos.name}, ${datos.sys.country}  lat=${datos.coord.lat.toFixed(4)}  long=${datos.coord.lon.toFixed(4)} </h2>
        <div class="temperatura-grande">${temp}°C</div>
        <p class="descripcion-clima">${descripcion}</p>
      </div>
    </div>

    <div class="actual-detalles">
      <div class="detalle-item">
        <span>Humedad</span>
        <strong>${humedad}%</strong>
      </div>
      <div class="detalle-item">
        <span>Viento</span>
        <strong>${vientoKmh} km/h</strong>
      </div>
    </div>
  `;
}

// 4. Pintar los próximos 4 días
function mostrarPronostico(datos) {
  contenedorDias.innerHTML = "";
  tituloPronostico.classList.remove("oculto");

  // Fecha de hoy en formato YYYY-MM-DD para excluir el día actual del pronóstico
  const hoy = new Date().toISOString().split("T")[0];

  // Filtramos el registro de las 12:00:00 de cada día distinto a hoy y tomamos los 4 primeros
  const proximos4Dias = datos.list
    .filter((dato) => dato.dt_txt.includes("12:00:00") && !dato.dt_txt.startsWith(hoy))
    .slice(0, 4);

  proximos4Dias.forEach((dato) => {
    const fecha = new Date(dato.dt * 1000);
    const nombreDia = fecha.toLocaleDateString("es-ES", { weekday: "long" });
    const temp = Math.round(dato.main.temp);
    const icono = dato.weather[0].icon;
    const descripcion = dato.weather[0].description;

    contenedorDias.innerHTML += `
      <article class="dia">
        <p class="dia-nombre">${nombreDia}</p>
        <img src="https://openweathermap.org/img/wn/${icono}@2x.png" alt="${descripcion}" title="${descripcion}">
        <p class="dia-temp">${temp}°C</p>
      </article>
    `;
  });
}

// Utilidades para gestionar errores en pantalla
function mostrarError(texto) {
  seccionActual.classList.add("oculto");
  tituloPronostico.classList.add("oculto");
  contenedorDias.innerHTML = "";
  mensaje.textContent = texto;
  mensaje.classList.remove("oculto");
}

function ocultarMensaje() {
  mensaje.classList.add("oculto");
}