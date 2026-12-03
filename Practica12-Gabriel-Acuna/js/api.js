
const URL_COMPAS = "https://jsonplaceholder.typicode.com/users";

// Devuelve un array con los nombres (name) de los usuarios.
// Lanza un error si la respuesta no es 2xx o no tiene el formato esperado.
async function pedirCompas() {
  const respuesta = await fetch(URL_COMPAS);
  if (!respuesta.ok) {
    throw new Error("Error " + respuesta.status + " al pedir los compas de viaje");
  }

  const usuarios = await respuesta.json();
  if (!Array.isArray(usuarios)) {
    throw new Error("La respuesta de los compas no tiene el formato esperado");
  }

  return usuarios
    .map(function (usuario) {
      return usuario && usuario.name;
    })
    .filter(function (nombre) {
      return typeof nombre === "string" && nombre !== "";
    });
}
