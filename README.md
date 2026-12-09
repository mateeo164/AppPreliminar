# LogicFlow

Prototipo educativo en Ionic y Angular. Incluye cursos de Python y JavaScript con ejercicios paso a paso, puntos XP y una pantalla de apariencia con vista previa.

## Ejecutar

Con Node.js 26, npm e Ionic CLI:

```bash
npm ci
ionic serve
```

También puedes usar `npm start`. Entra desde localhost para que el navegador permita derivar la contraseña con Web Crypto.

## Probar el prototipo

1. Crea una cuenta con un usuario y una contraseña de al menos seis caracteres.
2. En Inicio, explora los cursos y la guía interactiva. Elige un curso con el selector ion-segment y abre un ejercicio. Primero completa una línea con print(). Después ordena las líneas de un programa. En el último ejercicio elige qué bloque se ejecuta con cada valor. Cada ejercicio completado suma 20 XP una sola vez y habilita el siguiente.
3. En Ajustes, cambia el tema, el acento, la letra y el tamaño. Pulsa **Guardar apariencia** para conservar los cambios.
4. Cierra sesión y vuelve a entrar para recuperar tu progreso y preferencias.

## Organización

Las actividades comparan el texto, el orden o el bloque elegido con las respuestas definidas en TypeScript. El logo, el favicon y las portadas se cargan desde `src/assets/img`. Cada ejercicio abre con un tutorial de 18 segundos. Pulsa **Practicar** para abrir la instrucción y la actividad. Los videos se sirven desde `src/assets/videos`.

- `home` es la página padre del aula. Sus páginas hijas muestran la ruta, una lección o los ajustes.
- Las nuevas páginas se generaron con `ionic generate page` y la marca reutilizable con `ionic generate component`.
- Ajustes usa `getElementById`, `querySelector`, `addEventListener`, `classList.toggle` y variables CSS para la vista previa. Los listeners se retiran al salir.
- SQLite guarda las cuentas, el progreso y los ajustes de cada persona. sql.js ejecuta SQLite en WebAssembly y guarda los bytes de la base en IndexedDB. Cada perfil del navegador puede tener varias cuentas locales. La sesión vuelve a pedir acceso tras una recarga.
- La contraseña se deriva con PBKDF2 y una sal aleatoria. Desde el acceso puedes crear otra cuenta o iniciar sesión con una existente. Los datos permanecen en este navegador.

`npm run build` genera la versión web en `www/`. Las pruebas se ejecutan con `npm test` después de instalar Chromium de Playwright con `npx playwright install chromium`.
