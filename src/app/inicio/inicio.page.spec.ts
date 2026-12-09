import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { InicioPage } from './inicio.page';

describe('InicioPage', () => {
  it('crea la página', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(InicioPage);

    expect(fixture.componentInstance.curso().nombre).toBe('Python');
  });
});
