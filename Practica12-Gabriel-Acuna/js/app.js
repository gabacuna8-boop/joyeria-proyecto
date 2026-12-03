
// ---------- Constantes ----------
const PROVINCIAS = ["San José", "Alajuela", "Cartago", "Heredia", "Guanacaste", "Puntarenas", "Limón"];
const SODA_MIN = 3;
const SODA_MAX = 40;
const PLATO_MIN = 3;
const CALIFICACION_MIN = 1;
const CALIFICACION_MAX = 5;
const CAMPOS_VALIDADOS = ["soda", "provincia", "plato", "calificacion", "fecha"];

// ---------- Estado ----------
let visitas = [];

// ---------- Elementos del DOM ----------
const formulario = document.getElementById("form-visita");
const selectCompa = document.getElementById("compa");
const avisoCompas = document.getElementById("mensaje-compas");
const filtroProvincia = document.getElementById("filtro-provincia");
const contenedorTarjetas = document.getElementById("lista-visitas");
const mensajeVacio = document.getElementById("mensaje-vacio");

// ---------- Lectura del formulario ----------
function leerCampos() {
  return {
    soda: document.getElementById("soda").value.trim(),
    provincia: document.getElementById("provincia").value,
    plato: document.getElementById("plato").value.trim(),
    calificacion: document.getElementById("calificacion").value.trim(),
    fecha: document.getElementById("fecha").value,
    compa: document.getElementById("compa").value,
    volveria: document.getElementById("volveria").checked
  };
}

// Fecha de hoy como "AAAA-MM-DD" en hora local (el mismo formato que da input date).
function obtenerFechaHoy() {
  const hoy = new Date();
  const mes = String(hoy.getMonth() + 1).padStart(2, "0");
  const dia = String(hoy.getDate()).padStart(2, "0");
  return hoy.getFullYear() + "-" + mes + "-" + dia;
}

// ---------- Validación (cada regla devuelve "" si está bien, o el mensaje de error) ----------
function validarSoda(valores) {
  if (valores.soda === "") {
    return "Escribí el nombre de la soda, por ejemplo Soda Doña Ana.";
  }
  if (valores.soda.length < SODA_MIN || valores.soda.length > SODA_MAX) {
    return "El nombre debe tener entre " + SODA_MIN + " y " + SODA_MAX + " caracteres.";
  }
  return "";
}

function validarProvincia(valores) {
  if (valores.provincia === "") {
    return "Elegí la provincia donde está la soda.";
  }
  return "";
}

function validarPlato(valores) {
  if (valores.plato === "") {
    return "Escribí qué plato pidió Trueno, por ejemplo Casado con pescado.";
  }
  if (valores.plato.length < PLATO_MIN) {
    return "El plato debe tener al menos " + PLATO_MIN + " caracteres.";
  }
  return "";
}

function validarCalificacion(valores) {
  if (valores.calificacion === "") {
    return "Escribí una calificación de " + CALIFICACION_MIN + " a " + CALIFICACION_MAX + ".";
  }
  const nota = Number(valores.calificacion);
  if (isNaN(nota) || !Number.isInteger(nota)) {
    return "La calificación debe ser un número entero, por ejemplo 4.";
  }
  if (nota < CALIFICACION_MIN || nota > CALIFICACION_MAX) {
    return "La calificación debe estar entre " + CALIFICACION_MIN + " y " + CALIFICACION_MAX + ".";
  }
  return "";
}

function validarFecha(valores) {
  if (valores.fecha === "") {
    return "Escogé la fecha de la visita.";
  }
  if (valores.fecha > obtenerFechaHoy()) {
    return "La fecha no puede ser futura: Trueno es lento, pero no viaja en el tiempo.";
  }
  return "";
}

const VALIDACIONES = {
  soda: validarSoda,
  provincia: validarProvincia,
  plato: validarPlato,
  calificacion: validarCalificacion,
  fecha: validarFecha
};

// Valida un campo, muestra u oculta su error y devuelve true si es válido.
function validarCampo(nombreCampo) {
  const mensaje = VALIDACIONES[nombreCampo](leerCampos());
  mostrarErrorCampo(nombreCampo, mensaje);
  return mensaje === "";
}

// ---------- Cálculos ----------
function generarId() {
  return visitas.reduce(function (mayor, visita) {
    return Math.max(mayor, visita.id);
  }, 0) + 1;
}

