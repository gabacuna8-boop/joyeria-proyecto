# Pasaporte Gallo Pinto

Aplicación web para que Trueno, el perezoso más rápido de Costa Rica, registre las sodas que visita en las siete provincias: qué comió, con quién fue y qué nota le puso. El pasaporte le dice cuántas provincias lleva selladas.

## Enlaces
- **Sitio publicado (GitHub Pages):** https://TU-USUARIO.github.io/pasaporte-gallo-pinto/
- **Repositorio:** https://github.com/TU-USUARIO/pasaporte-gallo-pinto

*(Reemplazá `TU-USUARIO` por tu usuario de GitHub.)*

## Cómo usar la app
1. Completá el formulario "Registrar visita": nombre de la soda, provincia, plato, calificación de 1 a 5, fecha y compa de viaje. Marcá "¿Volvería?" si querés.
2. Si algún dato está mal, aparece un mensaje junto al campo que explica cómo corregirlo.
3. Cada visita válida aparece como tarjeta. Con **Favorita** la marcás o desmarcás, y con **Borrar** la eliminás (pide confirmación).
4. Usá el filtro para ver solo una provincia.
5. El resumen muestra el total de sodas, la calificación promedio y cuántas provincias están selladas. Al sellar las 7 aparece el mensaje de pasaporte completo.
6. Las visitas se guardan en el navegador: al recargar la página todo sigue ahí.

## Estructura de archivos
```
pasaporte-gallo-pinto/
├── index.html
├── README.md
├── css/
│   └── estilos.css
└── js/
    ├── storage.js
    ├── api.js
    ├── ui.js
    └── app.js
```
| Archivo | Responsabilidad |
|---|---|
| `js/storage.js` | Único archivo que usa `localStorage`. Lee con `try...catch` y devuelve `[]` por defecto. |
| `js/api.js` | Único archivo que hace peticiones de red (`fetch`). |
| `js/ui.js` | Crea y actualiza elementos del DOM (tarjetas, resumen, errores, select de compas). |
| `js/app.js` | Estado, validación, eventos y arranque. |

Los scripts se cargan con `defer` en este orden: `storage.js`, `api.js`, `ui.js`, `app.js`.

## API usada
[JSONPlaceholder](https://jsonplaceholder.typicode.com/): `GET https://jsonplaceholder.typicode.com/users`. Los nombres (`name`) de los usuarios llenan el select "Compa de viaje", junto con la opción fija "Fui solo". Si la petición falla, se muestra un aviso y el formulario sigue funcionando con "Fui solo".

## Declaración de uso de IA
Usé Claude (Anthropic) para generar la estructura base del proyecto. Revisé y probé el código, y puedo explicar y modificar cualquier línea.
*(Ajustá este texto a lo que realmente le preguntaste a la IA.)*
