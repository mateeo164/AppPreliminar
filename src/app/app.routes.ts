import { inject } from '@angular/core';
import { Router, type ActivatedRouteSnapshot, type Routes, type UrlTree } from '@angular/router';

import { cursoDeLeccion, nivelDisponible } from './curso';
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
      { path: 'parcela', loadComponent: () => import('./parcela/parcela.page').then((m) => m.ParcelaPage) },
      { path: 'retos', loadComponent: () => import('./retos/retos.page').then((m) => m.RetosPage) },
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
          (ruta: ActivatedRouteSnapshot): boolean | UrlTree => {
            const id = ruta.paramMap.get('id') ?? '';
            const router = inject(Router);

            if (!cursoDeLeccion(id)) {
              return router.createUrlTree(['/not-found']);
            }

            return nivelDisponible(id, inject(DatosService).completadas()) || router.createUrlTree(['/aula']);
          },
        ],
        loadComponent: () => import('./leccion/leccion.page').then((m) => m.LeccionPage),
      },
      {
        path: 'ajustes',
        loadComponent: () => import('./ajustes/ajustes.page').then((m) => m.AjustesPage),
      },
      { path: '**', redirectTo: '/not-found' },
    ],
  },
  { path: '', pathMatch: 'full', redirectTo: 'acceso' },
  {
    path: 'not-found',
    loadComponent: () => import('./not-found/not-found.page').then((m) => m.NotFoundPage),
  },
  { path: '**', redirectTo: 'not-found' },
];
