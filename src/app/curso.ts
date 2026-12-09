interface CompletarTexto {
  tipo: 'texto';
  funcion: string;
  salida: string;
}

export interface OrdenDeCodigo {
  tipo: 'orden';
  piezas: string[];
  orden: number[];
  pasos: string[];
  salida: string;
}

export type BloquePython = 'if' | 'else';

interface SeguirCondicion {
  tipo: 'condicion';
  bloques: Record<BloquePython, string>;
  casos: { nota: number; bloque: BloquePython; salida: string }[];
}

interface Leccion {
  id: string;
  titulo: string;
  resumen: string;
  objetivo: string;
  ejemplo?: string;
  pista: string;
  tutorial: { archivo?: string; descripcion: string };
  actividad: CompletarTexto | OrdenDeCodigo | SeguirCondicion;
}

const python: Leccion[] = [
  {
    id: 'primer-programa',
    tutorial: {
      archivo: 'python',
      descripcion:
        'Pon el texto entre comillas dentro de print(). Al ejecutar la línea se muestra el mensaje sin comillas.',
    },
    titulo: 'Mostrar texto',
    resumen: 'Completa una instrucción con print().',
    objetivo: 'Completa print() para que muestre «Hola, mundo».',
    ejemplo: 'print("Buenos días")',
    pista: 'Puedes usar comillas simples o dobles, siempre que sean iguales al inicio y al final.',
    actividad: {
      tipo: 'texto',
      funcion: 'print',
      salida: 'Hola, mundo',
    },
  },
  {
    id: 'variables',
    tutorial: {
      descripcion:
        'En el ejemplo, precio vale 8. El programa suma 2, guarda 10 en total y muestra ese valor con print(total).',
    },
    titulo: 'Variables',
    resumen: 'Ordena tres líneas y sigue el valor de cada variable.',
    objetivo: 'Ordena las líneas para guardar 4 en puntos, sumar 3 y mostrar el total.',
    ejemplo: 'precio = 8\ntotal = precio + 2\nprint(total)',
    pista: 'Python lee de arriba abajo. Antes de usar una variable, dale un valor.',
    actividad: {
      tipo: 'orden',
      piezas: ['print(total)', 'total = puntos + 3', 'puntos = 4'],
      orden: [2, 1, 0],
      pasos: ['puntos vale 4', 'total vale 7', 'print(total) muestra 7'],
      salida: '7',
    },
  },
  {
    id: 'condiciones',
    tutorial: {
      descripcion:
        'El ejemplo compara la edad con 18. Con 17 se ejecuta else y se muestra «Debe esperar». Con 18 se ejecuta if y se muestra «Puede entrar».',
    },
    titulo: 'Condiciones',
    resumen: 'Sigue un if con dos valores distintos.',
    objetivo: 'Para cada nota, toca el bloque que se ejecutará.',

    pista: 'El signo >= incluye el 10. Si la comparación es falsa, se ejecuta else.',
    actividad: {
      tipo: 'condicion',
      bloques: {
        if: 'if nota >= 10:\n    print("Aprobado")',
        else: 'else:\n    print("No aprobado")',
      },
      casos: [
        { nota: 9, bloque: 'else', salida: 'No aprobado' },
        { nota: 10, bloque: 'if', salida: 'Aprobado' },
      ],
    },
  },
];

const javascript: Leccion[] = [
  {
    id: 'js-consola',
    tutorial: {
      archivo: 'javascript',
      descripcion:
        'Escribe el mensaje entre comillas dentro de console.log(). Al ejecutar la línea, el texto aparece en la consola.',
    },
    titulo: 'Escribir en la consola',
    resumen: 'Muestra texto con console.log().',
    objetivo: 'Completa console.log() para que muestre «Hola, JavaScript».',
    ejemplo: 'console.log("Buenos días");',
    pista: 'Escribe el mensaje entre comillas simples o dobles.',
    actividad: { tipo: 'texto', funcion: 'console.log', salida: 'Hola, JavaScript' },
  },
  {
    id: 'js-constantes',
    tutorial: {
      descripcion: 'El ejemplo declara base con const, calcula total sumando 1 y muestra 5 con console.log(total).',
    },
    titulo: 'Constantes',
    resumen: 'Declara valores con const y calcula un total.',
    objetivo: 'Ordena el código para sumar 2 al precio y mostrar el total.',
    ejemplo: 'const base = 4;\nconst total = base + 1;\nconsole.log(total);',
    pista: 'Declara precio antes de usarlo para calcular total.',
    actividad: {
      tipo: 'orden',
      piezas: ['console.log(total);', 'const total = precio + 2;', 'const precio = 6;'],
      orden: [2, 1, 0],
      pasos: ['precio vale 6', 'total vale 8', 'console.log(total) muestra 8'],
      salida: '8',
    },
  },
];

export const cursos = [
  { id: 'python', nombre: 'Python', lecciones: python },
  { id: 'javascript', nombre: 'JavaScript', lecciones: javascript },
];

export const puntosPorLeccion = 20;

export function cursoDeLeccion(id: string): (typeof cursos)[number] | undefined {
  return cursos.find((curso) => curso.lecciones.some((leccion) => leccion.id === id));
}

export function nivelDisponible(id: string, completadas: string[]): boolean {
  const lecciones = cursoDeLeccion(id)?.lecciones;
  if (!lecciones) {
    return false;
  }

  const posicion = lecciones.findIndex((leccion) => leccion.id === id);
  return lecciones.slice(0, posicion).every((leccion) => completadas.includes(leccion.id));
}
