
const CLAVE_VISITAS = "pasaporte-gallo-pinto:visitas";

// Comprueba que un objeto leído del almacenamiento tenga la forma de una visita.
function esVisitaValida(visita) {
  return (
    visita !== null &&
    typeof visita === "object" &&
    typeof visita.id === "number" &&
    typeof visita.soda === "string" &&
    typeof visita.provincia === "string" &&
    typeof visita.plato === "string" &&
    typeof visita.calificacion === "number" &&
    visita.calificacion >= 1 &&
    visita.calificacion <= 5 &&
    typeof visita.fecha === "string" &&
    typeof visita.compa === "string" &&
    typeof visita.volveria === "boolean" &&
    typeof visita.favorita === "boolean"
  );
}

// Devuelve el array de visitas guardado. Valor por defecto: [] (sin datos o datos dañados).
function leerVisitas() {
  try {
    const texto = localStorage.getItem(CLAVE_VISITAS);
    if (texto === null) {
      return [];
    }
    const datos = JSON.parse(texto);
    if (!Array.isArray(datos)) {
      return [];
    }
    return datos.filter(esVisitaValida);
  } catch (error) {
    // JSON dañado o almacenamiento no disponible: se empieza con la lista vacía.
    try {
      localStorage.removeItem(CLAVE_VISITAS);
    } catch (errorAlBorrar) {
      // nada más que hacer
    }
    return [];
  }
}

// Guarda el array de visitas. Devuelve true si se pudo guardar.
function guardarVisitas(visitas) {
  try {
    localStorage.setItem(CLAVE_VISITAS, JSON.stringify(visitas));
    return true;
  } catch (error) {
    return false;
  }
}
