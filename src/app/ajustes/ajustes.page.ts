import { Component, inject, signal } from '@angular/core';
import { IonButton, IonContent, IonRange, IonToggle } from '@ionic/angular';

import { CamposPerfilComponent } from '../campos-perfil.component';
import { DatosService } from '../datos.service';
import { aplicarPreferencias, colores, fuentes, type Preferencias } from '../preferencias';

@Component({
  selector: 'app-ajustes',
  templateUrl: './ajustes.page.html',
  styleUrls: ['./ajustes.page.scss'],
  imports: [IonButton, IonContent, IonRange, IonToggle, CamposPerfilComponent],
})
export class AjustesPage {
  readonly datos = inject(DatosService);
  readonly colores = colores;
  readonly fuentes = fuentes;
  readonly borrador = signal({ ...this.datos.preferencias() });
  perfil = { ...this.datos.perfil() };
  readonly mensaje = signal('');
  destino: 'perfil' | 'apariencia' = 'perfil';
  readonly guardando = signal(false);

  ionViewWillEnter(): void {
    this.perfil = { ...this.datos.perfil() };
    this.borrador.set({ ...this.datos.preferencias() });
    this.mensaje.set('');
  }
  ionViewWillLeave(): void {
    aplicarPreferencias(this.datos.preferencias());
  }
  previsualizar(cambio: Partial<Preferencias>): void {
    this.borrador.update((actual) => ({ ...actual, ...cambio }));
    aplicarPreferencias(this.borrador());
    this.mensaje.set('');
  }
  async guardar(tipo: 'perfil' | 'apariencia'): Promise<void> {
    if (this.guardando()) return;
    this.destino = tipo;
    this.guardando.set(true);
    try {
      if (tipo === 'perfil') {
        if (!this.perfil.alias.trim() || !this.perfil.granja.trim()) {
          this.mensaje.set('Escribe tu apodo y el nombre de tu granja.');
          return;
        }
        await this.datos.guardarPerfil(this.perfil);
        this.mensaje.set('Perfil guardado.');
      } else {
        await this.datos.guardarPreferencias(this.borrador());
        this.mensaje.set('Apariencia guardada.');
      }
    } catch {
      this.mensaje.set('No se pudieron guardar los cambios. Inténtalo de nuevo.');
    } finally {
      this.guardando.set(false);
    }
  }
}
