import { Component, inject, signal, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonContent, IonButton } from '@ionic/angular';

import { cursos, puntosPorLeccion } from './curso';
import { DatosService } from './datos.service';

const preguntas = [
  {
    codigo: 'print("2" + "3")',
    opciones: ['5', '23', 'Error'],
    correcta: '23',
    nota: 'Las comillas convierten los números en texto. El signo + une las dos cadenas.',
  },
  {
    codigo: 'const x = 4; console.log(x * 2);',
    opciones: ['42', '6', '8'],
    correcta: '8',
    nota: 'El asterisco multiplica 4 por 2.',
  },
  {
    codigo: 'print(7 > 7)',
    opciones: ['False', 'True', '7'],
    correcta: 'False',
    nota: 'Los valores son iguales. Para incluir la igualdad se usa >=.',
  },
  {
    codigo: 'console.log(11 % 3);',
    opciones: ['3', '2', '1'],
    correcta: '2',
    nota: 'El operador % devuelve el resto de la división. 11 es 3 por 3 más 2.',
  },
];

@Component({
  selector: 'app-retos',
  imports: [IonContent, IonButton, RouterLink],
  template: `<ion-content
    ><main class="contenedor inicio">
      <section>
        <h1>Retos rápidos</h1>
        <p class="muted">Practica sin cambiar tus XP.</p>
        <div class="tarjeta">
          @if (preguntas[indice()]; as reto) {
            <p class="etiqueta">Pregunta {{ indice() + 1 }} de {{ preguntas.length }}</p>
            <h2>¿Qué se muestra en la consola?</h2>
            <div class="terminal">
              <code>{{ reto.codigo }}</code>
            </div>
            @for (opcion of reto.opciones; track $index) {
              <ion-button
                [fill]="respuesta() === opcion ? 'solid' : 'outline'"
                [disabled]="!!respuesta()"
                (click)="responder(opcion)"
                >{{ opcion }}</ion-button
              >
            }
            @if (respuesta()) {
              <p role="status">
                <strong>{{
                  respuesta() === reto.correcta ? '¡Correcto!' : 'Respuesta correcta: ' + reto.correcta
                }}</strong>
                {{ reto.nota }}
              </p>
              <ion-button (click)="siguiente()">{{
                indice() + 1 === preguntas.length ? 'Ver resultado' : 'Siguiente'
              }}</ion-button>
            }
          } @else {
            <h2>{{ aciertos() }} de {{ preguntas.length }} aciertos</h2>
            <ion-button (click)="reiniciar()">Volver a jugar</ion-button>
          }
        </div>
      </section>
      <section class="tarjeta">
        <h2>Mis logros · {{ hechas().length * puntos }} XP</h2>
        <p>
          {{
            hechas().length ? '⭐ Primer ejercicio superado' : 'Completa tu primer ejercicio para ganar una estrella.'
          }}
        </p>
        @for (curso of cursos(); track curso.id) {
          <a [routerLink]="['/aula']" [queryParams]="{ curso: curso.id }"
            >{{ curso.nombre }} · {{ curso.total }} / {{ curso.lecciones.length }}
            {{ curso.total === curso.lecciones.length ? '🏆' : '' }}</a
          >
        }
      </section>
    </main></ion-content
  >`,
  styles: `
    .tarjeta {
      display: grid;
      gap: 1rem;
      margin-top: 1rem;
      padding: 1.4rem;
    }
    a {
      color: var(--acento);
      font-weight: 700;
      padding: 0.65rem;
      background: var(--superficie);
      border-radius: 12px;
    }
  `,
  styleUrls: ['./inicio/inicio.page.scss'],
})
export class RetosPage {
  readonly hechas = inject(DatosService).completadas;
  readonly puntos = puntosPorLeccion;
  readonly cursos = computed(() =>
    cursos.map((curso) => ({ ...curso, total: curso.lecciones.filter((l) => this.hechas().includes(l.id)).length })),
  );
  readonly preguntas = preguntas;
  readonly indice = signal(0);
  readonly respuesta = signal('');
  readonly aciertos = signal(0);
  responder(valor: string): void {
    if (this.respuesta()) return;
    this.respuesta.set(valor);
    if (valor === preguntas[this.indice()].correcta) this.aciertos.update((n) => n + 1);
  }
  siguiente(): void {
    this.respuesta.set('');
    this.indice.update((n) => n + 1);
  }
  reiniciar(): void {
    this.indice.set(0);
    this.aciertos.set(0);
  }
}
