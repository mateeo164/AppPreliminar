# LogicFlow

**Autores** · Mateo Almeida y Jonathan Cunguan

LogicFlow es un videojuego educativo en desarrollo para aprender a programar en una granja de pixel art. El jugador guía a Flow, un pequeño robot, y ve cómo el orden de sus instrucciones cambia lo que ocurre en la parcela.

![Inicio de LogicFlow con el granero de Mi ruta, el molino de Retos y la parcela de práctica](docs/inicio.png)

## Cómo ejecutar la aplicación

Necesitas [Git](https://git-scm.com/), [Node.js](https://nodejs.org/) con npm y un navegador moderno. Probamos el proyecto con Node.js 26 y npm 12. Las herramientas de Ionic y Angular que necesita la aplicación se instalan con las dependencias del proyecto.

Abre una terminal y ejecuta estos comandos. Si ya tienes el repositorio, abre la carpeta que contiene `package.json` y empieza en `npm ci`.

```bash
git clone https://github.com/mateeo164/AppPreliminar.git
cd AppPreliminar
npm ci
npm start
```

Abre [http://localhost:4200](http://localhost:4200) y deja la terminal abierta mientras juegas. Para detener el servidor, pulsa **Ctrl + C**.

Si el puerto 4200 está ocupado, usa `npm start -- --port 4300` y abre [http://localhost:4300](http://localhost:4300).

> **Guardado local.** Las cuentas, los XP, las estrellas y los ajustes se guardan en el navegador mediante SQLite e IndexedDB. Para recuperar tu partida, utiliza el mismo perfil del navegador, la misma dirección y el mismo puerto. Si borras los datos del sitio, perderás la partida local.

## Tu primera cosecha

1. Crea una cuenta con un usuario y una contraseña de al menos ocho caracteres. Confirma la contraseña y pulsa **Continuar**.
2. Elige tu apodo, el nombre de tu granja, tu nivel de experiencia y el lenguaje con el que quieres empezar.
3. En **Inicio**, abre **Mi parcela**. Escribe una orden por línea en **Tu programa** o usa los botones del editor.

```text
sembrar()
regar()
cosechar()
```

4. Pulsa **Ejecutar**. Verás aparecer los brotes, madurar las hortalizas y llenarse la cesta.
5. Prueba a poner `regar()` antes de `sembrar()`. Flow señalará la línea que debes corregir.

El editor de la parcela reconoce únicamente esas tres órdenes. Cada ejecución comienza con la tierra vacía y la práctica se reinicia al salir.

## Qué incluye el prototipo

- **Mi ruta** ofrece cinco ejercicios guiados de Python y JavaScript. Cada ejercicio nuevo suma 20 XP y abre el siguiente del curso.
- **Retos** propone seis desafíos en tres islas. Cada primera victoria otorga una estrella. Puedes repetir los niveles desbloqueados.
- **Ajustes** permite editar el perfil y cambiar el tema, los colores, la fuente y el tamaño del texto.

## Objetivos para las próximas versiones

Queremos que el jugador pase de escribir tres órdenes a diseñar un programa que mantenga en marcha toda la granja. Estos son los objetivos previstos para las siguientes etapas.

| Etapa | Objetivo |
| --- | --- |
| Aprendizaje | Incorporar variables, condiciones, bucles y funciones a la parcela. Por ejemplo, programar a Flow para que riegue solo cuando la tierra esté seca. |
| Simulación | Conservar el estado de los cultivos entre sesiones, administrar semillas y cosechas, y desbloquear nuevas parcelas y herramientas. |
| Despliegue web | Publicar una versión accesible por HTTPS, con cuentas en línea y sincronización del progreso entre dispositivos. |
| Publicación móvil | Preparar compilaciones firmadas con Capacitor, probarlas en dispositivos reales y distribuirlas en Google Play y App Store. |

## Si npm no puede verificar el certificado en Windows

Si aparece `UNABLE_TO_VERIFY_LEAF_SIGNATURE` durante la instalación y usas Node.js 26, abre PowerShell en la carpeta del proyecto y ejecuta lo siguiente para usar los certificados de confianza de Windows en esa sesión.

```powershell
$env:NODE_USE_SYSTEM_CA = '1'
npm ci
npm start
```

## Pruebas y compilación

Desde la raíz del proyecto puedes ejecutar las comprobaciones de calidad, las pruebas unitarias y las pruebas de navegador.

```bash
npm run lint
npm run test:unit
npx playwright install chromium
npm run test:e2e
```

Playwright inicia el servidor local si hace falta. Instala Chromium una sola vez por versión de Playwright.

Para generar la versión web de producción, ejecuta `npm run build`. El resultado queda en `www/`, listo para alojarse en un servidor web con HTTPS y redirección de las rutas de la aplicación a `index.html`. El APK de depuración de `dist/` corresponde a una versión anterior del prototipo.
