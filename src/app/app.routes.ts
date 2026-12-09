import { inject } from '@angular/core';
import { Router, type ActivatedRouteSnapshot, type Routes, type UrlTree } from '@angular/router';

import { nivelDisponible } from './curso';
import { DatosService } from './datos.service';

export const routes: Routes = [
  {
    path: 'acceso',
    canActivate: [
      (): boolean | UrlTree => !inject(DatosService).usuario() || inject(Router).createUrlTree(['/aula/inicio']),
    ],
    loadComponent: () => import('./acceso/acceso.page').then((m) => m.AccesoPage),
  },
  {
    path: 'aula',
    canActivate: [
      (): boolean | UrlTree => Boolean(inject(DatosService).usuario()) || inject(Router).createUrlTree(['/acceso']),
    ],
    loadComponent: () => import('./home/home.page').then((m) => m.HomePage),
    children: [
      {
        path: 'inicio',
        loadComponent: () => import('./inicio/inicio.page').then((m) => m.InicioPage),
      },
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () => import('./aula/aula.page').then((m) => m.AulaPage),
      },
      {
        path: 'leccion/:id',
        canActivate: [
          (ruta: ActivatedRouteSnapshot): boolean | UrlTree =>
            nivelDisponible(ruta.paramMap.get('id') ?? '', inject(DatosService).completadas()) ||
            inject(Router).createUrlTree(['/aula']),
        ],
        loadComponent: () => import('./leccion/leccion.page').then((m) => m.LeccionPage),
      },
      {
        path: 'ajustes',
        loadComponent: () => import('./ajustes/ajustes.page').then((m) => m.AjustesPage),
      },
      { path: '**', redirectTo: '' },
    ],
  },
  { path: '', pathMatch: 'full', redirectTo: 'acceso' },
  { path: '**', redirectTo: 'acceso' },
];
