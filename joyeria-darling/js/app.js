"use strict";

/* =========================================================
   Darling · Joyería  —  JavaScript puro, sin librerías
   Secciones:
   1. Estado y localStorage
   2. Utilidades
   3. Carga de productos (fetch)
   4. Productos (combinar JSON + cambios del admin)
   5. Clientes
   6. Vistas (inicio, catálogo, detalle)
   7. Carrito y pedidos
   8. Panel de administración
   9. Eventos e inicio
   ========================================================= */

const RUTA_JSON = "data/productos.json";
const IMG_RESPALDO = "img/placeholder.svg";

/* ---------- 1. Estado y localStorage ---------- */

function leer(nombre, porDefecto) {
  try {
    const texto = localStorage.getItem("darling_" + nombre);
    return texto ? JSON.parse(texto) : porDefecto;
  } catch (error) {
    return porDefecto;
  }
}

function persistir(nombre) {
  localStorage.setItem("darling_" + nombre, JSON.stringify(estado[nombre]));
}

const estado = {
  base: [],            // productos del JSON
  productos: [],       // JSON + cambios del admin (lo que se muestra)
  clientes: leer("clientes", []),            // [{ id, nombre }]
  activo: leer("activo", null),              // id del cliente activo
  carritos: leer("carritos", {}),            // { idCliente: [{ id, cant }] }
  pedidos: leer("pedidos", {}),              // { idCliente: [pedido] }
  admin: leer("admin", { agregados: [], ediciones: {} }),
  contador: leer("contador", 0),             // para el número de pedido
  filtros: { coleccion: "", oferta: false, stock: false },
  vista: "inicio",
  detalleId: null,
  confirmacion: null,
  clienteEditando: null,
  productoEditando: null
};

if (!estado.clientes.some((c) => c.id === estado.activo)) {
  estado.activo = null;
}

/* ---------- 2. Utilidades ---------- */

const $ = (selector) => document.querySelector(selector);

function dinero(numero) {
  return numero.toLocaleString("es-CR", { style: "currency", currency: "CRC", maximumFractionDigits: 0 });
}

