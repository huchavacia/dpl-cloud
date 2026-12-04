// 🔑 Pon aquí tu API key real de OpenWeather
const API_KEY = "4fb68c1c4bf2f38bc39d5abdb13f2717";

document.addEventListener("DOMContentLoaded", () => {
  const formulario = document.getElementById("formulario");
  const inputCiudad = document.getElementById("ciudad");
  const seccionActual = document.getElementById("actual");
  const contenedorDias = document.getElementById("dias");

  // Creamos el bloque de mensajes si no existe en tu HTML
  let mensaje = document.getElementById("mensaje");
  if (!mensaje) {
    mensaje = document.createElement("div");
    mensaje.id = "mensaje";
    formulario.insertAdjacentElement("afterend", mensaje);
  }

  inputCiudad.focus();

  formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();
    const valor = inputCiudad.value.trim();
    if (!valor) return;

    const coords = parsearCoordenadas(valor);
    if (coords) {
      buscarPorCoords(coords.lat, coords.lon);
    } else {
      buscarPorCiudad(valor);
    }

    inputCiudad.value = "";
    inputCiudad.focus();
  });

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
    mensaje.innerHTML = "";

    try {
      const urlActual = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(ciudad)}&appid=${API_KEY}&units=metric&lang=es`;
      const respuestaActual = await fetch(urlActual);

      if (respuestaActual.status === 404) {
        mostrarFallbackCoordenadas(ciudad);
        return;
      }

      if (respuestaActual.status === 401) {
        throw new Error("API Key inválida o aún no activada en OpenWeather.");
      }

      if (!respuestaActual.ok) {
        throw new Error(`Error de OpenWeather (${respuestaActual.status}).`);
      }

      const actual = await respuestaActual.json();
      await cargarPronosticoPorCoords(actual.coord.lat, actual.coord.lon);
      mostrarActual(actual);
    } catch (error) {
      mostrarError(error.message);
    }
  }

  async function buscarPorCoords(lat, lon) {
    mensaje.innerHTML = "";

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

  function mostrarFallbackCoordenadas(nombreBuscado) {
    seccionActual.innerHTML = "";
    contenedorDias.innerHTML = "";

    mensaje.innerHTML = `
      <div style="margin: 16px 0; padding: 14px; border-radius: 10px; background: rgba(0,0,0,0.25);">
        <p>No se encontró la localidad "<strong>${nombreBuscado}</strong>". Introduce latitud y longitud:</p>
        <div style="display:flex; gap:8px; margin-top:10px; flex-wrap:wrap;">
          <input id="lat-input" type="number" step="any" min="-90" max="90" placeholder="Latitud (ej. 28.4636)" autofocus>
          <input id="lon-input" type="number" step="any" min="-180" max="180" placeholder="Longitud (ej. -16.2518)">
          <button id="btn-coords" type="button">Buscar por coords</button>
        </div>
      </div>
    `;

    document.getElementById("lat-input").focus();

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

    seccionActual.innerHTML = `
      <h2>${localidadAsignada}${pais}</h2>
      <p><small>Localidad asignada: <strong>${localidadAsignada}</strong> (${datos.coord.lat.toFixed(4)}, ${datos.coord.lon.toFixed(4)})</small></p>
      <img src="https://openweathermap.org/img/wn/${icono}@2x.png" alt="${descripcion}">
      <p><strong>${temp}°C</strong> - ${descripcion}</p>
      <p>Humedad: ${humedad}% | Viento: ${vientoKmh} km/h</p>
    `;
  }

  function mostrarPronostico(datos) {
    contenedorDias.innerHTML = "";
    const hoy = new Date().toISOString().split("T")[0];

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
        <div class="dia">
          <p><strong>${nombreDia}</strong></p>
          <img src="https://openweathermap.org/img/wn/${icono}@2x.png" alt="${descripcion}">
          <p>${temp}°C</p>
        </div>
      `;
    });
  }

  function mostrarError(texto) {
    seccionActual.innerHTML = "";
    contenedorDias.innerHTML = "";
    mensaje.innerHTML = `<p style="margin: 16px 0; padding: 12px; border-radius: 10px; background: rgba(220,38,38,0.85);">${texto}</p>`;
  }
});