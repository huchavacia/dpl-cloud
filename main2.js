// 🔑 Pon aquí tu API key de OpenWeather
const API_KEY = "4fb68c1c4bf2f38bc39d5abdb13f2717";

const formulario = document.getElementById("formulario");
const inputCiudad = document.getElementById("ciudad");
const seccionActual = document.getElementById("actual");
const contenedorDias = document.getElementById("dias");
const tituloPronostico = document.getElementById("titulo-pronostico");
const mensaje = document.getElementById("mensaje");

inputCiudad.focus();

formulario.addEventListener("submit", (evento) => {
  evento.preventDefault();
  const valor = inputCiudad.value.trim();
  if (!valor) return;

  // Comprueba si el usuario ha escrito "lat, lon" o "lat lon"
  const coords = parsearCoordenadas(valor);
  if (coords) {
    buscarPorCoords(coords.lat, coords.lon);
  } else {
    buscarPorCiudad(valor);
  }

  inputCiudad.value = "";
  inputCiudad.focus();
});

// Convierte "28.46, -16.25" o "28.46 -16.25" en { lat, lon } si es válido
function parsearCoordenadas(texto) {
  const partes = texto.split(/[\s,]+/).filter(Boolean);
  if (partes.length !== 2) return null;

  const lat = Number(partes[0]);
  const lon = Number(partes[1]);

  if (
    Number.isFinite(lat) &&
    Number.isFinite(lon) &&
    lat >= -90 &&
    lat <= 90 &&
    lon >= -180 &&
    lon <= 180
  ) {
    return { lat, lon };
  }
  return null;
}

async function buscarPorCiudad(ciudad) {
  ocultarMensaje();

  try {
    const urlActual = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(ciudad)}&appid=${API_KEY}&units=metric&lang=es`;
    const respuestaActual = await fetch(urlActual);

    if (respuestaActual.status === 404) {
      // Si no encuentra la localidad, pedimos latitud y longitud o sugerimos probar con coords
      mostrarFallbackCoordenadas(ciudad);
      return;
    }

    if (!respuestaActual.ok) {
      throw new Error("Error al conectar con OpenWeather. Revisa tu API Key.");
    }

    const actual = await respuestaActual.json();
    await cargarPronosticoPorCoords(actual.coord.lat, actual.coord.lon);
    mostrarActual(actual);
  } catch (error) {
    mostrarError(error.message);
  }
}

async function buscarPorCoords(lat, lon) {
  ocultarMensaje();

  try {
    const urlActual = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric&lang=es`;
    const respuestaActual = await fetch(urlActual);

    if (!respuestaActual.ok) {
      throw new Error("No se pudieron obtener datos para esas coordenadas.");
    }

    const actual = await respuestaActual.json();
    await cargarPronosticoPorCoords(lat, lon);
    mostrarActual(actual);
  } catch (error) {
    mostrarError(error.message);
  }
}

async function cargarPronosticoPorCoords(lat, lon) {
  const urlPronostico = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric&lang=es`;
  const respuestaPronostico = await fetch(urlPronostico);
  const pronostico = await respuestaPronostico.json();
  mostrarPronostico(pronostico);
}

// Si no encuentra la localidad, muestra un mini formulario para introducir latitud y longitud
function mostrarFallbackCoordenadas(nombreBuscado) {
  seccionActual.classList.add("oculto");
  tituloPronostico.classList.add("oculto");
  contenedorDias.innerHTML = "";

  mensaje.classList.remove("oculto");
  mensaje.innerHTML = `
    <p>No se encontró la localidad "<strong>${nombreBuscado}</strong>". Introduce latitud y longitud:</p>
    <div id="form-coords" style="display:flex; gap:8px; margin-top:10px; flex-wrap:wrap; justify-content:center;">
      <input id="lat-input" type="number" step="any" min="-90" max="90" placeholder="Latitud (ej. 28.4636)" style="max-width:180px;">
      <input id="lon-input" type="number" step="any" min="-180" max="180" placeholder="Longitud (ej. -16.2518)" style="max-width:180px;">
      <button id="btn-coords" type="button">Buscar por coords</button>
    </div>
  `;

  document.getElementById("btn-coords").addEventListener("click", () => {
    const lat = Number(document.getElementById("lat-input").value);
    const lon = Number(document.getElementById("lon-input").value);
    if (
      Number.isFinite(lat) &&
      Number.isFinite(lon) &&
      lat >= -90 &&
      lat <= 90 &&
      lon >= -180 &&
      lon <= 180
    ) {
      buscarPorCoords(lat, lon);
    } else {
      alert("Introduce una latitud (-90 a 90) y longitud (-180 a 180) válidas.");
    }
  });
}

function mostrarActual(datos) {
  const temp = Math.round(datos.main.temp);
  const humedad = datos.main.humidity;
  const vientoKmh = Math.round(datos.wind.speed * 3.6);
  const icono = datos.weather[0].icon;
  const descripcion = datos.weather[0].description;
  const localidadAsignada = datos.name || "Localidad sin nombre";
  const pais = datos.sys && datos.sys.country ? `, ${datos.sys.country}` : "";

  seccionActual.classList.remove("oculto");
  seccionActual.innerHTML = `
    <div class="actual-principal">
      <img src="https://openweathermap.org/img/wn/${icono}@2x.png" alt="${descripcion}">
      <div>
        <h2>${localidadAsignada}${pais}</h2>
        <p style="font-size:0.85rem; opacity:0.85;">
          Localidad asignada: <strong>${localidadAsignada}</strong> (${datos.coord.lat.toFixed(4)}, ${datos.coord.lon.toFixed(4)})
        </p>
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