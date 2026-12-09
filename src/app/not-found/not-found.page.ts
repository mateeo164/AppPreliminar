import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonButton, IonContent } from '@ionic/angular';

import { DatosService } from '../datos.service';

@Component({
  selector: 'app-not-found',
  templateUrl: './not-found.page.html',
  styleUrls: ['./not-found.page.scss'],
  imports: [IonButton, IonContent, RouterLink],
})
export class NotFoundPage {
  readonly usuario = inject(DatosService).usuario;
}
