
const TEXTO_SOLO = "Fui solo";

// ---------- Select de compas ----------

function crearOpcion(valor, texto) {
  const opcion = document.createElement("option");
  opcion.value = valor;
  opcion.textContent = texto;
  return opcion;
}

function mostrarCompasCargando(select) {
  select.replaceChildren(crearOpcion("", "Cargando compas..."));
  select.disabled = true;
}

function llenarCompas(select, nombres) {
  select.replaceChildren(crearOpcion(TEXTO_SOLO, TEXTO_SOLO));
  nombres.forEach(function (nombre) {
    select.appendChild(crearOpcion(nombre, nombre));
  });
  select.disabled = false;
}

function mostrarErrorCompas(select, aviso) {
  select.replaceChildren(crearOpcion(TEXTO_SOLO, TEXTO_SOLO));
  select.disabled = false;
  aviso.textContent = 'No se pudieron cargar los compas; podés registrar la visita como "Fui solo".';
  aviso.classList.remove("oculto");
}

// ---------- Errores del formulario ----------

// mensaje === "" quita el error del campo.
function mostrarErrorCampo(nombreCampo, mensaje) {
  const campo = document.getElementById(nombreCampo);
  const zonaError = document.getElementById("error-" + nombreCampo);
  const hayError = mensaje !== "";

  zonaError.textContent = mensaje;
  campo.classList.toggle("campo-invalido", hayError);
  if (hayError) {
    campo.setAttribute("aria-invalid", "true");
  } else {
    campo.removeAttribute("aria-invalid");
  }
}

function mostrarMensajeFormulario(texto) {
  document.getElementById("mensaje-formulario").textContent = texto;
}

// ---------- Tarjetas ----------

function formatearFecha(textoFecha) {
  const partes = textoFecha.split("-");
  if (partes.length !== 3) {
    return textoFecha;
  }
  return partes[2] + "/" + partes[1] + "/" + partes[0];
}

function crearEstrellas(calificacion) {
  const llenas = Math.max(0, Math.min(5, Math.round(calificacion)));
  return "★".repeat(llenas) + "☆".repeat(5 - llenas) + " (" + llenas + "/5)";
}

function agregarDato(lista, titulo, valor) {
  const dt = document.createElement("dt");
  dt.textContent = titulo;
  const dd = document.createElement("dd");
  dd.textContent = valor;
  lista.append(dt, dd);
}

function crearBotonTarjeta(texto, accion, id, claseExtra) {
  const boton = document.createElement("button");
  boton.type = "button";
  boton.classList.add("btn-tarjeta");
  if (claseExtra) {
    boton.classList.add(claseExtra);
  }
  boton.dataset.accion = accion;
  boton.dataset.id = id;
  boton.textContent = texto;
  return boton;
}

function crearTarjetaVisita(visita) {
  const tarjeta = document.createElement("article");
  tarjeta.classList.add("tarjeta");
  if (visita.favorita) {
    tarjeta.classList.add("favorita");
  }

  const titulo = document.createElement("h3");
  titulo.textContent = visita.soda;

  const provincia = document.createElement("p");
  provincia.classList.add("provincia");
  provincia.textContent = visita.provincia;

  const datos = document.createElement("dl");
  agregarDato(datos, "Plato", visita.plato);
  agregarDato(datos, "Calificación", crearEstrellas(visita.calificacion));
  agregarDato(datos, "Fecha", formatearFecha(visita.fecha));
  agregarDato(datos, "Compa de viaje", visita.compa);
  agregarDato(datos, "¿Volvería?", visita.volveria ? "Sí" : "No");

  const botonFavorita = crearBotonTarjeta(
    visita.favorita ? "★ Favorita" : "☆ Favorita",
    "favorita",
    visita.id,
    visita.favorita ? "activa" : null
  );
  botonFavorita.setAttribute("aria-pressed", String(visita.favorita));

  const acciones = document.createElement("div");
  acciones.classList.add("acciones");
  acciones.append(botonFavorita, crearBotonTarjeta("Borrar", "borrar", visita.id, "btn-borrar"));

  tarjeta.append(titulo, provincia, datos, acciones);
  return tarjeta;
}

// Dibuja las tarjetas. Si no hay ninguna, muestra el mensaje de lista vacía.
function renderizarTarjetas(contenedor, zonaVacio, visitas, textoVacio) {
  contenedor.replaceChildren();

  if (visitas.length === 0) {
    zonaVacio.textContent = textoVacio;
    zonaVacio.classList.remove("oculto");
    return;
  }

  zonaVacio.textContent = "";
  zonaVacio.classList.add("oculto");
  visitas.forEach(function (visita) {
    contenedor.appendChild(crearTarjetaVisita(visita));
  });
}

// ---------- Resumen del pasaporte ----------

// resumen = { total, promedio (texto), provinciasSelladas: [nombres], todasLasProvincias: [nombres] }
function renderizarResumen(resumen) {
  document.getElementById("resumen-total").textContent = String(resumen.total);
  document.getElementById("resumen-promedio").textContent = resumen.promedio;
  document.getElementById("resumen-provincias").textContent =
    resumen.provinciasSelladas.length + " de " + resumen.todasLasProvincias.length;

  const sellos = document.getElementById("sellos");
  sellos.replaceChildren();
  resumen.todasLasProvincias.forEach(function (provincia) {
    const item = document.createElement("li");
    item.classList.add("sello");
    const sellada = resumen.provinciasSelladas.includes(provincia);
    if (sellada) {
      item.classList.add("sellada");
    }
    item.textContent = sellada ? "✓ " + provincia : provincia;
    sellos.appendChild(item);
  });

  const mensajeCompleto = document.getElementById("mensaje-completo");
  const completo = resumen.provinciasSelladas.length === resumen.todasLasProvincias.length;
  if (completo) {
    mensajeCompleto.textContent = "¡Pasaporte completo! Trueno visitó las siete provincias. A este ritmo, hasta le sobra tiempo para 2031.";
    mensajeCompleto.classList.remove("oculto");
  } else {
    mensajeCompleto.textContent = "";
    mensajeCompleto.classList.add("oculto");
  }
}
