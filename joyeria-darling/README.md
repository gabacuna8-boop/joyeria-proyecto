# 💍 Joyería Darling

**Opción escogida: Opción B — Joyería Darling** (Proyecto final, Ingeniería de Software).

- **Repositorio:** `https://github.com/TU-USUARIO/joyeria-darling` _(reemplaza por el enlace real y verifica que abra en ventana de incógnito)_

Sitio web de una joyería de lujo hecho con **HTML5, CSS3 y JavaScript puro**, sin frameworks ni librerías y sin backend.

## Estructura

```
index.html          Única página (SPA): JavaScript muestra y oculta las vistas
css/styles.css      Estilos, paleta de 5 colores en :root, 3 breakpoints (1000, 700 y 480 px)
js/app.js           Toda la lógica (estado, fetch, carrito, admin, validaciones)
data/productos.json Catálogo base (16 productos, 4 colecciones)
img/                Imágenes locales de los productos (SVG) y placeholder.svg
README.md
```

## Cómo agregar productos

- **Desde el panel de administración** (vista *Administración* → *Agregar producto*): llena el formulario y el producto aparece de inmediato en el sitio. Se guarda en `localStorage`. La imagen se indica con una ruta existente, por ejemplo `img/anillo-selva.svg`; si no existe se muestra `img/placeholder.svg`.
- **Desde el JSON base:** agrega un objeto a `data/productos.json` con `id` único, `nombre`, `precio`, `precioOferta` (o `null`), `stock`, `coleccion`, `imagen` y `descripcion`. Opcional: `"destacado": true` para que salga en el Inicio.

Los productos del JSON no se pueden eliminar, pero sí editar (precio, oferta y stock). Los agregados se pueden editar y eliminar.

## Cómo probar las funciones principales

1. **Clientes:** en el header pulsa **Nuevo**, escribe "Ana" (prueba también "ab" o un nombre repetido para ver los errores). Prueba **Renombrar** y **Eliminar**. Crea un segundo cliente y cambia entre ellos: cada uno tiene su carrito y su historial.
2. **Rutas protegidas:** sin cliente activo, pulsa **Carrito** → aviso y regreso al Inicio. Con cliente y carrito vacío no hay botón Pagar (y `pagar()` también lo valida).
3. **Inicio:** productos destacados y colecciones; al hacer clic en una colección se abre el catálogo filtrado.
4. **Catálogo:** combina filtros de colección, "Solo en oferta" y "Solo con stock". Observa el precio tachado, la etiqueta Oferta y Agotado.
5. **Detalle:** clic en un producto. Prueba una cantidad mayor al stock (mensaje de error). Un producto agotado tiene el botón deshabilitado. Abajo aparece "También te puede gustar".
6. **Carrito:** usa +, − y Eliminar; revisa subtotal, ahorro por ofertas y total; el contador del header suma las unidades. Pulsa **Pagar**: aparece el número de pedido (DAR-0001…), el stock baja, el carrito se vacía y el pedido queda en el historial.
7. **Administración:** envía el formulario vacío para ver los errores junto a cada campo; agrega un producto válido y revisa que aparezca en el catálogo; edita precio/oferta/stock de cualquier producto; elimina uno agregado.
8. **Ajuste por stock:** con un producto en el carrito de Ana, baja su stock en Administración y vuelve al carrito: la cantidad se ajusta y se muestra un aviso.
9. **Persistencia:** recarga la página (F5); clientes, cliente activo, carritos, pedidos y cambios del admin se mantienen. Para reiniciar todo: DevTools → Application → Local Storage → borrar las claves `darling_*`.
10. **Error de carga:** renombra temporalmente `data/productos.json`; el sitio muestra un mensaje claro con botón *Reintentar*.

## Claves de localStorage

`darling_clientes`, `darling_activo`, `darling_carritos`, `darling_pedidos`, `darling_admin` (productos agregados, ediciones de precio/oferta/stock), `darling_contador` (número de pedido).

