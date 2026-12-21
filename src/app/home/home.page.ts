import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { IonHeader, IonRouterOutlet, IonToolbar } from '@ionic/angular';

import { MarcaComponent } from '../components/marca/marca.component';
import { DatosService } from '../datos.service';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  imports: [IonHeader, IonRouterOutlet, IonToolbar, RouterLink, RouterLinkActive, MarcaComponent],
})
export class HomePage {
  readonly menu = [
    { nombre: 'Inicio', ruta: '/aula/inicio', icono: 'granja/inicio' },
    { nombre: 'Mi ruta', ruta: '/aula', icono: 'retos/mapa' },
    { nombre: 'Parcela', ruta: '/aula/parcela', icono: 'granja/parcela' },
    { nombre: 'Retos', ruta: '/aula/retos', icono: 'retos/estrella' },
    { nombre: 'Ajustes', ruta: '/aula/ajustes', icono: 'granja/ajustes' },
  ];
  private readonly datos = inject(DatosService);
  private readonly router = inject(Router);

  salir(): void {
    this.datos.salir();
    void this.router.navigateByUrl('/acceso', { replaceUrl: true });
  }
}
