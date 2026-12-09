import type { ElementRef } from '@angular/core';
import { Component, computed, inject, input, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonButton, IonContent } from '@ionic/angular';

import { cursoDeLeccion, nivelDisponible, puntosPorLeccion, type BloquePython, type OrdenDeCodigo } from '../curso';
import { DatosService } from '../datos.service';

@Component({
  selector: 'app-leccion',
  templateUrl: './leccion.page.html',
  styleUrls: ['./leccion.page.scss'],
  imports: [IonButton, IonContent, RouterLink],
})
export class LeccionPage {
  private readonly datos = inject(DatosService);
  private readonly reproductor = viewChild<ElementRef<HTMLVideoElement>>('reproductor');
  private readonly contenido = viewChild(IonContent);
  readonly practicando = signal(false);
  readonly id = input('');
  readonly curso = computed(() => cursoDeLeccion(this.id()));
  readonly leccion = computed(() => this.curso()?.lecciones.find((leccion) => leccion.id === this.id()));
  readonly siguiente = computed(() => {
    const lecciones = this.curso()?.lecciones ?? [];
    const posicion = lecciones.findIndex((leccion) => leccion.id === this.id());
    const nivel = lecciones[posicion + 1];
    return nivel && nivelDisponible(nivel.id, this.datos.completadas()) ? nivel : undefined;
  });
  readonly resuelto = signal(false);
  readonly texto = signal('');
  readonly piezas = signal<number[]>([]);
  readonly pasos = signal<string[]>([]);
  readonly salida = signal('');
  readonly errorEn = signal(-1);
  readonly caso = signal(0);
  readonly mensaje = signal('');
  readonly guardando = signal(false);
  readonly mostrarPista = signal(false);

  ionViewWillEnter(): void {
    this.practicando.set(false);
    this.reiniciar();
    this.mostrarPista.set(false);
  }

  ionViewWillLeave(): void {
    this.reproductor()?.nativeElement.pause();
  }

  abrirPractica(): void {
    this.reproductor()?.nativeElement.pause();
    this.practicando.set(true);
    void this.contenido()?.scrollToTop();
  }

  volverAlTutorial(): void {
    this.practicando.set(false);
    void this.contenido()?.scrollToTop();
  }

  agregarPieza(indice: number): void {
    if (!this.piezas().includes(indice)) {
      this.piezas.update((piezas) => [...piezas, indice]);
      this.limpiarResultado();
    }
  }

  deshacer(): void {
    this.piezas.update((piezas) => piezas.slice(0, -1));
    this.limpiarResultado();
  }

  reiniciar(): void {
    this.texto.set('');
    this.piezas.set([]);
    this.caso.set(0);
    this.limpiarResultado();
  }

  escribirTexto(evento: Event): void {
    const campo = evento.target as HTMLInputElement;
    this.texto.set(campo.value);
    this.limpiarResultado();
  }

  async comprobarTexto(salida: string): Promise<void> {
    const texto = this.texto().trim();
    if (!texto || this.guardando()) {
      return;
    }

    const literal = /^(["'])(.*)\1$/.exec(texto);
    if (!literal) {
      this.mensaje.set('Escribe el texto entre comillas del mismo tipo.');
      return;
    }

    if (literal[2] !== salida) {
      this.mensaje.set('Revisa lo que escribiste dentro de las comillas.');
      return;
    }

    this.salida.set(salida);
    await this.completar();
  }

  async comprobarOrden(actividad: OrdenDeCodigo): Promise<void> {
    const piezas = this.piezas();
    if (piezas.length !== actividad.orden.length || this.guardando()) {
      return;
    }

    const error = actividad.orden.findIndex((pieza, indice) => piezas[indice] !== pieza);
    this.errorEn.set(error);
    this.pasos.set(error < 0 ? actividad.pasos : actividad.pasos.slice(0, error));

    if (error >= 0) {
      const pieza = actividad.piezas[piezas[error]];
      this.mensaje.set(`La línea «${pieza}» usa una variable que todavía no tiene valor.`);
      return;
    }

    this.salida.set(actividad.salida);
    await this.completar();
  }

  elegirBloque(bloque: BloquePython): void {
    const actividad = this.leccion()?.actividad;
    if (actividad?.tipo !== 'condicion' || this.salida()) {
      return;
    }

    const caso = actividad.casos[this.caso()];
    const explicacion =
      caso.bloque === 'if'
        ? `${caso.nota} sí es mayor o igual que 10. Se ejecuta if.`
        : `${caso.nota} es menor que 10. Se ejecuta else.`;

    if (bloque !== caso.bloque) {
      this.mensaje.set('Revisa la comparación. ' + explicacion);
      return;
    }

    this.salida.set(caso.salida);
    this.mensaje.set(explicacion);
  }

  async avanzarCaso(): Promise<void> {
    const actividad = this.leccion()?.actividad;
    if (actividad?.tipo !== 'condicion' || !this.salida() || this.guardando()) {
      return;
    }

    if (this.caso() + 1 < actividad.casos.length) {
      this.caso.update((caso) => caso + 1);
      this.limpiarResultado();
      return;
    }

    await this.completar();
  }

  private limpiarResultado() {
    this.resuelto.set(false);
    this.errorEn.set(-1);
    this.pasos.set([]);
    this.salida.set('');
    this.mensaje.set('');
  }

  private async completar() {
    if (this.datos.completadas().includes(this.id())) {
      this.resuelto.set(true);
      this.mensaje.set('Correcto. Ya habías completado este ejercicio.');
      return;
    }

    this.guardando.set(true);
    try {
      const nuevo = await this.datos.completar(this.id());
      this.resuelto.set(true);
      this.mensaje.set(nuevo ? 'Correcto. +' + puntosPorLeccion + ' XP' : 'Correcto.');
    } catch {
      this.mensaje.set('No se pudo guardar el progreso. Inténtalo de nuevo.');
    } finally {
      this.guardando.set(false);
    }
  }
}
