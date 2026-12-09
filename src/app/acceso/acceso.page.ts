import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { IonButton, IonContent, IonInput } from '@ionic/angular';

import { MarcaComponent } from '../components/marca/marca.component';
import { DatosService } from '../datos.service';

@Component({
  selector: 'app-acceso',
  templateUrl: './acceso.page.html',
  styleUrls: ['./acceso.page.scss'],
  imports: [IonContent, IonButton, IonInput, FormsModule, MarcaComponent],
})
export class AccesoPage {
  private readonly datos = inject(DatosService);
  private readonly router = inject(Router);
  readonly listo = signal(false);
  readonly registrando = signal(false);
  readonly ocupado = signal(false);
  readonly mensaje = signal('');
  nombre = '';
  clave = '';

  async ionViewWillEnter(): Promise<void> {
    this.listo.set(false);
    this.mensaje.set('');
    this.nombre = '';
    this.clave = '';

    try {
      this.registrando.set(!(await this.datos.consultarCuenta()));
      this.listo.set(true);
    } catch {
      this.mensaje.set('No se pudo cargar la cuenta. Recarga la página.');
    }
  }

  cambiarModo(): void {
    this.registrando.update((registro) => !registro);
    this.clave = '';
    this.mensaje.set('');
  }

  async enviar(): Promise<void> {
    if (this.ocupado() || !this.listo()) {
      return;
    }

    const nombre = this.nombre.trim();
    const registro = this.registrando();

    if (!nombre || !this.clave || (registro && this.clave.length < 6)) {
      this.mensaje.set(
        registro
          ? 'Escribe tu nombre y una contraseña de al menos seis caracteres.'
          : 'Escribe tu nombre de usuario y tu contraseña.',
      );
      return;
    }

    this.ocupado.set(true);
    this.mensaje.set('');

    try {
      const correcto = registro
        ? await this.datos.registrar(nombre, this.clave)
        : await this.datos.ingresar(nombre, this.clave);

      if (correcto) {
        this.clave = '';
        await this.router.navigateByUrl('/aula/inicio', { replaceUrl: true });
      } else {
        this.mensaje.set(
          registro
            ? 'Ese usuario ya está registrado. Elige otro o inicia sesión.'
            : 'El usuario o la contraseña no coinciden.',
        );
      }
    } catch {
      this.mensaje.set('No se pudo acceder a la cuenta. Inténtalo de nuevo.');
    } finally {
      this.ocupado.set(false);
    }
  }
}
