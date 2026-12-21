import { expect, type Page, test } from '@playwright/test';
import { pbkdf2Sync } from 'node:crypto';
import initSqlJs from 'sql.js';

async function credenciales(page: Page, usuario: string) {
  await page.getByRole('textbox', { name: 'Usuario', exact: true }).fill(usuario);
  await page.getByLabel('Contraseña', { exact: true }).fill('python123');
}

async function crearCuenta(page: Page, usuario: string) {
  await credenciales(page, usuario);
  await page.getByLabel('Confirmar contraseña', { exact: true }).fill('python123');
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  await page.getByRole('button', { name: 'Crear cuenta', exact: true }).click();
}

test('valida las contraseñas y recuerda el perfil de la granja después de editarlo', async ({ page }) => {
  const apodo = page.getByRole('textbox', { name: 'Apodo', exact: true });
  const granja = page.getByRole('textbox', { name: 'Nombre de la granja', exact: true });
  const experiencia = page.getByRole('combobox', { name: 'Experiencia', exact: true });
  const lenguaje = page.getByRole('combobox', { name: 'Lenguaje inicial', exact: true });
  const ajustes = page.getByRole('link', { name: 'Ajustes', exact: true });

  await page.goto('/acceso');
  await credenciales(page, 'Eva');
  await page.getByLabel('Confirmar contraseña', { exact: true }).fill('otra123');
  await page.getByRole('button', { name: 'Continuar' }).click();
  await expect(page.getByRole('alert')).toContainText(/no coinciden/i);
  await expect(apodo).toBeHidden();
  await credenciales(page, 'Eva');
  await page.getByLabel('Confirmar contraseña', { exact: true }).fill('python123');
  await page.getByRole('button', { name: 'Continuar' }).click();
  await expect(apodo).toHaveValue('Eva');
  await expect(granja).toHaveValue('Valle Verde');
  await apodo.fill('Evi');
  await granja.fill('El Roble');
  await experiencia.selectOption({ label: 'Intermedio' });
  await lenguaje.selectOption('javascript');
  await page.getByRole('button', { name: 'Crear cuenta', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'El Roble', level: 1 })).toBeVisible();

  await ajustes.click();
  await expect(apodo).toHaveValue('Evi');
  await expect(granja).toHaveValue('El Roble');
  await expect(experiencia.locator('option:checked')).toHaveText('Intermedio');
  await expect(lenguaje).toHaveValue('javascript');
  await apodo.fill('Evita');
  await granja.fill('Los Pinos');
  await experiencia.selectOption({ label: 'Avanzado' });
  await lenguaje.selectOption('python');
  await page.getByRole('button', { name: 'Guardar perfil' }).click();
  await expect(page.getByRole('status')).toContainText('Perfil guardado');

  await page.getByRole('button', { name: 'Salir' }).click();
  await expect(page.getByRole('heading', { name: 'Inicia sesión' })).toBeVisible();
  await page.reload();
  await credenciales(page, 'Eva');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page.getByRole('heading', { name: 'Los Pinos', level: 1 })).toBeVisible();
  await ajustes.click();
  await expect(apodo).toHaveValue('Evita');
  await expect(granja).toHaveValue('Los Pinos');
  await expect(experiencia.locator('option:checked')).toHaveText('Avanzado');
  await expect(lenguaje).toHaveValue('python');
});

