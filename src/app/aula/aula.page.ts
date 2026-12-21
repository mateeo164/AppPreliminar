import { Component, computed, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { IonContent, IonProgressBar, IonSegment, IonSegmentButton } from '@ionic/angular';

import { cursos, nivelDisponible, puntosPorLeccion } from '../curso';
import { DatosService } from '../datos.service';

@Component({
  selector: 'app-aula',
  templateUrl: './aula.page.html',
  styleUrls: ['./aula.page.scss'],
  imports: [IonContent, IonProgressBar, IonSegment, IonSegmentButton, RouterLink],
})
export class AulaPage {
  private readonly router = inject(Router);
  readonly datos = inject(DatosService);
  readonly curso = input<string>();
  readonly cursos = cursos;
  readonly seleccionado = computed(
    () => this.cursos.find((curso) => curso.id === (this.curso() ?? this.datos.perfil().lenguaje)) ?? this.cursos[0],
  );
  readonly lecciones = computed(() => this.seleccionado().lecciones);
  readonly total = computed(
    () => this.lecciones().filter((leccion) => this.datos.completadas().includes(leccion.id)).length,
  );
  readonly puntos = computed(() => this.total() * puntosPorLeccion);

  seleccionar(valor: string | number | undefined): void {
    if (this.cursos.some((curso) => curso.id === valor)) {
      void this.router.navigate(['/aula'], { queryParams: { curso: valor }, replaceUrl: true });
    }
  }

  disponible(id: string): boolean {
    return nivelDisponible(id, this.datos.completadas());
  }
}
