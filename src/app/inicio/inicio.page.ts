import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonAccordion,
  IonAccordionGroup,
  IonButton,
  IonContent,
  IonItem,
  IonLabel,
  IonSegment,
  IonSegmentButton,
} from '@ionic/angular';

import { cursos, puntosPorLeccion } from '../curso';
import { DatosService } from '../datos.service';

@Component({
  selector: 'app-inicio',
  templateUrl: './inicio.page.html',
  styleUrls: ['./inicio.page.scss'],
  imports: [
    IonAccordion,
    IonAccordionGroup,
    IonButton,
    IonContent,
    IonItem,
    IonLabel,
    IonSegment,
    IonSegmentButton,
    RouterLink,
  ],
})
export class InicioPage {
  readonly datos = inject(DatosService);
  readonly cursos = cursos;
  readonly curso = signal(cursos[0]);
  readonly puntos = puntosPorLeccion;
  readonly siguiente = computed(() => this.curso().lecciones.find((l) => !this.datos.completadas().includes(l.id)));
  readonly completados = computed(
    () => this.curso().lecciones.filter((leccion) => this.datos.completadas().includes(leccion.id)).length,
  );

  seleccionar(valor: string | number | undefined): void {
    const curso = this.cursos.find((opcion) => opcion.id === valor);
    if (curso) {
      this.curso.set(curso);
    }
  }
}