test('crea una cuenta, resuelve un reto y recupera sus cambios al volver a entrar', async ({ page }) => {
  await page.goto('/aula/ajustes');
  await expect(page.getByRole('heading', { name: 'Crea tu cuenta' })).toBeVisible();
  await crearCuenta(page, 'Ana');

  await expect(page.getByRole('heading', { name: 'Valle Verde', level: 1 })).toBeVisible();
  await page.getByText('Cómo es un ejercicio', { exact: true }).click();
  await expect(page.getByText('Mira el ejemplo y pulsa Practicar.', { exact: false })).toBeVisible();
  const explorar = page.getByRole('region', { name: 'Explora los cursos' });
  await explorar.locator('ion-segment-button').filter({ hasText: 'JavaScript' }).click();
  await expect(explorar.getByRole('listitem').filter({ hasText: 'Constantes' })).toBeVisible();
  await explorar.getByRole('link', { name: 'Ir al curso de JavaScript' }).click();
  await expect(page.getByRole('region', { name: 'Ejercicios de JavaScript' })).toBeVisible();
  await page
    .getByRole('tablist', { name: 'Cursos', exact: true })
    .locator('ion-segment-button')
    .filter({ hasText: 'Python' })
    .click();
  await expect(page.getByRole('complementary').getByText('Hola, Ana', { exact: true })).toBeVisible();
  await expect(page.getByText('Pendiente del ejercicio anterior')).toHaveCount(2);
  await page.getByRole('link', { name: 'Abrir Mostrar texto' }).click();
  const mision = (titulo: string) =>
    page.locator('.taller').filter({ has: page.getByRole('heading', { name: titulo }) });
  let taller = mision('Mostrar texto');
  const comprobarVideo = async (archivo: string) => {
    const video = taller.locator('video');
    await expect(taller.getByRole('region', { name: 'Instrucción' })).toHaveCount(0);
    await expect(taller.getByRole('region', { name: 'Actividad' })).toHaveCount(0);
    await expect(video).toHaveAttribute('poster', 'assets/img/' + archivo + '.png');
    await expect(video).toHaveAttribute('src', 'assets/videos/' + archivo + '.mp4');
    await video.evaluate(async (elemento) => {
      await (elemento as HTMLVideoElement).play();
    });
    await expect
      .poll(() => video.evaluate((elemento) => (elemento as HTMLVideoElement).currentTime))
      .toBeGreaterThan(0);
    await taller.getByRole('button', { name: 'Practicar', exact: true }).click();
    await expect(video).toHaveCount(0);
    await expect(taller.getByRole('region', { name: 'Instrucción' })).toBeVisible();
    await expect(taller.getByRole('region', { name: 'Actividad' })).toBeVisible();
  };
  await comprobarVideo('python');
  const estado = () => taller.getByRole('status');
  const tocar = (nombre: string) => taller.getByRole('button', { name: nombre, exact: true }).click();
  const siguiente = () => taller.getByRole('link', { name: 'Siguiente ejercicio' });

  const texto = taller.getByRole('textbox', { name: 'Completa la línea' });
  await texto.fill('Hola, mundo');
  await tocar('Ver tutorial');
  await expect(taller.locator('video')).toBeVisible();
  await expect(texto).toHaveCount(0);
  await tocar('Practicar');
  await expect(texto).toHaveValue('Hola, mundo');
  await tocar('Comprobar texto');
  await expect(estado()).toContainText('Escribe el texto entre comillas');
  await expect(siguiente()).toHaveCount(0);
  await texto.fill('"Adiós"');
  await tocar('Comprobar texto');
  await expect(estado()).toContainText('Revisa lo que escribiste');
  await texto.fill("'Hola, mundo'");
  await texto.press('Enter');
  await expect(estado()).toContainText('+20 XP');
  await tocar('Comprobar texto');
  await expect(estado()).toContainText('Ya habías completado');
  await tocar('Volver a practicar');
  await expect(siguiente()).toHaveCount(0);
  await texto.fill('"Adiós"');
  await tocar('Comprobar texto');
  await expect(siguiente()).toHaveCount(0);
  await texto.fill('"Hola, mundo"');
  await tocar('Comprobar texto');
  await expect(siguiente()).toBeVisible();

  await siguiente().click();
  taller = mision('Variables');
  await comprobarVideo('variables');
  await expect(taller).toBeVisible();
  await tocar('puntos = 4');
  await tocar('print(total)');
  await tocar('total = puntos + 3');
  await tocar('Comprobar orden');
  await expect(estado()).toContainText('todavía no tiene valor');
  await expect(taller.getByText('puntos vale 4')).toBeVisible();
  await expect(siguiente()).toHaveCount(0);

  await tocar('Deshacer');
  await tocar('Deshacer');
  await tocar('total = puntos + 3');
  await tocar('print(total)');
  await tocar('Comprobar orden');
  await expect(estado()).toContainText('+20 XP');
  await expect(taller.getByText('total vale 7')).toBeVisible();

  await siguiente().click();
  taller = mision('Condiciones');
  await comprobarVideo('condiciones');
  await expect(taller.getByText('nota = 9')).toBeVisible();
  await tocar('Bloque if');
  await expect(estado()).toContainText('9 es menor que 10');
  await expect(taller.getByRole('button', { name: 'Siguiente valor' })).toHaveCount(0);
  await tocar('Bloque else');
  await expect(taller.locator('.salida')).toContainText('No aprobado');
  await tocar('Siguiente valor');
  await expect(taller.getByText('nota = 10')).toBeVisible();
  await tocar('Bloque if');
  await expect(taller.locator('.salida')).toHaveText(/Salida\s*Aprobado/);
  await tocar('Terminar ejercicio');
  await expect(estado()).toContainText('+20 XP');

  await taller.getByRole('link', { name: 'Volver a mi ruta' }).click();
  await page
    .getByRole('tablist', { name: 'Cursos', exact: true })
    .locator('ion-segment-button')
    .filter({ hasText: 'JavaScript' })
    .click();
  await expect(page.getByRole('region', { name: 'Ejercicios de JavaScript' })).toBeVisible();
  await expect(page.getByRole('complementary').getByText('0 XP', { exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Abrir Escribir en la consola' }).click();
  taller = mision('Escribir en la consola');
  await comprobarVideo('javascript');
  await expect(taller.getByText('console.log(', { exact: true })).toBeVisible();
  await taller.getByRole('textbox', { name: 'Completa la línea' }).fill('"Hola, JavaScript"');
  await tocar('Comprobar texto');
  await expect(estado()).toContainText('+20 XP');
  await taller.getByRole('link', { name: '← Mi ruta' }).click();
  await page.getByRole('link', { name: 'Abrir Constantes' }).click();
  taller = mision('Constantes');
  await comprobarVideo('js-constantes');
  await taller.getByRole('link', { name: '← Mi ruta' }).click();
  await expect(page.getByRole('complementary').getByText('20 XP', { exact: true })).toBeVisible();
  await page
    .getByRole('tablist', { name: 'Cursos', exact: true })
    .locator('ion-segment-button')
    .filter({ hasText: 'Python' })
    .click();
  await expect(page.getByRole('complementary').getByText('60 XP', { exact: true })).toBeVisible();

  await page.getByRole('link', { name: 'Ajustes', exact: true }).click();
  await page.getByRole('switch', { name: 'Modo oscuro' }).click();
  await page.getByRole('radio', { name: 'Violeta' }).check();
  await page.getByLabel('Tipo de letra').selectOption('1');
  const deslizador = page.getByRole('slider');
  await deslizador.focus();
  await deslizador.press('ArrowRight');
  await expect(page.locator('html')).toHaveClass(/ion-palette-dark/);
  await expect(page.locator('html')).toHaveCSS('font-size', '17px');
  await page.getByRole('button', { name: 'Guardar apariencia' }).click();
  await expect(page.getByRole('status')).toContainText('Apariencia guardada');

  await page.getByRole('button', { name: 'Salir' }).click();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Inicia sesión' })).toBeVisible();
  await expect(page).toHaveTitle('LogicFlow');
  await page.getByRole('button', { name: 'Crear otra cuenta' }).click();
  await crearCuenta(page, 'ana');
  await expect(page.getByRole('alert')).toContainText('ya está registrado');
  await expect(page.getByRole('textbox', { name: 'Usuario', exact: true })).toHaveValue('ana');
  await expect(page.getByLabel('Contraseña', { exact: true })).toHaveValue('');
  await expect(page.getByLabel('Confirmar contraseña', { exact: true })).toHaveValue('');
  await crearCuenta(page, 'Bruno');
  await page.getByRole('link', { name: 'Ir al curso de Python' }).click();
  await expect(page.getByRole('complementary').getByText('Hola, Bruno', { exact: true })).toBeVisible();
  await expect(page.getByRole('complementary').getByText('0 XP', { exact: true })).toBeVisible();
  await expect(page.locator('html')).not.toHaveClass(/ion-palette-dark/);
  await expect(page.locator('html')).toHaveCSS('font-size', '16px');
  await page.getByRole('button', { name: 'Salir' }).click();
  await expect(page.getByRole('heading', { name: 'Inicia sesión' })).toBeVisible();
  await page.getByRole('textbox', { name: 'Usuario' }).fill('Ana');
  await page.getByLabel('Contraseña', { exact: true }).fill('incorrecta');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page.getByRole('alert')).toContainText('no coinciden');

  await page.getByLabel('Contraseña', { exact: true }).fill('python123');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await page.getByRole('link', { name: 'Ir al curso de Python' }).click();
  await expect(page.getByRole('complementary').getByText('60 XP', { exact: true })).toBeVisible();
  await expect(page.locator('html')).toHaveClass(/ion-palette-dark/);
  await expect(page.locator('html')).toHaveCSS('font-size', '17px');
  await expect(page.locator('html')).toHaveCSS('--acento', '#c9afff');
  await expect(page.locator('html')).toHaveCSS('--ion-font-family', 'Georgia, serif');
  await page.evaluate(() => {
    history.pushState(null, '', '/aula/leccion/inexistente');
    dispatchEvent(new PopStateEvent('popstate'));
  });
  await expect(page.getByRole('heading', { name: 'Página no encontrada' })).toBeVisible();
  await page.getByRole('link', { name: 'Volver a Inicio' }).click();
  await expect(page).toHaveURL(/aula\/inicio$/);
});

test('migra la cuenta anterior con sus ajustes y progreso', async ({ page }) => {
  const sqlite = await initSqlJs();
  const db = new sqlite.Database();
  const clave = 'anterior123';
  const sal = Buffer.alloc(16, 2);
  const hash = pbkdf2Sync(clave, sal, 600000, 32, 'sha256');

  db.run(`
    CREATE TABLE cuenta (
      id INTEGER PRIMARY KEY CHECK (id = 1), nombre TEXT NOT NULL, sal TEXT NOT NULL, hash TEXT NOT NULL
    );
    CREATE TABLE progreso (leccion TEXT PRIMARY KEY);
    CREATE TABLE ajustes (id INTEGER PRIMARY KEY, valor TEXT NOT NULL);
    INSERT INTO progreso VALUES ('primer-programa');
  `);
  db.run('INSERT INTO cuenta VALUES (1, ?, ?, ?)', [
    'Cuenta anterior',
    Array.from(sal).join(','),
    Array.from(hash).join(','),
  ]);
  db.run('INSERT INTO ajustes VALUES (1, ?)', [JSON.stringify({ oscuro: true, color: 2, fuente: 1, tamano: 18 })]);
  const bytes = Array.from(db.export());
  db.close();

  await page.goto('/assets/img/ruta-python.png');
  await page.evaluate(async (datos) => {
    const archivo = await new Promise<IDBDatabase>((resolve, reject) => {
      const solicitud = indexedDB.open('python-ruta', 1);
      solicitud.onupgradeneeded = () => solicitud.result.createObjectStore('archivo');
      solicitud.onsuccess = () => resolve(solicitud.result);
      solicitud.onerror = () => reject(solicitud.error);
    });
    await new Promise<void>((resolve, reject) => {
      const transaccion = archivo.transaction('archivo', 'readwrite');
      transaccion.objectStore('archivo').put(Uint8Array.from(datos), 'sqlite');
      transaccion.oncomplete = () => resolve();
      transaccion.onabort = () => reject(transaccion.error);
    });
    archivo.close();
  }, bytes);

  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Inicia sesión' })).toBeVisible();
  await page.getByRole('textbox', { name: 'Usuario' }).fill('Cuenta anterior');
  await page.getByLabel('Contraseña', { exact: true }).fill(clave);
  await page.getByRole('button', { name: 'Entrar' }).click();
  await page.getByRole('link', { name: 'Ir al curso de Python' }).click();
  await expect(page.getByRole('complementary').getByText('20 XP', { exact: true })).toBeVisible();
  await expect(page.locator('html')).toHaveClass(/ion-palette-dark/);
  await expect(page.locator('html')).toHaveCSS('font-size', '18px');
});

test('envía las direcciones desconocidas a la página 404', async ({ page }) => {
  for (const ruta of ['/ruta-desconocida', '/aula/ruta-desconocida']) {
    await page.goto(ruta);
    await expect(page).toHaveURL(/\/not-found$/);
    await expect(page.getByRole('heading', { name: 'Página no encontrada' })).toBeVisible();
  }
  await page.getByRole('link', { name: 'Volver al acceso' }).click();
  await expect(page.getByRole('heading', { name: 'Crea tu cuenta' })).toBeVisible();
});

test('desbloquea y repite los retos del mapa, y guarda el progreso por cuenta', async ({ page }) => {
  const mapa = page.getByRole('link', { name: 'Retos', exact: true });
  const niveles = page.locator('button.nivel:visible');
  const superados = page.locator('button.nivel.superado:visible');
  const reto = page.getByRole('dialog');
  const tocar = (name: string) => reto.getByRole('button', { name, exact: true }).click();
  const comprobarContraste = async () => {
    for (const name of ['5', '23', 'Error']) {
      const opcion = reto.getByRole('button', { name, exact: true });
      await expect(opcion).toBeVisible();
      await expect(opcion).toContainText(name);
      const contraste = () =>
        opcion.evaluate((boton) => {
          // Luminancia relativa sRGB del texto y del fondo del botón.
          const luminancia = (rgb: string) => {
            const [r, g, b] = (rgb.match(/\d+/g) ?? []).map((canal) => {
              const valor = Number(canal) / 255;
              return valor <= 0.04045 ? valor / 12.92 : ((valor + 0.055) / 1.055) ** 2.4;
            });
            return r * 0.2126 + g * 0.7152 + b * 0.0722;
          };
          const { color, backgroundColor, opacity } = getComputedStyle(boton);
          if (opacity !== '1' || !backgroundColor.startsWith('rgb(')) return 0;
          const texto = luminancia(color);
          const fondo = luminancia(backgroundColor);
          return (Math.max(texto, fondo) + 0.05) / (Math.min(texto, fondo) + 0.05);
        });
      await expect.poll(contraste, { message: 'Contraste de la opción ' + name }).toBeGreaterThanOrEqual(4.5);
    }
  };

  await page.goto('/acceso');
  await crearCuenta(page, 'Luna');
  await mapa.click();
  await expect(niveles).toHaveCount(6);
  await expect(niveles.nth(1)).toBeDisabled();
  await niveles.nth(1).click({ force: true });
  await expect(reto).toBeHidden();
  await niveles.first().click();
  await comprobarContraste();
  await tocar('5');
  await comprobarContraste();
  await tocar('Reintentar');
  await tocar('23');
  await tocar('Volver al mapa');
  await expect(superados).toHaveCount(1);
  await expect(niveles.nth(1)).toBeEnabled();
  await expect(niveles.nth(2)).toBeDisabled();

  await niveles.first().click();
  await tocar('23');
  await tocar('Volver al mapa');
  await expect(superados).toHaveCount(1);
  for (const respuesta of ['8', 'False', '2', '6', 'Hola Luna']) {
    await page.getByRole('button', { name: /^Jugar\b/ }).click();
    await tocar(respuesta);
    await tocar('Volver al mapa');
  }
  await expect(superados).toHaveCount(6);

  const salir = page.getByRole('button', { name: 'Salir' });
  await salir.click();
  await page.getByRole('button', { name: 'Crear otra cuenta' }).click();
  await crearCuenta(page, 'Sol');
  await mapa.click();
  await expect(niveles.nth(1)).toBeDisabled();
  await expect(superados).toHaveCount(0);
  await salir.click();
  await expect(page.getByRole('heading', { name: 'Inicia sesión' })).toBeVisible();
  await page.reload();
  await credenciales(page, 'Luna');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await page.getByRole('link', { name: 'Ajustes', exact: true }).click();
  await page.getByRole('switch', { name: 'Modo oscuro' }).click();
  await page.getByRole('button', { name: 'Guardar apariencia' }).click();
  await expect(page.getByRole('status')).toContainText('Apariencia guardada');
  await mapa.click();
  await expect(superados).toHaveCount(6);
  await niveles.first().click();
  await expect(page.locator('html')).toHaveClass(/ion-palette-dark/);
  await comprobarContraste();
  await tocar('5');
  await comprobarContraste();
});

test('cultiva desde el mapa de inicio y reinicia la parcela', async ({ page }) => {
  await page.goto('/acceso');
  await crearCuenta(page, 'Flor');
  await page.getByRole('link', { name: 'Entrar a mi parcela' }).click();
  const editor = page.getByRole('textbox', { name: 'Tu programa', exact: true });
  const ejecutar = page.getByRole('button', { name: 'Ejecutar', exact: true });
  const mensaje = page.getByRole('status');
  await editor.fill('regar()');
  await ejecutar.click();
  await expect(mensaje).toContainText('Siembra antes de regar');
  await editor.fill('sembrar()\nregar()');
  await page.getByRole('button', { name: 'cosechar()', exact: true }).click();
  await ejecutar.click();
  await expect(mensaje).toContainText('¡Cesta llena!');
  await expect(page.getByRole('img', { name: 'Cesta llena' })).toBeVisible();
  await page.getByRole('button', { name: 'Reiniciar' }).click();
  await expect(editor).toHaveValue('');
  await expect(page.getByRole('img', { name: 'Parcela vacía' })).toBeVisible();
});