// Evita que el texto escrito por el usuario se interprete como HTML
function esc(texto) {
  const reemplazos = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return String(texto).replace(/[&<>"']/g, (c) => reemplazos[c]);
}

let temporizadorMensaje;
function mensaje(texto, tipo = "info") {
  const caja = $("#mensaje");
  caja.textContent = texto;
  caja.className = "mensaje mensaje-" + tipo;
  caja.hidden = false;
  clearTimeout(temporizadorMensaje);
  temporizadorMensaje = setTimeout(() => { caja.hidden = true; }, 5000);
}

// Muestra los errores junto a cada campo del formulario
function mostrarErrores(formulario, errores) {
  formulario.querySelectorAll("[data-error]").forEach((span) => {
    const campo = span.dataset.error;
    span.textContent = errores[campo] || "";
    const input = formulario.elements[campo];
    if (input) input.classList.toggle("invalido", Boolean(errores[campo]));
  });
}

/* ---------- 3. Carga de productos (fetch) ---------- */

async function cargarProductos() {
  $("#estado-carga").hidden = false;
  $("#estado-error").hidden = true;
  try {
    const respuesta = await fetch(RUTA_JSON);
    if (!respuesta.ok) throw new Error("el servidor respondió " + respuesta.status);
    const datos = await respuesta.json();
    if (!Array.isArray(datos) || datos.length === 0) throw new Error("el archivo no tiene productos");
    estado.base = datos;
    calcularProductos();
    llenarColecciones();
    $("#estado-carga").hidden = true;
    renderClientes();
    mostrarVista("inicio");
  } catch (error) {
    $("#estado-carga").hidden = true;
    $("#estado-error").hidden = false;
    $("#texto-error").textContent =
      "Motivo: " + error.message + ". Abre el proyecto con Live Server (no con doble clic) y revisa que exista " + RUTA_JSON + ".";
  }
}

/* ---------- 4. Productos ---------- */

// Combina los productos del JSON con las ediciones y los productos agregados
function calcularProductos() {
  const delJson = estado.base.map((p) => ({ ...p, ...(estado.admin.ediciones[p.id] || {}), origen: "JSON" }));
  const agregados = estado.admin.agregados.map((p) => ({ ...p, origen: "Agregado" }));
  estado.productos = delJson.concat(agregados);
}

// Guarda un cambio (precio, oferta, stock) en el producto correspondiente
function cambiarProducto(id, cambios) {
  const agregado = estado.admin.agregados.find((p) => p.id === id);
  if (agregado) {
    Object.assign(agregado, cambios);
  } else {
    estado.admin.ediciones[id] = { ...(estado.admin.ediciones[id] || {}), ...cambios };
  }
  persistir("admin");
  calcularProductos();
}

const buscar = (id) => estado.productos.find((p) => p.id === id);
const colecciones = () => [...new Set(estado.productos.map((p) => p.coleccion))];
const enOferta = (p) => p.precioOferta !== null && p.precioOferta !== undefined && p.precioOferta < p.precio;
const precioUnitario = (p) => (enOferta(p) ? p.precioOferta : p.precio);

function precioHTML(p) {
  if (enOferta(p)) {
    return `<span class="precio-tachado">${dinero(p.precio)}</span><span class="precio-oferta">${dinero(p.precioOferta)}</span>`;
  }
  return `<span>${dinero(p.precio)}</span>`;
}

function llenarColecciones() {
  const opciones = colecciones().map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join("");
  $("#filtro-coleccion").innerHTML = '<option value="">Todas las colecciones</option>' + opciones;
  $("#p-coleccion").innerHTML = '<option value="">Elige una colección</option>' + opciones;
}

/* ---------- 5. Clientes ---------- */

const clienteActivo = () => estado.clientes.find((c) => c.id === estado.activo);

function renderClientes() {
  const opciones = estado.clientes
    .map((c) => `<option value="${c.id}">${esc(c.nombre)}</option>`)
    .join("");
  const select = $("#select-cliente");
  select.innerHTML = '<option value="">— Sin cliente —</option>' + opciones;
  select.value = estado.activo || "";
  $("#btn-renombrar").disabled = !estado.activo;
  $("#btn-eliminar").disabled = !estado.activo;
  $("#pista-cliente").hidden = estado.clientes.length > 0;
  actualizarContador();
}

function validarCliente(nombre, idActual) {
  const errores = {};
  const limpio = nombre.trim();
  if (limpio === "") {
    errores.nombre = "El nombre es obligatorio.";
  } else if (limpio.length < 3 || limpio.length > 30) {
    errores.nombre = "El nombre debe tener entre 3 y 30 caracteres.";
  } else if (estado.clientes.some((c) => c.id !== idActual && c.nombre.toLowerCase() === limpio.toLowerCase())) {
    errores.nombre = "Ya existe un cliente con ese nombre.";
  }
  return errores;
}

function abrirDialogoCliente(renombrar) {
  const formulario = $("#form-cliente");
  estado.clienteEditando = renombrar ? estado.activo : null;
  $("#titulo-cliente").textContent = renombrar ? "Renombrar cliente" : "Nuevo cliente";
  formulario.elements.nombre.value = renombrar ? clienteActivo().nombre : "";
  mostrarErrores(formulario, {});
  $("#dlg-cliente").showModal();
}

function guardarCliente(evento) {
  evento.preventDefault();
  const formulario = evento.target;
  const nombre = formulario.elements.nombre.value.trim();
  const errores = validarCliente(nombre, estado.clienteEditando);
  mostrarErrores(formulario, errores);
  if (Object.keys(errores).length > 0) return;

  if (estado.clienteEditando) {
    clienteActivo().nombre = nombre;
    mensaje("Cliente renombrado.", "ok");
  } else {
    const nuevo = { id: "c" + Date.now(), nombre };
    estado.clientes.push(nuevo);
    estado.activo = nuevo.id;
    persistir("activo");
    mensaje("Cliente creado y seleccionado.", "ok");
  }
  persistir("clientes");
  $("#dlg-cliente").close();
  cambioDeCliente();
}

function eliminarCliente() {
  const cliente = clienteActivo();
  if (!cliente) return;
  if (!confirm(`¿Eliminar a "${cliente.nombre}"? Se borrarán su carrito y su historial de pedidos.`)) return;
  estado.clientes = estado.clientes.filter((c) => c.id !== cliente.id);
  delete estado.carritos[cliente.id];
  delete estado.pedidos[cliente.id];
  estado.activo = null;
  ["clientes", "activo", "carritos", "pedidos"].forEach(persistir);
  mensaje("Cliente eliminado.", "ok");
  cambioDeCliente();
}

function seleccionarCliente(id) {
  estado.activo = id || null;
  persistir("activo");
  cambioDeCliente();
}

// Se llama cada vez que cambia el cliente activo
function cambioDeCliente() {
  estado.confirmacion = null;
  renderClientes();
  if (estado.vista === "carrito") mostrarVista("carrito");
}

/* ---------- 6. Vistas ---------- */

function mostrarVista(nombre) {
  if (estado.base.length === 0) return;   // el catálogo aún no cargó
  if (nombre === "carrito" && !estado.activo) {
    mensaje("Elige o crea un cliente para ver el carrito.", "error");
    nombre = "inicio";
  }
  if (nombre !== "carrito") estado.confirmacion = null;
  estado.vista = nombre;

  document.querySelectorAll(".vista").forEach((v) => { v.hidden = v.id !== "vista-" + nombre; });
  document.querySelectorAll(".menu [data-vista]").forEach((b) => {
    const activo = b.dataset.vista === nombre || (nombre === "detalle" && b.dataset.vista === "catalogo");
    if (activo) b.setAttribute("aria-current", "page");
    else b.removeAttribute("aria-current");
  });

  if (nombre === "inicio") renderInicio();
  if (nombre === "catalogo") renderCatalogo();
  if (nombre === "detalle") renderDetalle();
  if (nombre === "carrito") renderCarrito();
  if (nombre === "admin") renderAdmin();
  window.scrollTo({ top: 0 });
}

function tarjeta(p) {
  const agotado = p.stock <= 0;
  return `
    <article class="tarjeta${agotado ? " agotado" : ""}" data-accion="ver" data-id="${p.id}">
      <div class="tarjeta-img">
        <img src="${esc(p.imagen)}" alt="${esc(p.nombre)}" loading="lazy">
        ${enOferta(p) ? '<span class="etiqueta etiqueta-oferta">Oferta</span>' : ""}
        ${agotado ? '<span class="etiqueta etiqueta-agotado">Agotado</span>' : ""}
      </div>
      <div class="tarjeta-info">
        <p class="coleccion-nombre">${esc(p.coleccion)}</p>
        <h4>${esc(p.nombre)}</h4>
        <p class="precio">${precioHTML(p)}</p>
        <button type="button" class="btn btn-secundario">Ver detalle</button>
      </div>
    </article>`;
}

function renderInicio() {
  let destacados = estado.productos.filter((p) => p.destacado);
  if (destacados.length === 0) destacados = estado.productos.slice(0, 4);
  $("#grid-destacados").innerHTML = destacados.map(tarjeta).join("");

  $("#grid-colecciones").innerHTML = colecciones()
    .map((c) => {
      const cantidad = estado.productos.filter((p) => p.coleccion === c).length;
      return `<button type="button" class="coleccion" data-accion="coleccion" data-coleccion="${esc(c)}">
                ${esc(c)}<small>${cantidad} piezas</small></button>`;
    })
    .join("");
}

function renderCatalogo() {
  const f = estado.filtros;
  $("#filtro-coleccion").value = f.coleccion;
  $("#filtro-oferta").checked = f.oferta;
  $("#filtro-stock").checked = f.stock;

  const lista = estado.productos.filter(
    (p) => (!f.coleccion || p.coleccion === f.coleccion) && (!f.oferta || enOferta(p)) && (!f.stock || p.stock > 0)
  );
  $("#resultados").textContent = lista.length === 0
    ? "Ningún producto coincide con los filtros. Prueba quitando alguno."
    : `${lista.length} producto(s)`;
  $("#grid-catalogo").innerHTML = lista.map(tarjeta).join("");
}

function verDetalle(id) {
  estado.detalleId = id;
  mostrarVista("detalle");
}

function renderDetalle() {
  const p = buscar(estado.detalleId);
  if (!p) { mostrarVista("catalogo"); return; }
  const agotado = p.stock <= 0;

  $("#detalle-contenido").innerHTML = `
    <article class="detalle">
      <div class="detalle-img">
        <img src="${esc(p.imagen)}" alt="${esc(p.nombre)}">
        ${enOferta(p) ? '<span class="etiqueta etiqueta-oferta">Oferta</span>' : ""}
      </div>
      <div class="detalle-info">
        <p class="coleccion-nombre">Colección ${esc(p.coleccion)}</p>
        <h2>${esc(p.nombre)}</h2>
        <p class="precio">${precioHTML(p)}</p>
        <p>${esc(p.descripcion || "")}</p>
        <p><strong>Unidades disponibles:</strong> ${agotado ? '<span class="agotado-texto">Agotado</span>' : p.stock}</p>
        <form id="form-agregar" class="detalle-form" novalidate>
          <div class="campo">
            <label for="cantidad">Cantidad</label>
            <input id="cantidad" type="number" min="1" max="${Math.max(p.stock, 1)}" value="1" ${agotado ? "disabled" : ""}>
          </div>
          <button type="submit" class="btn" ${agotado ? "disabled" : ""}>Agregar al carrito</button>
        </form>
      </div>
    </article>`;

  const relacionados = estado.productos.filter((r) => r.coleccion === p.coleccion && r.id !== p.id).slice(0, 4);
  $("#relacionados").hidden = relacionados.length === 0;
  $("#grid-relacionados").innerHTML = relacionados.map(tarjeta).join("");
}

/* ---------- 7. Carrito y pedidos ---------- */

function carritoActivo() {
  if (!estado.carritos[estado.activo]) estado.carritos[estado.activo] = [];
  return estado.carritos[estado.activo];
}

function actualizarContador() {
  const unidades = estado.activo ? carritoActivo().reduce((suma, l) => suma + l.cant, 0) : 0;
  $("#contador-carrito").textContent = unidades;
}

function agregarAlCarrito(id, cantidad) {
  if (!estado.activo) {
    mensaje("Elige o crea un cliente antes de agregar productos al carrito.", "error");
    return;
  }
  const p = buscar(id);
  const carrito = carritoActivo();
  const linea = carrito.find((l) => l.id === id);
  const enCarrito = linea ? linea.cant : 0;

  if (enCarrito + cantidad > p.stock) {
    const extra = enCarrito > 0 ? ` (ya tienes ${enCarrito} en el carrito)` : "";
    mensaje(`Solo hay ${p.stock} unidad(es) disponibles de ${p.nombre}${extra}.`, "error");
    return;
  }
  if (linea) linea.cant += cantidad;
  else carrito.push({ id, cant: cantidad });

  persistir("carritos");
  actualizarContador();
  mensaje(`${p.nombre} se agregó al carrito.`, "ok");
}

function cambiarCantidad(id, cambio) {
  const linea = carritoActivo().find((l) => l.id === id);
  const p = buscar(id);
  if (!linea || !p) return;
  const nueva = linea.cant + cambio;
  if (nueva > p.stock) {
    mensaje(`Solo hay ${p.stock} unidad(es) disponibles de ${p.nombre}.`, "error");
    return;
  }
  if (nueva < 1) return;
  linea.cant = nueva;
  persistir("carritos");
  actualizarContador();
  renderCarrito();
}

function quitarDelCarrito(id) {
  estado.carritos[estado.activo] = carritoActivo().filter((l) => l.id !== id);
  persistir("carritos");
  actualizarContador();
  renderCarrito();
}

// Si el administrador bajó el stock (o eliminó un producto), se ajusta el carrito y se avisa
function ajustarCarrito() {
  const avisos = [];
  estado.carritos[estado.activo] = carritoActivo().filter((linea) => {
    const p = buscar(linea.id);
    if (!p) {
      avisos.push("Un producto ya no está disponible y se quitó del carrito.");
      return false;
    }
    if (linea.cant > p.stock) {
      avisos.push(p.stock === 0
        ? `${p.nombre} está agotado y se quitó del carrito.`
        : `La cantidad de ${p.nombre} se ajustó a ${p.stock} por el stock disponible.`);
      linea.cant = p.stock;
    }
    return linea.cant > 0;
  });
  if (avisos.length > 0) {
    persistir("carritos");
    actualizarContador();
    mensaje(avisos.join(" "), "aviso");
  }
}

function lineasDetalladas() {
  return carritoActivo()
    .map((l) => ({ p: buscar(l.id), cant: l.cant }))
    .filter((l) => l.p);
}

function totales(lineas) {
  let subtotal = 0;
  let ahorro = 0;
  lineas.forEach(({ p, cant }) => {
    subtotal += p.precio * cant;
    if (enOferta(p)) ahorro += (p.precio - p.precioOferta) * cant;
  });
  return { subtotal, ahorro, total: subtotal - ahorro };
}

function lineaHTML({ p, cant }) {
  return `
    <article class="linea">
      <img src="${esc(p.imagen)}" alt="${esc(p.nombre)}">
      <div>
        <h4>${esc(p.nombre)}</h4>
        <p class="precio">${precioHTML(p)} <small>c/u</small></p>
      </div>
      <div class="cantidad">
        <button type="button" class="btn-cant" data-accion="menos" data-id="${p.id}" aria-label="Quitar una unidad" ${cant <= 1 ? "disabled" : ""}>−</button>
        <span>${cant}</span>
        <button type="button" class="btn-cant" data-accion="mas" data-id="${p.id}" aria-label="Agregar una unidad">+</button>
      </div>
      <p class="linea-subtotal">${dinero(precioUnitario(p) * cant)}</p>
      <button type="button" class="btn-texto" data-accion="quitar" data-id="${p.id}">Eliminar</button>
    </article>`;
}

function pedidoHTML(pedido) {
  const fecha = new Date(pedido.fecha).toLocaleString("es-CR", { dateStyle: "medium", timeStyle: "short" });
  const items = pedido.lineas
    .map((l) => `<li>${l.cant} × ${esc(l.nombre)} — ${dinero(l.precio * l.cant)}</li>`)
    .join("");
  return `
    <article class="pedido">
      <div class="pedido-cabecera"><strong>Pedido ${pedido.numero}</strong><span>${fecha}</span></div>
      <ul>${items}</ul>
      <p class="pedido-total">Total: ${dinero(pedido.total)}</p>
    </article>`;
}

function renderCarrito() {
  $("#nombre-cliente-carrito").textContent = clienteActivo().nombre;
  const contenido = $("#carrito-contenido");

  if (estado.confirmacion) {
    contenido.innerHTML = `
      <div class="confirmacion">
        <h3>¡Gracias por tu compra!</h3>
        <p>Tu número de pedido es <strong>${estado.confirmacion.numero}</strong>.</p>
        ${pedidoHTML(estado.confirmacion)}
        <button type="button" class="btn" data-accion="vista" data-vista="catalogo">Seguir comprando</button>
      </div>`;
  } else {
    ajustarCarrito();
    const lineas = lineasDetalladas();
    if (lineas.length === 0) {
      contenido.innerHTML = `
        <div class="vacio">
          <p>Tu carrito está vacío. Agrega alguna pieza del catálogo.</p>
          <button type="button" class="btn" data-accion="vista" data-vista="catalogo">Ver catálogo</button>
        </div>`;
    } else {
      const t = totales(lineas);
      contenido.innerHTML = `
        <div class="carrito-grid">
          <div class="lineas">${lineas.map(lineaHTML).join("")}</div>
          <aside class="resumen">
            <h3>Resumen</h3>
            <dl>
              <div><dt>Subtotal</dt><dd>${dinero(t.subtotal)}</dd></div>
              <div class="ahorro"><dt>Ahorro por ofertas</dt><dd>${t.ahorro > 0 ? "−" : ""}${dinero(t.ahorro)}</dd></div>
              <div class="total"><dt>Total</dt><dd>${dinero(t.total)}</dd></div>
            </dl>
            <button type="button" class="btn btn-ancho" data-accion="pagar">Pagar</button>
          </aside>
        </div>`;
    }
  }

  const historial = estado.pedidos[estado.activo] || [];
  $("#historial").innerHTML = historial.length === 0
    ? "<p>Este cliente todavía no tiene pedidos.</p>"
    : historial.map(pedidoHTML).join("");
}

function pagar() {
  if (!estado.activo) {
    mensaje("Elige o crea un cliente para pagar.", "error");
    mostrarVista("inicio");
    return;
  }
  ajustarCarrito();
  const lineas = lineasDetalladas();
  if (lineas.length === 0) {
    mensaje("No puedes pagar con el carrito vacío.", "error");
    renderCarrito();
    return;
  }

  const t = totales(lineas);
  estado.contador += 1;
  const pedido = {
    numero: "DAR-" + String(estado.contador).padStart(4, "0"),
    fecha: new Date().toISOString(),
    lineas: lineas.map(({ p, cant }) => ({ nombre: p.nombre, cant, precio: precioUnitario(p) })),
    ahorro: t.ahorro,
    total: t.total
  };

  lineas.forEach(({ p, cant }) => cambiarProducto(p.id, { stock: p.stock - cant }));
  if (!estado.pedidos[estado.activo]) estado.pedidos[estado.activo] = [];
  estado.pedidos[estado.activo].unshift(pedido);
  estado.carritos[estado.activo] = [];
  estado.confirmacion = pedido;

  ["contador", "pedidos", "carritos"].forEach(persistir);
  actualizarContador();
  renderCarrito();
  window.scrollTo({ top: 0 });
}

/* ---------- 8. Panel de administración ---------- */

// Reglas de precio, oferta y stock (se usan al agregar y al editar)
function validarNumeros(datos) {
  const errores = {};
  const precio = Number(datos.precio);
  const oferta = Number(datos.precioOferta);
  const stock = Number(datos.stock);
  const precioValido = datos.precio !== "" && precio > 0;

  if (!precioValido) errores.precio = "El precio debe ser mayor que 0.";
  if (datos.precioOferta !== "" && (!(oferta > 0) || (precioValido && oferta >= precio))) {
    errores.precioOferta = "La oferta debe estar vacía o ser mayor que 0 y menor que el precio.";
  }
  if (datos.stock === "" || !Number.isInteger(stock) || stock < 0) {
    errores.stock = "El stock debe ser un número entero mayor o igual a 0.";
  }
  return errores;
}

function validarProducto(datos) {
  const errores = validarNumeros(datos);
  if (datos.nombre.trim() === "") errores.nombre = "El nombre es obligatorio.";
  if (!colecciones().includes(datos.coleccion)) errores.coleccion = "Elige una colección de la lista.";
  if (datos.imagen.trim() === "") errores.imagen = "La ruta de la imagen es obligatoria.";
  return errores;
}

function renderAdmin() {
  $("#tabla-productos").innerHTML = estado.productos
    .map((p) => `
      <tr>
        <td>${p.id}</td>
        <td><img src="${esc(p.imagen)}" alt="${esc(p.nombre)}"></td>
        <td>${esc(p.nombre)}</td>
        <td>${esc(p.coleccion)}</td>
        <td>${dinero(p.precio)}</td>
        <td>${enOferta(p) ? dinero(p.precioOferta) : "—"}</td>
        <td>${p.stock}</td>
        <td>${p.origen}</td>
        <td>
          <button type="button" class="btn-texto" data-accion="editar" data-id="${p.id}">Editar</button>
          ${p.origen === "Agregado" ? `<button type="button" class="btn-texto" data-accion="borrar" data-id="${p.id}">Eliminar</button>` : ""}
        </td>
      </tr>`)
    .join("");
}

function agregarProducto(evento) {
  evento.preventDefault();
  const formulario = evento.target;
  const datos = Object.fromEntries(new FormData(formulario));
  const errores = validarProducto(datos);
  mostrarErrores(formulario, errores);
  if (Object.keys(errores).length > 0) return;

  // El id nunca se repite, aunque se elimine un producto agregado
  const maxBase = Math.max(0, ...estado.base.map((p) => p.id));
  const id = Math.max(maxBase, estado.admin.ultimoId || 0) + 1;
  estado.admin.ultimoId = id;
  estado.admin.agregados.push({
    id,
    nombre: datos.nombre.trim(),
    precio: Number(datos.precio),
    precioOferta: datos.precioOferta === "" ? null : Number(datos.precioOferta),
    stock: Number(datos.stock),
    coleccion: datos.coleccion,
    imagen: datos.imagen.trim(),
    descripcion: datos.descripcion.trim()
  });
  persistir("admin");
  calcularProductos();
  formulario.reset();
  renderAdmin();
  mensaje("Producto agregado. Ya aparece en el catálogo.", "ok");
}

function abrirEditar(id) {
  const p = buscar(id);
  const formulario = $("#form-editar");
  estado.productoEditando = id;
  $("#titulo-editar").textContent = "Editar " + p.nombre;
  formulario.elements.precio.value = p.precio;
  formulario.elements.precioOferta.value = enOferta(p) ? p.precioOferta : "";
  formulario.elements.stock.value = p.stock;
  mostrarErrores(formulario, {});
  $("#dlg-editar").showModal();
}

function guardarEdicion(evento) {
  evento.preventDefault();
  const formulario = evento.target;
  const datos = Object.fromEntries(new FormData(formulario));
  const errores = validarNumeros(datos);
  mostrarErrores(formulario, errores);
  if (Object.keys(errores).length > 0) return;

  cambiarProducto(estado.productoEditando, {
    precio: Number(datos.precio),
    precioOferta: datos.precioOferta === "" ? null : Number(datos.precioOferta),
    stock: Number(datos.stock)
  });
  $("#dlg-editar").close();
  renderAdmin();
  mensaje("Producto actualizado.", "ok");
}

function borrarProducto(id) {
  const p = buscar(id);
  if (!p || p.origen !== "Agregado") return;   // los del JSON base no se eliminan
  if (!confirm(`¿Eliminar "${p.nombre}"?`)) return;
  estado.admin.agregados = estado.admin.agregados.filter((x) => x.id !== id);
  persistir("admin");
  calcularProductos();
  renderAdmin();
  mensaje("Producto eliminado.", "ok");
}

/* ---------- 9. Eventos e inicio ---------- */

// Un solo listener de clic para todos los botones con data-accion
document.addEventListener("click", (evento) => {
  const elemento = evento.target.closest("[data-accion]");
  if (!elemento) return;
  const id = Number(elemento.dataset.id);

  switch (elemento.dataset.accion) {
    case "vista": mostrarVista(elemento.dataset.vista); break;
    case "ver": verDetalle(id); break;
    case "coleccion":
      estado.filtros = { coleccion: elemento.dataset.coleccion, oferta: false, stock: false };
      mostrarVista("catalogo");
      break;
    case "mas": cambiarCantidad(id, 1); break;
    case "menos": cambiarCantidad(id, -1); break;
    case "quitar": quitarDelCarrito(id); break;
    case "pagar": pagar(); break;
    case "editar": abrirEditar(id); break;
    case "borrar": borrarProducto(id); break;
    case "nuevo-cliente": abrirDialogoCliente(false); break;
    case "renombrar-cliente": abrirDialogoCliente(true); break;
    case "eliminar-cliente": eliminarCliente(); break;
    case "cerrar-dialogo": elemento.closest("dialog").close(); break;
    case "reintentar": cargarProductos(); break;
  }
});

// Agregar al carrito desde el detalle (el formulario se genera dinámicamente)
document.addEventListener("submit", (evento) => {
  if (evento.target.id !== "form-agregar") return;
  evento.preventDefault();
  const cantidad = Number($("#cantidad").value);
  if (!Number.isInteger(cantidad) || cantidad < 1) {
    mensaje("La cantidad debe ser un número entero de al menos 1.", "error");
    return;
  }
  agregarAlCarrito(estado.detalleId, cantidad);
});

$("#select-cliente").addEventListener("change", (e) => seleccionarCliente(e.target.value));
$("#form-cliente").addEventListener("submit", guardarCliente);
$("#form-producto").addEventListener("submit", agregarProducto);
$("#form-editar").addEventListener("submit", guardarEdicion);
$("#form-filtros").addEventListener("submit", (e) => e.preventDefault());

$("#filtro-coleccion").addEventListener("change", (e) => { estado.filtros.coleccion = e.target.value; renderCatalogo(); });
$("#filtro-oferta").addEventListener("change", (e) => { estado.filtros.oferta = e.target.checked; renderCatalogo(); });
$("#filtro-stock").addEventListener("change", (e) => { estado.filtros.stock = e.target.checked; renderCatalogo(); });

// Si una imagen no existe, se muestra la imagen de respaldo
document.addEventListener("error", (e) => {
  if (e.target.tagName === "IMG" && !e.target.src.endsWith(IMG_RESPALDO)) e.target.src = IMG_RESPALDO;
}, true);

cargarProductos();
