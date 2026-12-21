import { Component, computed, inject, viewChild, signal } from '@angular/core';
import { IonContent } from '@ionic/angular';

import { DatosService } from '../datos.service';

import { MapaComponent } from './mapa.component';
import { PanelComponent } from './panel.component';
import { retos } from './retos';

@Component({
  selector: 'app-retos',
  imports: [IonContent, MapaComponent, PanelComponent],
  templateUrl: './retos.page.html',
  styleUrls: ['./retos.page.scss'],
})
export class RetosPage {
  private readonly datos = inject(DatosService);
  readonly superados = this.datos.retosSuperados;
  readonly retos = retos;
  readonly siguiente = computed(() => {
    const i = retos.findIndex((reto) => !this.superados().includes(reto.id));
    return i < 0 ? retos.length : i;
  });

  readonly panel = viewChild.required(PanelComponent);
  readonly aviso = signal('');

  ionViewWillLeave(): void {
    this.aviso.set('');
    this.panel().cerrar();
  }

  elegir(i: number): void {
    if (i > this.siguiente()) {
      this.aviso.set('Supera el ' + i + ' para abrir el ' + (i + 1) + '.');
      return;
    }
    this.aviso.set('');
    this.panel().abrir(i);
  }
}
