import { Injectable, signal } from '@angular/core';
import type { Database } from 'sql.js';

import { niveles, perfilInicial, type Perfil } from './perfil';
import { aplicarPreferencias, preferenciasIniciales, type Preferencias } from './preferencias';

@Injectable({ providedIn: 'root' })
export class DatosService {
  readonly usuario = signal('');
  readonly perfil = signal<Perfil>({ ...perfilInicial });
  readonly completadas = signal<string[]>([]);
  readonly retosSuperados = signal<string[]>([]);
  readonly preferencias = signal<Preferencias>({ ...preferenciasIniciales });

  private cuentaId?: number;
  private motor?: ReturnType<typeof this.iniciarSQLite>;
  private archivo?: Promise<IDBDatabase>;

  async consultarCuenta(): Promise<boolean> {
    return this.consultar((db) => Boolean(db.exec('SELECT id FROM cuenta LIMIT 1')[0]), true);
  }

  async registrar(nombre: string, clave: string, perfil: Perfil = perfilInicial): Promise<boolean> {
    const perfilNuevo = this.normalizarPerfil(perfil, nombre);
    const sal = Array.from(crypto.getRandomValues(new Uint8Array(16))).join(',');
    const hash = await this.derivarClave(clave, sal);

    const id = await this.consultar((db) => {
      db.run('INSERT OR IGNORE INTO cuenta (nombre, sal, hash, perfil) VALUES (?, ?, ?, ?)', [
        nombre,
        sal,
        hash,
        JSON.stringify(perfilNuevo),
      ]);
      return db.getRowsModified() === 1 ? Number(db.exec('SELECT last_insert_rowid()')[0].values[0][0]) : undefined;
    }, true);

    if (id === undefined) {
      return false;
    }

    await this.abrirSesion(id, nombre);
    return true;
  }

  async ingresar(nombre: string, clave: string): Promise<boolean> {
    const fila = await this.consultar(
      (db) => db.exec('SELECT id, nombre, sal, hash FROM cuenta WHERE nombre = ?', [nombre])[0]?.values[0],
    );

    if (!fila || fila[3] !== (await this.derivarClave(clave, String(fila[2])))) {
      return false;
    }

    await this.abrirSesion(Number(fila[0]), String(fila[1]));
    return true;
  }

  salir(): void {
    this.cuentaId = undefined;
    this.usuario.set('');
    this.perfil.set({ ...perfilInicial });
    this.completadas.set([]);
    this.retosSuperados.set([]);
    this.preferencias.set({ ...preferenciasIniciales });
    aplicarPreferencias(preferenciasIniciales);
  }

  async completar(id: string): Promise<boolean> {
    const cuenta = this.cuentaActiva();
    const { nuevo, completadas } = await this.consultar((db) => {
      db.run('INSERT OR IGNORE INTO progreso (cuenta_id, leccion) VALUES (?, ?)', [cuenta, id]);
      return { nuevo: db.getRowsModified() === 1, completadas: this.leerProgreso(db, cuenta) };
    }, true);
    if (this.cuentaId === cuenta) {
      this.completadas.set(completadas);
    }
    return nuevo;
  }

  async superarReto(id: string): Promise<boolean> {
    const cuenta = this.cuentaActiva();
    const { nuevo, retos } = await this.consultar((db) => {
      db.run('INSERT OR IGNORE INTO retos_superados (cuenta_id, reto) VALUES (?, ?)', [cuenta, id]);
      return { nuevo: db.getRowsModified() === 1, retos: this.leerRetos(db, cuenta) };
    }, true);
    if (this.cuentaId === cuenta) {
      this.retosSuperados.set(retos);
    }
    return nuevo;
  }

  async guardarPerfil(perfil: Perfil): Promise<void> {
    const cuenta = this.cuentaActiva();
    const nuevo = this.normalizarPerfil(perfil, this.usuario());
    await this.consultar((db) => {
      db.run('UPDATE cuenta SET perfil = ? WHERE id = ?', [JSON.stringify(nuevo), cuenta]);
    }, true);
    if (this.cuentaId === cuenta) {
      this.perfil.set(nuevo);
    }
  }

  async guardarPreferencias(preferencias: Preferencias): Promise<void> {
    const cuenta = this.cuentaActiva();
    await this.consultar((db) => {
      db.run('INSERT OR REPLACE INTO ajustes (cuenta_id, valor) VALUES (?, ?)', [cuenta, JSON.stringify(preferencias)]);
    }, true);
    if (this.cuentaId === cuenta) {
      this.preferencias.set(preferencias);
      aplicarPreferencias(preferencias);
    }
  }

  private normalizarPerfil({ alias, granja, nivel, lenguaje }: Perfil, nombre: string): Perfil {
    return {
      alias: alias.trim() || nombre,
      granja: granja.trim() || perfilInicial.granja,
      nivel: niveles.includes(nivel) ? nivel : perfilInicial.nivel,
      lenguaje: lenguaje.trim() || perfilInicial.lenguaje,
    };
  }

  private cuentaActiva() {
    if (this.cuentaId === undefined) {
      throw new Error('Hace falta iniciar sesión.');
    }
    return this.cuentaId;
  }

