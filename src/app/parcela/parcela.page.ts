import type { OnDestroy } from '@angular/core';
import { Component, signal } from '@angular/core';
import { IonButton, IonContent } from '@ionic/angular';

const pasos = [
  { orden: 'sembrar()', resultado: '¡Ya asoman los brotes!', pista: 'Siembra antes de regar.' },
  { orden: 'regar()', resultado: 'Las hortalizas están listas.', pista: 'Riega los brotes para que crezcan.' },
  {
    orden: 'cosechar()',
    resultado: '¡Cesta llena! Primera cosecha completa.',
    pista: 'Recoge las hortalizas maduras.',
  },
];

@Component({
  selector: 'app-parcela',
  imports: [IonContent, IonButton],
  templateUrl: './parcela.page.html',
  styleUrls: ['./parcela.page.scss'],
})
export class ParcelaPage implements OnDestroy {
  readonly pasos = pasos;
  readonly codigo = signal('');
  readonly fase = signal(0);
  readonly enCurso = signal(false);
  readonly mensaje = signal('');
  private pausa?: ReturnType<typeof setTimeout>;

  agregar(orden: string): void {
    const programa = this.codigo().trimEnd();
    this.codigo.set(programa ? programa + '\n' + orden : orden);
  }

  ejecutar(): void {
    if (this.enCurso()) return;
    this.fase.set(0);
    const lineas = this.codigo()
      .split('\n')
      .map((texto, i) => ({ orden: texto.trim(), numero: i + 1 }))
      .filter((linea) => linea.orden);
    if (!lineas.length || lineas.length > 8) {
      this.mensaje.set('Escribe entre 1 y 8 órdenes, una por línea.');
      return;
    }

    this.enCurso.set(true);
    const avanzar = () => {
      const indice = this.fase();
      const paso = pasos[indice];
      const linea = lineas[indice];
      const prefijo = 'Línea ' + linea.numero + ' · ';
      // El editor solo reconoce las órdenes de la parcela.
      if (!pasos.some((p) => p.orden === linea.orden)) {
        this.mensaje.set(prefijo + 'Orden desconocida. Usa uno de los tres botones y conserva los paréntesis.');
      } else if (!paso) {
        this.mensaje.set(prefijo + 'La cesta ya está llena. Elimina las órdenes después de la cosecha.');
      } else if (linea.orden !== paso.orden) {
        this.mensaje.set(prefijo + paso.pista);
      } else {
        this.fase.set(indice + 1);
        this.mensaje.set(prefijo + paso.resultado);
        if (lineas[indice + 1]) {
          this.pausa = setTimeout(avanzar, 900);
          return;
        }
      }
      this.enCurso.set(false);
    };
    avanzar();
  }

  reiniciar(): void {
    clearTimeout(this.pausa);
    this.enCurso.set(false);
    this.codigo.set('');
    this.fase.set(0);
    this.mensaje.set('');
  }

  ionViewWillLeave(): void {
    this.reiniciar();
  }

  ngOnDestroy(): void {
    clearTimeout(this.pausa);
  }
}
