import type { OnDestroy } from '@angular/core';
import { Component, inject, signal } from '@angular/core';
import { IonButton, IonContent, IonRange, IonToggle } from '@ionic/angular';

import { DatosService } from '../datos.service';
import { aplicarPreferencias, colores, fuentes, type Preferencias } from '../preferencias';

@Component({
  selector: 'app-ajustes',
  templateUrl: './ajustes.page.html',
  styleUrls: ['./ajustes.page.scss'],
  imports: [IonButton, IonContent, IonRange, IonToggle],
})
export class AjustesPage implements OnDestroy {
  private readonly datos = inject(DatosService);
  readonly colores = colores;
  readonly fuentes = fuentes;
  readonly borrador = signal<Preferencias>({ ...this.datos.preferencias() });
  readonly mensaje = signal('');
  readonly guardando = signal(false);
  private eventos?: AbortController;

  ionViewDidEnter(): void {
    this.quitarEventos();
    this.borrador.set({ ...this.datos.preferencias() });
    this.mensaje.set('');

    const panel = document.getElementById('controles-apariencia');
    const vistaPrevia = document.querySelector('#vista-previa');
    if (!panel || !vistaPrevia) {
      return;
    }

    vistaPrevia.classList.remove('ajustada');
    this.eventos = new AbortController();
    const opciones = { signal: this.eventos.signal };

    panel.addEventListener(
      'change',
      (evento) => {
        const control = evento.target;
        if (control instanceof HTMLInputElement && control.name === 'color') {
          this.previsualizar({ color: Number(control.value) });
        }
        if (control instanceof HTMLSelectElement && control.name === 'fuente') {
          this.previsualizar({ fuente: Number(control.value) });
        }
      },
      opciones,
    );

    panel.addEventListener(
      'ionChange',
      (evento) => {
        if (evento.target === panel.querySelector('ion-toggle')) {
          const cambio = evento as CustomEvent<{ checked: boolean }>;
          this.previsualizar({ oscuro: cambio.detail.checked });
        }
      },
      opciones,
    );

    panel.addEventListener(
      'ionInput',
      (evento) => {
        if (evento.target === panel.querySelector('ion-range')) {
          const cambio = evento as CustomEvent<{ value: number }>;
          this.previsualizar({ tamano: cambio.detail.value });
        }
      },
      opciones,
    );
  }

  ionViewWillLeave(): void {
    this.quitarEventos();
    aplicarPreferencias(this.datos.preferencias());
  }

  ngOnDestroy(): void {
    this.quitarEventos();
  }

  async guardar(): Promise<void> {
    if (this.guardando()) {
      return;
    }

    this.guardando.set(true);
    try {
      await this.datos.guardarPreferencias(this.borrador());
      document.querySelector('#vista-previa')?.classList.toggle('ajustada', false);
      this.mensaje.set('Apariencia guardada.');
    } catch {
      this.mensaje.set('No se pudo guardar la apariencia. Inténtalo de nuevo.');
    } finally {
      this.guardando.set(false);
    }
  }

  private previsualizar(cambio: Partial<Preferencias>) {
    this.borrador.update((actual) => ({ ...actual, ...cambio }));
    aplicarPreferencias(this.borrador());
    document.querySelector('#vista-previa')?.classList.toggle('ajustada', true);
    this.mensaje.set('');
  }

  private quitarEventos() {
    this.eventos?.abort();
  }
}