  private async abrirSesion(id: number, nombre: string) {
    const { perfil, completadas, retos, preferencias } = await this.consultar((db) => {
      const valor = db.exec('SELECT perfil FROM cuenta WHERE id = ?', [id])[0]?.values[0][0];
      const fila = db.exec('SELECT valor FROM ajustes WHERE cuenta_id = ?', [id])[0]?.values[0];
      return {
        perfil: this.normalizarPerfil(valor ? (JSON.parse(String(valor)) as Perfil) : perfilInicial, nombre),
        completadas: this.leerProgreso(db, id),
        retos: this.leerRetos(db, id),
        preferencias: fila ? (JSON.parse(String(fila[0])) as Preferencias) : { ...preferenciasIniciales },
      };
    });
    this.cuentaId = id;
    this.perfil.set(perfil);
    this.completadas.set(completadas);
    this.retosSuperados.set(retos);
    this.preferencias.set(preferencias);
    aplicarPreferencias(preferencias);
    this.usuario.set(nombre);
  }

  private leerProgreso(db: Database, cuenta: number) {
    return (
      db.exec('SELECT leccion FROM progreso WHERE cuenta_id = ?', [cuenta])[0]?.values.map((fila) => String(fila[0])) ??
      []
    );
  }

  private leerRetos(db: Database, cuenta: number) {
    const filas = db.exec('SELECT reto FROM retos_superados WHERE cuenta_id = ?', [cuenta])[0]?.values;
    return filas?.map((fila) => String(fila[0])) ?? [];
  }

  private prepararBase(db: Database) {
    const version = Number(db.exec('PRAGMA user_version')[0].values[0][0]);
    if (version === 0) {
      this.prepararCuentas(db);
    }
    if (version < 2) {
      db.run(`
        CREATE TABLE retos_superados (
          cuenta_id INTEGER NOT NULL REFERENCES cuenta(id),
          reto TEXT NOT NULL,
          PRIMARY KEY (cuenta_id, reto)
        );
        PRAGMA user_version = 2;
      `);
    }
    if (version < 3) {
      db.run('ALTER TABLE cuenta ADD COLUMN perfil TEXT; PRAGMA user_version = 3;');
    }
    db.run('PRAGMA foreign_keys = ON');
  }

  private prepararCuentas(db: Database) {
    const anterior = db.exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'cuenta'").length > 0;
    db.run('BEGIN');
    if (anterior) {
      db.run(`
        ALTER TABLE cuenta RENAME TO cuenta_anterior;
        ALTER TABLE progreso RENAME TO progreso_anterior;
        ALTER TABLE ajustes RENAME TO ajustes_anterior;
      `);
    }
    db.run(`
      CREATE TABLE cuenta (
        id INTEGER PRIMARY KEY,
        nombre TEXT NOT NULL COLLATE NOCASE UNIQUE,
        sal TEXT NOT NULL,
        hash TEXT NOT NULL
      );
      CREATE TABLE progreso (
        cuenta_id INTEGER NOT NULL REFERENCES cuenta(id),
        leccion TEXT NOT NULL,
        PRIMARY KEY (cuenta_id, leccion)
      );
      CREATE TABLE ajustes (
        cuenta_id INTEGER PRIMARY KEY REFERENCES cuenta(id),
        valor TEXT NOT NULL
      );
    `);
    if (anterior) {
      db.run(`
        INSERT INTO cuenta SELECT id, nombre, sal, hash FROM cuenta_anterior;
        INSERT INTO progreso SELECT id, leccion FROM cuenta_anterior CROSS JOIN progreso_anterior;
        INSERT INTO ajustes SELECT ajustes_anterior.id, valor FROM ajustes_anterior JOIN cuenta_anterior USING (id);
        DROP TABLE ajustes_anterior;
        DROP TABLE progreso_anterior;
        DROP TABLE cuenta_anterior;
      `);
    }
    db.run('COMMIT');
  }

  private async derivarClave(clave: string, sal: string) {
    const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(clave), 'PBKDF2', false, [
      'deriveBits',
    ]);
    const bits = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', hash: 'SHA-256', iterations: 600000, salt: Uint8Array.from(sal.split(',').map(Number)) },
      material,
      256,
    );
    return Array.from(new Uint8Array(bits)).join(',');
  }

  private async iniciarSQLite() {
    const { default: initSqlJs } = await import('sql.js');
    return initSqlJs({ locateFile: (archivo) => 'assets/' + archivo });
  }

  private abrirArchivo() {
    return new Promise<IDBDatabase>((resolve, reject) => {
      const solicitud = indexedDB.open('python-ruta', 1);
      solicitud.onupgradeneeded = () => solicitud.result.createObjectStore('archivo');
      solicitud.onsuccess = () => resolve(solicitud.result);
      solicitud.onerror = () => reject(solicitud.error);
    });
  }

  private async consultar<T>(operacion: (db: Database) => T, guardar = false) {
    const sqlite = await (this.motor ??= this.iniciarSQLite());
    const archivo = await (this.archivo ??= this.abrirArchivo());

    // La transacción mantiene juntas la lectura y la escritura entre pestañas.
    return new Promise<T>((resolve, reject) => {
      const transaccion = archivo.transaction('archivo', guardar ? 'readwrite' : 'readonly');
      const almacen = transaccion.objectStore('archivo');
      const lectura = almacen.get('sqlite');
      let resultado: T;

      transaccion.oncomplete = () => resolve(resultado);
      transaccion.onabort = () => reject(transaccion.error);

      lectura.onsuccess = () => {
        let db: Database | undefined;

        try {
          db = new sqlite.Database(lectura.result as Uint8Array | undefined);
          this.prepararBase(db);
          resultado = operacion(db);
          if (guardar) {
            almacen.put(db.export(), 'sqlite');
          }
        } catch (error) {
          reject(error);
          transaccion.abort();
        } finally {
          db?.close();
        }
      };
    });
  }
}
