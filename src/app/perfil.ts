export interface Perfil {
  alias: string;
  granja: string;
  nivel: string;
  lenguaje: string;
}

export const perfilInicial: Perfil = {
  alias: '',
  granja: 'Valle Verde',
  nivel: 'Principiante',
  lenguaje: 'python',
};

export const niveles = ['Principiante', 'Intermedio', 'Avanzado'];
