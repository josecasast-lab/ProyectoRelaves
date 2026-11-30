# Plan de aprendizaje · Relaves

Gantt vivo con curva S y avance por hito. HTML, CSS y JavaScript puros: sin instalación, sin dependencias.

## Archivos

| Archivo | Para qué sirve |
|---|---|
| `index.html` | Gantt, curva S, avance por hito y detalle por tarea con checkbox |
| `setup.html` | Editor: plazos, horas, hitos, agregar/borrar tareas y módulos |
| `plan.json` (o `data/plan.json`) | El plan (módulos, tareas, fechas, avance, línea base) |
| `plan.js` (o `data/plan.js`) | Copia del plan original, solo como respaldo si no se puede leer `plan.json` |
| `app.js`, `style.css` | Código y estilos compartidos |

## Publicar en GitHub Pages

1. Crea un repositorio en GitHub (por ejemplo `plan-relaves`) y sube todo el contenido de esta carpeta a la raíz.
2. En el repositorio: **Settings → Pages → Build and deployment**.
3. En *Source* elige **Deploy from a branch**, rama `main`, carpeta `/ (root)`, y guarda.
4. Espera uno o dos minutos. Tu plan quedará en `https://TU-USUARIO.github.io/plan-relaves/`.

## Cómo se guarda tu avance

- Todo lo que marques o edites se guarda **en el navegador** (localStorage), solo en ese dispositivo.
- Para llevarlo a otro dispositivo o respaldarlo: botón **Descargar plan.json** → reemplaza `plan.json` en el repositorio (subiéndolo desde la web de GitHub, "Add file → Upload files") → en el otro dispositivo usa **Setup → Cargar plan.json del repositorio**.
- Si borras los datos del navegador pierdes el avance local, así que descarga el `plan.json` de vez en cuando.

## Curva S

- **Línea base:** foto del plan al fijarla (al inicio es el plan original). Se cambia con **Setup → Fijar nueva línea base**.
- **Plan vigente:** el plan con las fechas actuales.
- **Real:** acumulado de las tareas completadas, en la fecha de cierre real de cada una.
- Cada tarea aporta según sus horas, repartidas de forma lineal entre su inicio y su fin.

## Probar una fecha distinta

Agrega `?hoy=2027-02-15` a la dirección de `index.html` para ver cómo se vería el plan en esa fecha.

## Abrir sin internet

Si abres `index.html` con doble clic (`file://`), el navegador no deja leer `data/plan.json` y se usa la copia de `data/plan.js`. Todo lo demás funciona igual.
