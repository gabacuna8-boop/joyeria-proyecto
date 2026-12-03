// ===== 1. DATOS QUE NO CAMBIAN (const) =====
const equipoLocal = "Los Guarumos";
const equipoVisitante = "Los Pizotes";

// ===== 2. ESTADO QUE CAMBIA (let) =====
let golesLocal = 0;            // number
let golesVisitante = 0;        // number
let golesTotales = 0;          // number
let modoNoche = false;         // boolean

// ===== 3. SELECCIÓN DE ELEMENTOS DEL HTML =====
const nombreLocal = document.querySelector("#nombreLocal");
const nombreVisitante = document.querySelector("#nombreVisitante");
const marcadorLocal = document.querySelector("#golesLocal");
const marcadorVisitante = document.querySelector("#golesVisitante");
const mensaje = document.querySelector("#mensaje");
const botonLocal = document.querySelector("#botonLocal");
const botonVisitante = document.querySelector("#botonVisitante");
const botonNoche = document.querySelector("#botonNoche");
const botonReiniciar = document.querySelector("#botonReiniciar");

// ===== 4. ESCRIBIR EL ESTADO INICIAL EN LA PÁGINA =====
nombreLocal.textContent = equipoLocal;
nombreVisitante.textContent = equipoVisitante;
botonLocal.textContent = `Gol de ${equipoLocal}`;
botonVisitante.textContent = `Gol de ${equipoVisitante}`;
marcadorLocal.textContent = golesLocal;
marcadorVisitante.textContent = golesVisitante;
mensaje.textContent = `Goles totales: ${golesTotales}`;

// ===== 5. TIPOS DE DATOS EN LA CONSOLA (typeof) =====
console.log(`Tipo de equipoLocal: ${typeof equipoLocal}`);
console.log(`Tipo de golesLocal: ${typeof golesLocal}`);
console.log(`Tipo de modoNoche: ${typeof modoNoche}`);

// ===== 6. BOTÓN: GOL DEL EQUIPO LOCAL =====
botonLocal.addEventListener("click", () => {
  golesLocal = golesLocal + 1;
  golesTotales = golesLocal + golesVisitante;   // operación aritmética
  marcadorLocal.textContent = golesLocal;
  mensaje.textContent = `Goles totales: ${golesTotales}`;
  console.log(`Gol de ${equipoLocal}. Van ${golesLocal} (total del partido: ${golesTotales})`);
});

// ===== 7. BOTÓN: GOL DEL EQUIPO VISITANTE =====
botonVisitante.addEventListener("click", () => {
  golesVisitante = golesVisitante + 1;
  golesTotales = golesLocal + golesVisitante;   // operación aritmética
  marcadorVisitante.textContent = golesVisitante;
  mensaje.textContent = `Goles totales: ${golesTotales}`;
  console.log(`Gol de ${equipoVisitante}. Van ${golesVisitante} (total del partido: ${golesTotales})`);
});

// ===== 8. BOTÓN: MODO NOCHE (classList) =====
botonNoche.addEventListener("click", () => {
  modoNoche = !modoNoche;                        // cambia true <-> false
  document.body.classList.toggle("modo-noche");  // clase definida en el CSS
  console.log(`Modo noche activado: ${modoNoche}`);
});

// ===== 9. BOTÓN: REINICIAR MARCADOR =====
botonReiniciar.addEventListener("click", () => {
  golesLocal = 0;
  golesVisitante = 0;
  golesTotales = golesLocal + golesVisitante;
  marcadorLocal.textContent = golesLocal;
  marcadorVisitante.textContent = golesVisitante;
  mensaje.textContent = `Goles totales: ${golesTotales}`;
  console.log(`Marcador reiniciado: ${equipoLocal} ${golesLocal} - ${golesVisitante} ${equipoVisitante}`);
});
