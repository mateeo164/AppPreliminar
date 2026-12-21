import { Component, input, output } from '@angular/core';

import { retos } from './retos';

@Component({
  selector: 'app-mapa',
  template: ` <div class="islas">
    @for (reto of retos; track reto.id; let i = $index) {
      @let hecho = superados().includes(reto.id);
      @let cerrado = i > siguiente();
      <button
        type="button"
        class="nivel"
        [class.superado]="hecho"
        [class.actual]="i === siguiente()"
        [attr.aria-disabled]="cerrado"
        [attr.aria-label]="
          'Reto ' + (i + 1) + ', ' + reto.titulo + ', ' + (hecho ? 'superado' : cerrado ? 'bloqueado' : 'disponible')
        "
        (click)="elegir.emit(i)"
      >
        {{ i + 1 }}
        @if (i === siguiente()) {
          <img class="jugador" src="assets/img/retos/flow.png" alt="" />
        } @else {
          <img [src]="hecho ? 'assets/img/retos/estrella.png' : 'assets/img/retos/candado.png'" alt="" />
        }
      </button>
    }
  </div>`,
  styleUrls: ['./mapa.component.scss'],
})
export class MapaComponent {
  readonly retos = retos;
  readonly siguiente = input.required<number>();
  readonly superados = input.required<string[]>();
  readonly elegir = output<number>();
}