function obtenerVisitasFiltradas() {
  const provincia = filtroProvincia.value;
  const filtradas = visitas.filter(function (visita) {
    return provincia === "todas" || visita.provincia === provincia;
  });
  return filtradas.slice().reverse(); // las más recientes primero
}

function calcularResumen() {
  const total = visitas.length;
  const suma = visitas.reduce(function (acumulado, visita) {
    return acumulado + visita.calificacion;
  }, 0);
  const promedio = total === 0 ? "—" : (suma / total).toFixed(1);

  const provinciasSelladas = PROVINCIAS.filter(function (provincia) {
    return visitas.some(function (visita) {
      return visita.provincia === provincia;
    });
  });

  return {
    total: total,
    promedio: promedio,
    provinciasSelladas: provinciasSelladas,
    todasLasProvincias: PROVINCIAS
  };
}

// ---------- Pantalla ----------
function refrescarPantalla() {
  const mostradas = obtenerVisitasFiltradas();
  const textoVacio = visitas.length === 0
    ? "Todavía no hay visitas. ¡Registrá la primera soda de Trueno!"
    : "No hay visitas en esa provincia todavía.";

  renderizarTarjetas(contenedorTarjetas, mensajeVacio, mostradas, textoVacio);
  renderizarResumen(calcularResumen());
}

// ---------- Compas de viaje (API) ----------
async function cargarCompas() {
  mostrarCompasCargando(selectCompa);
  try {
    const nombres = await pedirCompas();
    llenarCompas(selectCompa, nombres);
  } catch (error) {
    console.warn("No se pudieron cargar los compas:", error);
    mostrarErrorCompas(selectCompa, avisoCompas);
  }
}

// ---------- Manejadores de eventos ----------
function manejarEnvio(evento) {
  evento.preventDefault();
  mostrarMensajeFormulario("");

  let primerInvalido = null;
  CAMPOS_VALIDADOS.forEach(function (nombre) {
    const esValido = validarCampo(nombre); // se validan todos, sin cortocircuito
    if (!esValido && primerInvalido === null) {
      primerInvalido = nombre;
    }
  });

  if (primerInvalido !== null) {
    document.getElementById(primerInvalido).focus();
    return;
  }

  const valores = leerCampos();
  const nuevaVisita = {
    id: generarId(),
    soda: valores.soda,
    provincia: valores.provincia,
    plato: valores.plato,
    calificacion: Number(valores.calificacion),
    fecha: valores.fecha,
    compa: valores.compa === "" ? TEXTO_SOLO : valores.compa,
    volveria: valores.volveria,
    favorita: false
  };

  visitas.push(nuevaVisita);
  guardarVisitas(visitas);
  refrescarPantalla();

  formulario.reset();
  mostrarMensajeFormulario("¡Visita registrada! Trueno anotó " + nuevaVisita.soda + ".");
}

// Si un campo ya tenía error, se revalida mientras la persona lo corrige.
function manejarCambioCampo(evento) {
  const nombre = evento.target.id;
  if (evento.target.classList.contains("campo-invalido")) {
    validarCampo(nombre);
  }
}

// Delegación: un solo listener para los botones de todas las tarjetas.
function manejarClickTarjetas(evento) {
  const boton = evento.target.closest("button[data-accion]");
  if (boton === null || !contenedorTarjetas.contains(boton)) {
    return;
  }

  const id = Number(boton.dataset.id);
  const accion = boton.dataset.accion;

  if (accion === "favorita") {
    const visita = visitas.find(function (v) {
      return v.id === id;
    });
    if (visita !== undefined) {
      visita.favorita = !visita.favorita;
    }
  } else if (accion === "borrar") {
    const confirmado = window.confirm("¿Seguro que querés borrar esta visita?");
    if (!confirmado) {
      return;
    }
    visitas = visitas.filter(function (v) {
      return v.id !== id;
    });
  }

  guardarVisitas(visitas);
  refrescarPantalla();
}

function manejarFiltro() {
  refrescarPantalla();
}

// ---------- Arranque ----------
formulario.addEventListener("submit", manejarEnvio);
contenedorTarjetas.addEventListener("click", manejarClickTarjetas);
filtroProvincia.addEventListener("change", manejarFiltro);

CAMPOS_VALIDADOS.forEach(function (nombre) {
  const campo = document.getElementById(nombre);
  campo.addEventListener("input", manejarCambioCampo);
  campo.addEventListener("change", manejarCambioCampo);
});

visitas = leerVisitas();
refrescarPantalla();
cargarCompas();
