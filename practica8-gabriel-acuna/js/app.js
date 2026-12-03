// IA: Usé Claude para generar la estructura base de la práctica (HTML, CSS y JS). Revisé el código y puedo explicarlo.
// (Si vos escribís partes por tu cuenta, ajustá esta línea para que diga qué preguntaste de verdad.)

/*
  PASOS DE LA LÓGICA (el "papelito")
  1. Cuando se presiona "Calcular", leer el texto del input.
  2. Validar: si está vacío, no es número o está fuera de 0 a 100,
     mostrar un mensaje en la página y no calcular.
  3. Convertir el texto con Number().
  4. Clasificar la nota:
       70 o más       -> "Aprobado"
       de 60 a 69     -> "Aplazado (va a convocatoria)"
       menos de 60    -> "Reprobado"
  5. Calcular cuántos puntos faltan para llegar a 70 (0 si ya aprobó).
  6. Con un ciclo for, crear 10 tramos (0-9, 10-19, ..., 90-100)
     y marcar el tramo donde cayó la nota.
  7. Mostrar todo en la zona de resultados.
  8. "Limpiar" deja el input, el mensaje de error y los resultados como al inicio.
*/

// ---------- Constantes ----------
const NOTA_MINIMA = 0;
const NOTA_MAXIMA = 100;
const NOTA_APROBADO = 70;
const NOTA_APLAZADO = 60;
const TAMANO_TRAMO = 10;

// ---------- Elementos del DOM ----------
const campoNota = document.getElementById("nota");
const botonCalcular = document.getElementById("btn-calcular");
const botonLimpiar = document.getElementById("btn-limpiar");
const zonaError = document.getElementById("mensaje-error");
const zonaResultados = document.getElementById("resultados");

const HTML_INICIAL_RESULTADOS = zonaResultados.innerHTML;

// ---------- Funciones que calculan (no tocan el DOM) ----------

// Recibe el texto del input. Devuelve { valida, mensaje, nota }.
function validarNota(texto) {
  const limpio = texto.trim();

  // Number("") da 0, así que el vacío se revisa antes de convertir.
  if (limpio === "") {
    return { valida: false, mensaje: "Escribí una nota antes de calcular.", nota: null };
  }

  const nota = Number(limpio);

  if (isNaN(nota)) {
    return { valida: false, mensaje: "Eso no es un número. Escribí solo dígitos, por ejemplo 85.", nota: null };
  }

  if (nota < NOTA_MINIMA || nota > NOTA_MAXIMA) {
    return { valida: false, mensaje: "La nota tiene que estar entre 0 y 100.", nota: null };
  }

  return { valida: true, mensaje: "", nota: nota };
}

// Recibe la nota (número). Devuelve el texto del resultado.
function clasificarNota(nota) {
  if (nota >= NOTA_APROBADO) {
    return "Aprobado";
  } else if (nota >= NOTA_APLAZADO) {
    return "Aplazado (va a convocatoria)";
  } else {
    return "Reprobado";
  }
}

// Recibe la nota (número). Devuelve los puntos que faltan para aprobar.
function calcularPuntosFaltantes(nota) {
  if (nota >= NOTA_APROBADO) {
    return 0;
  }
  // Se redondea para evitar resultados como 0.30000000000000004
  return Math.round((NOTA_APROBADO - nota) * 100) / 100;
}

// Recibe el inicio de un tramo (0, 10, ..., 90). Devuelve su categoría.
function obtenerEstadoTramo(inicio) {
  if (inicio >= NOTA_APROBADO) {
    return "aprobado";
  } else if (inicio >= NOTA_APLAZADO) {
    return "aplazado";
  } else {
    return "reprobado";
  }
}

// Recibe la nota. Devuelve el inicio del tramo donde cae (el 100 cae en el tramo 90-100).
function obtenerInicioTramo(nota) {
  const inicio = Math.floor(nota / TAMANO_TRAMO) * TAMANO_TRAMO;
  return Math.min(inicio, NOTA_MAXIMA - TAMANO_TRAMO);
}

// ---------- Funciones que muestran en el DOM ----------

function mostrarError(mensaje) {
  zonaError.textContent = mensaje;
  zonaResultados.innerHTML = HTML_INICIAL_RESULTADOS;
}

function mostrarResultado(nota, clasificacion, puntosFaltantes) {
  const estado = obtenerEstadoTramo(Math.floor(nota));
  const inicioActual = obtenerInicioTramo(nota);

  zonaError.textContent = "";
  zonaResultados.innerHTML = "";

  const veredicto = document.createElement("p");
  veredicto.className = "veredicto estado-" + estado;
  veredicto.textContent = clasificacion;
  const detalle = document.createElement("small");
  detalle.textContent = "Nota: " + nota;
  veredicto.appendChild(detalle);
  zonaResultados.appendChild(veredicto);

  const puntos = document.createElement("p");
  puntos.className = "puntos";
  if (puntosFaltantes > 0) {
    puntos.textContent = "Le faltan " + puntosFaltantes + " puntos para aprobar.";
  } else {
    puntos.textContent = "Ya aprobó: no le faltan puntos.";
  }
  zonaResultados.appendChild(puntos);

  // Ciclo: siempre termina porque i avanza de 10 en 10 hasta llegar a 100.
  const lista = document.createElement("ul");
  lista.className = "escala";
  for (let i = 0; i < NOTA_MAXIMA; i += TAMANO_TRAMO) {
    const fin = (i + TAMANO_TRAMO === NOTA_MAXIMA) ? NOTA_MAXIMA : i + TAMANO_TRAMO - 1;
    const item = document.createElement("li");
    item.className = "tramo tramo-" + obtenerEstadoTramo(i);
    item.textContent = i + " a " + fin;
    if (i === inicioActual) {
      item.classList.add("actual");
      item.textContent += " ← aquí";
    }
    lista.appendChild(item);
  }
  zonaResultados.appendChild(lista);
}

// ---------- Manejadores de eventos ----------

function calcular() {
  const validacion = validarNota(campoNota.value);

  if (!validacion.valida) {
    mostrarError(validacion.mensaje);
    return;
  }

  const clasificacion = clasificarNota(validacion.nota);
  const puntosFaltantes = calcularPuntosFaltantes(validacion.nota);
  mostrarResultado(validacion.nota, clasificacion, puntosFaltantes);
}

function limpiar() {
  campoNota.value = "";
  zonaError.textContent = "";
  zonaResultados.innerHTML = HTML_INICIAL_RESULTADOS;
  campoNota.focus();
}

// Se pasa la función por nombre, sin paréntesis.
botonCalcular.addEventListener("click", calcular);
botonLimpiar.addEventListener("click", limpiar);
