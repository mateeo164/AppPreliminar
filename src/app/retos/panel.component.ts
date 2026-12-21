import type { ElementRef } from '@angular/core';
import { Component, viewChild, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { cursos, puntosPorLeccion } from '../curso';
import { DatosService } from '../datos.service';

import { retos } from './retos';

@Component({
  selector: 'app-panel-retos',
  imports: [RouterLink],
  templateUrl: './panel.component.html',
  styleUrls: ['./panel.component.scss'],
})
export class PanelComponent {
  private readonly datos = inject(DatosService);
  readonly superados = this.datos.retosSuperados;

  private readonly ventana = viewChild.required<ElementRef<HTMLDialogElement>>('ventana');
  readonly indice = signal(-1);
  readonly reto = computed(() => retos[this.indice()]);
  readonly cantidad = retos.length;
  readonly ganado = signal(false);
  readonly xp = computed(() => this.datos.completadas().length * puntosPorLeccion);
  readonly cursos = computed(() =>
    cursos.map((curso) => ({
      ...curso,
      total: curso.lecciones.filter((l) => this.datos.completadas().includes(l.id)).length,
    })),
  );

  readonly respuesta = signal('');
  readonly correcto = computed(() => this.respuesta() === this.reto().correcta);
  readonly guardando = signal(false);
  readonly error = signal(false);

  // Sin un nivel seleccionado se muestran los logros.
  abrir(indice = -1): void {
    this.indice.set(indice);
    this.ganado.set(false);
    this.reintentar();
    this.ventana().nativeElement.showModal();
  }

  cerrar(): void {
    this.ventana().nativeElement.close();
  }

  reintentar(): void {
    this.respuesta.set('');
    this.error.set(false);
  }

  async responder(opcion: string): Promise<void> {
    if (this.respuesta()) return;
    this.respuesta.set(opcion);
    const id = this.reto().id;
    if (!this.correcto() || this.superados().includes(id)) return;
    this.guardando.set(true);
    try {
      this.ganado.set(await this.datos.superarReto(id));
    } catch {
      this.error.set(true);
    } finally {
      this.guardando.set(false);
    }
  }
}
