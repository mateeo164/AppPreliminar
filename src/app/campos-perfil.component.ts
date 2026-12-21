import { Component, input } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { cursos } from './curso';
import { niveles, type Perfil } from './perfil';

@Component({
  selector: 'app-campos-perfil',
  imports: [FormsModule],
  template: ` <label class="campo"
      >Apodo<input name="alias" maxlength="32" autocomplete="nickname" [(ngModel)]="perfil().alias" required
    /></label>
    <label class="campo"
      >Nombre de la granja<input name="granja" maxlength="28" [(ngModel)]="perfil().granja" required
    /></label>
    <label class="campo"
      >Experiencia<select name="nivel" [(ngModel)]="perfil().nivel">
        @for (nivel of niveles; track nivel) {
          <option [value]="nivel">{{ nivel }}</option>
        }
      </select></label
    >
    <label class="campo"
      >Lenguaje inicial<select name="lenguaje" [(ngModel)]="perfil().lenguaje">
        @for (curso of cursos; track curso.id) {
          <option [value]="curso.id">{{ curso.nombre }}</option>
        }
      </select></label
    >`,
  styles: `
    :host {
      display: grid;
      gap: 0.75rem;
    }
  `,
})
export class CamposPerfilComponent {
  readonly perfil = input.required<Perfil>();
  readonly niveles = niveles;
  readonly cursos = cursos;
}
