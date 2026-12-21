import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { ParcelaPage } from './parcela.page';

describe('ParcelaPage', () => {
  let parcela: ParcelaPage;

  beforeEach(() => {
    parcela = TestBed.createComponent(ParcelaPage).componentInstance;
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('ejecuta la cosecha por fases y empieza desde cero al repetir', () => {
    parcela.agregar('sembrar()');
    parcela.agregar('regar()');
    parcela.agregar('cosechar()');
    parcela.ejecutar();
    expect(parcela.fase()).toBe(1);
    vi.advanceTimersByTime(900);
    expect(parcela.fase()).toBe(2);
    vi.advanceTimersByTime(900);
    expect(parcela.fase()).toBe(3);
    expect(parcela.enCurso()).toBe(false);
    parcela.ejecutar();
    expect(parcela.fase()).toBe(1);
  });

  it('se detiene en la línea incorrecta sin interpretar código externo', () => {
    parcela.codigo.set('sembrar()\n\ncosechar()');
    parcela.ejecutar();
    vi.runAllTimers();
    expect(parcela.mensaje()).toContain('Línea 3');
    expect(parcela.fase()).toBe(1);
    parcela.codigo.set('sembrar(); regar()');
    parcela.ejecutar();
    expect(parcela.mensaje()).toContain('Orden desconocida');
    expect(parcela.fase()).toBe(0);
  });

  it('limita el programa y cancela los pasos pendientes al reiniciar', () => {
    parcela.codigo.set('sembrar()\n'.repeat(9));
    parcela.ejecutar();
    expect(parcela.mensaje()).toContain('8 órdenes');
    parcela.codigo.set('sembrar()\nregar()');
    parcela.ejecutar();
    parcela.reiniciar();
    vi.runAllTimers();
    expect(parcela.fase()).toBe(0);
    expect(parcela.codigo()).toBe('');
    expect(parcela.mensaje()).toBe('');
  });
});
