export const colores = [
  { nombre: 'Verde', valor: '#087451', oscuro: '#71e3b3' },
  { nombre: 'Azul', valor: '#185cb4', oscuro: '#9cc8ff' },
  { nombre: 'Violeta', valor: '#6943b2', oscuro: '#c9afff' },
];

export const fuentes = [
  { nombre: 'Sans serif', valor: 'system-ui, sans-serif' },
  { nombre: 'Serif', valor: 'Georgia, serif' },
  { nombre: 'Monoespaciada', valor: 'Consolas, monospace' },
];

export interface Preferencias {
  oscuro: boolean;
  color: number;
  fuente: number;
  tamano: number;
}

export const preferenciasIniciales: Preferencias = {
  oscuro: false,
  color: 0,
  fuente: 0,
  tamano: 16,
};

export function aplicarPreferencias(preferencias: Preferencias): void {
  const raiz = document.documentElement;
  const color = colores[preferencias.color];
  raiz.classList.toggle('ion-palette-dark', preferencias.oscuro);
  raiz.style.setProperty('--acento', preferencias.oscuro ? color.oscuro : color.valor);
  raiz.style.setProperty('--ion-font-family', fuentes[preferencias.fuente].valor);
  raiz.style.fontSize = preferencias.tamano + 'px';
}
