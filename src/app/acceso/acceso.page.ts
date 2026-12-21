import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { IonContent } from '@ionic/angular';

import { CamposPerfilComponent } from '../campos-perfil.component';
import { MarcaComponent } from '../components/marca/marca.component';
import { DatosService } from '../datos.service';
import { perfilInicial } from '../perfil';

@Component({
  selector: 'app-acceso',
  templateUrl: './acceso.page.html',
  styleUrls: ['./acceso.page.scss'],
  imports: [IonContent, FormsModule, MarcaComponent, CamposPerfilComponent],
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
  confirmacion = '';
  visible = false;
  personalizar = false;
  perfil = { ...perfilInicial };

  async ionViewWillEnter(): Promise<void> {
    this.listo.set(false);
    this.nombre = '';
    this.limpiar();
    try {
      this.registrando.set(!(await this.datos.consultarCuenta()));
      this.listo.set(true);
    } catch {
      this.mensaje.set('No se pudo cargar la cuenta. Recarga la página.');
    }
  }

  private limpiar(): void {
    this.clave = '';
    this.confirmacion = '';
    this.visible = false;
    this.personalizar = false;
    this.perfil = { ...perfilInicial };
    this.mensaje.set('');
  }

  cambiarModo(): void {
    if (this.personalizar) {
      this.personalizar = false;
      this.mensaje.set('');
      return;
    }
    this.limpiar();
    this.registrando.update((valor) => !valor);
  }

  async enviar(): Promise<void> {
    if (this.ocupado() || !this.listo()) return;
    const nombre = this.nombre.trim();
    const registro = this.registrando();
    if (!nombre || !this.clave) {
      this.mensaje.set('Escribe tu usuario y contraseña.');
      return;
    }
    if (registro && !this.personalizar) {
      if (this.clave.trim().length < 8) {
        this.mensaje.set('Usa al menos ocho caracteres en la contraseña.');
        return;
      }
      if (this.clave !== this.confirmacion) {
        this.mensaje.set('Las contraseñas no coinciden.');
        return;
      }
      this.perfil.alias ||= nombre;
      this.personalizar = true;
      this.visible = false;
      this.mensaje.set('');
      return;
    }
    if (registro && (!this.perfil.alias.trim() || !this.perfil.granja.trim())) {
      this.mensaje.set('Escribe tu apodo y el nombre de tu granja.');
      return;
    }
    this.ocupado.set(true);
    this.mensaje.set('');
    try {
      const correcto = registro
        ? await this.datos.registrar(nombre, this.clave, this.perfil)
        : await this.datos.ingresar(nombre, this.clave);
      if (correcto) {
        this.clave = this.confirmacion = '';
        await this.router.navigateByUrl('/aula/inicio', { replaceUrl: true });
      } else {
        if (registro) this.limpiar();
        this.mensaje.set(
          registro
            ? 'Ese usuario ya está registrado. Elige otro o inicia sesión.'
            : 'El usuario y la contraseña no coinciden.',
        );
      }
    } catch {
      this.mensaje.set('No se pudo acceder a la cuenta. Inténtalo de nuevo.');
    } finally {
      this.ocupado.set(false);
    }
  }
}
