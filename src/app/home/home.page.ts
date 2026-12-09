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
  private readonly datos = inject(DatosService);
  private readonly router = inject(Router);

  salir(): void {
    this.datos.salir();
    void this.router.navigateByUrl('/acceso', { replaceUrl: true });
  }
}
