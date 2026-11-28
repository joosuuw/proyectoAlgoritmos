import type { ReactNode } from "react";
import type { CreditStats } from "../hooks/useCreditData";
import type { ModuleId } from "../components/layout/Sidebar";
import StatsCards from "../components/dashboard/StatsCards";

interface InicioProps {
  stats: CreditStats;
  loading: boolean;
  error: string | null;
  onNavigate: (module: ModuleId) => void;
}

interface Feature {
  title: string;
  description: string;
  bullets: string[];
  icon: ReactNode;
  target: ModuleId;
  action: string;
}

const STACK = [
  "React 18",
  "TypeScript",
  "Vite",
  "Web Worker",
  "CodeMirror",
  "Chart.js",
  "Lezer Python",
  "SVG",
];

const FEATURES: Feature[] = [
  {
    title: "Ordenamiento",
    description:
      "Ordena los registros con tres algoritmos clásicos y compara su costo real.",
    bullets: [
      "Bubble Sort, Merge Sort y Quick Sort implementados desde cero.",
      "Nueve variables numéricas y orden ascendente o descendente.",
      "Comparaciones, intercambios y milisegundos por ejecución.",
      "El trabajo corre en un Web Worker para no congelar la interfaz.",
    ],
    target: "ordenamiento",
    action: "Abrir ordenamiento",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <path d="M4 7h13M4 12h9M4 17h5" strokeLinecap="round" />
        <path d="M18 12v7m0 0 2.5-2.5M18 19l-2.5-2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: "Búsqueda",
    description:
      "Encuentra todos los préstamos que comparten un valor exacto en la variable que elijas.",
    bullets: [
      "Búsqueda secuencial, binaria, ternaria y por interpolación.",
      "Devuelve todas las coincidencias, no solo la primera.",
      "La tabla se filtra con los resultados y muestra el costo de la búsqueda.",
    ],
    target: "busqueda",
    action: "Abrir búsqueda",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <circle cx="10.5" cy="10.5" r="5.5" />
        <path d="m15 15 4.5 4.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    title: "Búsqueda textual",
    description:
      "Encuentra categorías o fragmentos dentro de los campos de texto del dataset.",
    bullets: [
      "KMP con tabla LPS, O(N + m), implementado desde cero.",
      "Comparación directa contra una búsqueda ingenua O(N·m).",
      "Chips de categorías, resaltado de coincidencias y métricas por búsqueda.",
    ],
    target: "textual",
    action: "Abrir búsqueda textual",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <path d="M4 6h9M4 10h6M4 14h4" strokeLinecap="round" />
        <circle cx="16" cy="15" r="3.5" />
        <path d="m18.6 17.6 3 3" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    title: "Indexación avanzada",
    description:
      "Indexa clientes con dos árboles balanceados y observa cómo reaccionan al buscar y escribir.",
    bullets: [
      "AVL con equilibrio por altura y Rojo-Negro con equilibrio por colores.",
      "Búsqueda, inserción y eliminación en ambos índices con la misma clave.",
      "Comparación de altura, rotaciones, recoloreos, comparaciones y tiempos.",
      "Vista reducida de los árboles y justificación de cada regla.",
    ],
    target: "indexacion",
    action: "Abrir indexación",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <circle cx="12" cy="4.5" r="2.2" />
        <circle cx="5.5" cy="18" r="2.2" />
        <circle cx="18.5" cy="18" r="2.2" />
        <path d="M10.6 6.5 6.8 15.9M13.4 6.5l3.8 9.4" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    title: "Optimización de cartera",
    description:
      "Elige la cartera que maximiza el interés ajustado por riesgo sin pasarse del presupuesto.",
    bullets: [
      "Mochila 0/1 exacta con programación dinámica, O(n·W).",
      "Alternativa voraz O(n log n) para comparar exactitud y velocidad.",
      "Matriz de correlación y justificación de cada préstamo elegido.",
    ],
    target: "optimizacion",
    action: "Abrir optimización",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <path d="M4 19V5m0 14h16" strokeLinecap="round" strokeLinejoin="round" />
        <path d="m7 15 3.5-4 3 2.5L19 7" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M19 7h-3.5M19 7v3.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: "Análisis de grafo",
    description:
      "Modela los grados crediticios como un grafo ponderado y busca la ruta de menor costo.",
    bullets: [
      "Nodos: grados loan_grade con su tasa de interés media.",
      "Aristas: tasa conjunta de dos grados; cada grado conecta con los dos siguientes.",
      "Dijkstra con montículo binario y camino resaltado en SVG.",
    ],
    target: "grafos",
    action: "Abrir análisis de grafo",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <circle cx="5.5" cy="12" r="2.5" />
        <circle cx="18.5" cy="5.5" r="2.5" />
        <circle cx="18.5" cy="18.5" r="2.5" />
        <path d="m7.7 10.8 8.6-4.1M7.7 13.2l8.6 4.1M18.5 8v8" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    title: "Analizador de algoritmos",
    description:
      "Pega código Python y obtén su complejidad temporal y espacial sin ejecutarlo.",
    bullets: [
      "Parser Lezer y AST propio; la sintaxis no se interpreta con expresiones regulares.",
      "Complejidad, tabla de componentes, evidencia y estructuras auxiliares.",
      "Recurrencia, Teorema Maestro, grafo de llamadas y comparación en escala logarítmica.",
      "41 fragmentos de ejemplo listos para cargar.",
    ],
    target: "analizador",
    action: "Abrir analizador",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <path d="M8.5 7 3.5 12l5 5M15.5 7l5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
];

const SORTING_ROWS = [
  {
    name: "Bubble Sort",
    best: "O(n)",
    average: "O(n²)",
    worst: "O(n²)",
    space: "O(1)",
    note: "Estable; corta antes si el arreglo ya está ordenado.",
  },
  {
    name: "Merge Sort",
    best: "O(n log n)",
    average: "O(n log n)",
    worst: "O(n log n)",
    space: "O(n)",
    note: "Estable; divide y vencerás con arreglo auxiliar.",
  },
  {
    name: "Quick Sort",
    best: "O(n log n)",
    average: "O(n log n)",
    worst: "O(n²)",
    space: "O(log n)",
    note: "In-place; usa la mediana de tres como pivote.",
  },
];

const SEARCH_ROWS = [
  {
    name: "Secuencial",
    complexity: "O(n)",
    requirement: "Ninguno; recorre los elementos hasta encontrar el valor.",
  },
  {
    name: "Binaria",
    complexity: "O(log n + k)",
    requirement: "Datos ordenados de forma ascendente; k es el número de coincidencias.",
  },
  {
    name: "Ternaria",
    complexity: "O(log₃ n + k)",
    requirement: "Datos ordenados; divide el rango con dos puntos intermedios.",
  },
  {
    name: "Interpolación",
    complexity: "O(log log n) promedio · O(n) peor",
    requirement: "Datos ordenados y distribuidos de forma aproximadamente uniforme.",
  },
];

const TEXT_SEARCH_ROWS = [
  {
    name: "KMP",
    complexity: "O(N + m)",
    space: "O(m)",
    note: "Construye la tabla LPS y nunca retrocede en el texto; ideal para patrones con prefijos repetidos.",
  },
  {
    name: "Ingenua",
    complexity: "O(N·m) peor",
    space: "O(1)",
    note: "Reinicia la comparación en cada posición; simple y suficiente para textos cortos.",
  },
];

const INDEX_ROWS = [
  {
    name: "AVL",
    complexity: "O(log n)",
    space: "O(n)",
    note: "Diferencia de altura ≤ 1; árbol más bajo, pero más rotaciones al escribir.",
  },
  {
    name: "Rojo-Negro",
    complexity: "O(log n)",
    space: "O(n)",
    note: "Colores e igual altura negra; menos ajustes, árbol algo más alto.",
  },
];

const TECHNIQUE_ROWS = [
  {
    name: "Mochila 0/1 (DP)",
    module: "Optimización",
    complexity: "O(n·W) tiempo y espacio",
    goal: "Máximo valor ajustado por riesgo sin superar el presupuesto.",
  },
  {
    name: "Voraz (Greedy)",
    module: "Optimización",
    complexity: "O(n log n)",
    goal: "Aproximación rápida que ordena por valor ajustado por dólar prestado.",
  },
  {
    name: "Dijkstra",
    module: "Grafo",
    complexity: "O((V + E) log V)",
    goal: "Camino de menor tasa acumulada entre los grados crediticios.",
  },
];

const ANALYZER_CATEGORIES = [
  "Ordenamiento",
  "Búsqueda",
  "Grafos",
  "Árboles",
  "Programación dinámica",
  "Backtracking",
  "Greedy",
  "Divide y vencerás",
  "Recursión",
  "Iterativo",
];

const DATASET_FIELDS = [
  "person_age",
  "person_income",
  "person_home_ownership",
  "person_emp_length",
  "loan_intent",
  "loan_grade",
  "loan_amnt",
  "loan_int_rate",
  "loan_status",
  "loan_percent_income",
  "cb_person_default_on_file",
  "cb_person_cred_hist_length",
];

const ENGINEERING_DETAILS = [
  {
    title: "Web Worker",
    text: "El ordenamiento se ejecuta fuera del hilo principal; una nueva selección cancela el trabajo anterior.",
  },
  {
    title: "Parser propio",
    text: "El analizador convierte Python en un AST con Lezer y un motor de costos, no con expresiones regulares.",
  },
  {
    title: "Gráfico a mano",
    text: "El grafo se dibuja en SVG: nodos, aristas curvas, pesos y camino óptimo resaltado.",
  },
  {
    title: "Escala logarítmica",
    text: "Chart.js compara el crecimiento de hasta seis algoritmos analizados en una misma gráfica.",
  },
  {
    title: "CSV robusto",
    text: "El parser respeta comillas dobles y valores escapados al leer el dataset de préstamos.",
  },
  {
    title: "Tema persistente",
    text: "El modo claro u oscuro se guarda en localStorage y se aplica a toda la interfaz.",
  },
];

const STEPS = [
  {
    title: "Elige un módulo",
    text: "La barra lateral separa Inicio, los módulos de riesgo crediticio y el analizador de algoritmos.",
  },
  {
    title: "Ordena y compara",
    text: "En Ordenamiento selecciona algoritmo, variable y sentido; las métricas se recalculan al instante.",
  },
  {
    title: "Busca coincidencias",
    text: "En Búsqueda elige método, variable y valor; la tabla queda filtrada con todos los registros encontrados.",
  },
  {
    title: "Busca texto",
    text: "En Búsqueda Textual elige un campo categórico, prueba KMP o la búsqueda ingenua y compara sus métricas.",
  },
  {
    title: "Indexa clientes",
    text: "En Indexación avanzada elige la clave, consulta ambos árboles y prueba inserciones y eliminaciones.",
  },
  {
    title: "Optimiza el presupuesto",
    text: "Ejecuta la mochila DP y el voraz con el mismo monto y compara valor ajustado, calidad y tiempo.",
  },
  {
    title: "Recorre el grafo",
    text: "En Análisis de Grafo elige el grado destino y revisa el camino de menor costo y sus aristas.",
  },
  {
    title: "Analiza tu código",
    text: "Pega una función Python o carga un ejemplo para obtener complejidad, recurrencia y comparación.",
  },
];

const ACHIEVEMENTS = [
  "Implementa desde cero ordenamiento, búsqueda numérica, búsqueda textual KMP y los árboles AVL y Rojo-Negro, sin delegar en librerías.",
  "Compara KMP contra la fuerza bruta y explica por qué la tabla LPS evita repetir comparaciones.",
  "Construye índices dinámicos con búsqueda, inserción y eliminación, y mide el costo de reequilibrar cada árbol.",
  "Mide el costo empírico (comparaciones, intercambios, iteraciones y tiempo) y lo contrasta con la complejidad teórica.",
  "Resuelve un problema de optimización con dos enfoques: programación dinámica exacta y voraz aproximada.",
  "Modela los datos como un grafo ponderado y aplica Dijkstra con cola de prioridad.",
  "Analiza código Python de forma estática: patrones, complejidad, recurrencias y Teorema Maestro.",
  "Integra una interfaz React + TypeScript con CSV, Web Worker, SVG, Chart.js y tema persistente.",
];

const LIMITATIONS = [
  "El CSV incluido es una muestra sintética; para datos reales hay que reemplazarlo manteniendo el encabezado.",
  "El analizador no ejecuta el código: estima el peor caso con heurísticas y puede quedarse corto con código muy idiomático o librerías no modeladas.",
  "La calidad crediticia se deduce de correlaciones del dataset, no de un modelo predictivo entrenado.",
  "El grafo conecta cada grado con los dos siguientes porque el dataset no registra transiciones reales; los pesos son tasas medias.",
  "Los tiempos dependen del equipo y del navegador: sirven para comparar algoritmos, no como benchmark absoluto.",
  "Binaria, ternaria e interpolación ordenan una copia antes de buscar; ese costo O(n log n) no forma parte de la métrica mostrada.",
  "En textos cortos, el preprocesamiento O(m) de KMP puede hacer que realice más comparaciones que la búsqueda ingenua; su ventaja aparece con textos largos o patrones repetitivos.",
  "La altura de los árboles depende del orden de inserción y de la clave elegida; los tiempos de búsqueda son promedios y pueden variar entre ejecuciones.",
  "La vista gráfica de los árboles usa solo 12 claves para que la estructura sea legible; las métricas se calculan sobre el dataset completo.",
];

function Complexity({ children }: { children: ReactNode }) {
  return <code className="inicio__complexity">{children}</code>;
}

export default function Inicio({
  stats,
  loading,
  error,
  onNavigate,
}: InicioProps) {
  return (
    <div className="inicio">
      <section className="card inicio__intro" aria-labelledby="inicio-que-es">
        <div>
          <p className="inicio__kicker">Descripción general</p>
          <h2 id="inicio-que-es">
            Riesgo crediticio y algoritmos en un mismo tablero
          </h2>
          <p>
            Este programa es un <strong>dashboard interactivo</strong> para
            explorar una cartera de préstamos y, al mismo tiempo, un{" "}
            <strong>laboratorio de algoritmos</strong>. Carga el dataset de
            riesgo crediticio, resume sus indicadores, ordena y busca registros
            con distintos métodos, busca categorías y fragmentos de texto con
            KMP, indexa clientes con AVL y Rojo-Negro, calcula la cartera más
            rentable bajo un presupuesto, modela los grados crediticios como un
            grafo y analiza código Python de forma estática.
          </p>
          <p>
            No es solo una tabla: cada módulo expone el costo de lo que hace
            (comparaciones, intercambios, iteraciones, tiempo y complejidad), de
            modo que se puede comparar el comportamiento real con el teórico y
            entender por qué conviene cada técnica según el problema.
          </p>
        </div>

        <ul className="inicio__stack" aria-label="Tecnologías utilizadas">
          {STACK.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      {loading && <p className="state">Cargando dataset…</p>}

      {error && (
        <div className="state state--error" role="alert">
          <strong>No se pudieron cargar los datos.</strong>
          <span>{error}</span>
        </div>
      )}

      {!loading && !error && stats.total > 0 && (
        <section className="inicio__summary" aria-labelledby="inicio-cifras">
          <header className="inicio__section-header">
            <h2 id="inicio-cifras">La cartera en cifras</h2>
            <p>
              Indicadores calculados en vivo a partir del CSV cargado. La tabla
              completa está disponible en los módulos de ordenamiento y
              búsqueda.
            </p>
          </header>
          <StatsCards stats={stats} />
        </section>
      )}

      <section className="inicio__section" aria-labelledby="inicio-funciones">
        <header className="inicio__section-header">
          <p className="inicio__kicker">Funcionalidades</p>
          <h2 id="inicio-funciones">Todo lo que puedes hacer</h2>
          <p>
            Siete módulos que combinan el análisis de la cartera con herramientas
            de algoritmos, bajo una idea común: hacer visible el costo de cada
            decisión algorítmica.
          </p>
        </header>

        <div className="inicio__features">
          {FEATURES.map((feature) => (
            <article className="card inicio__feature" key={feature.title}>
              <span className="inicio__feature-icon">{feature.icon}</span>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
              <ul className="inicio__feature-list">
                {feature.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
              <button
                type="button"
                className="btn btn--outline inicio__feature-action"
                onClick={() => onNavigate(feature.target)}
              >
                {feature.action}
                <span aria-hidden="true">→</span>
              </button>
            </article>
          ))}
        </div>
      </section>

      <section className="card inicio__block" aria-labelledby="inicio-cobertura">
        <header className="inicio__block-header">
          <h2 id="inicio-cobertura">Cobertura de algoritmos</h2>
          <p>
            Técnicas implementadas, su complejidad y el requisito que necesita
            cada una. Las métricas de la interfaz se miden en cada ejecución
            sobre el dataset cargado.
          </p>
        </header>

        <div className="inicio__tables">
          <div className="inicio__table-block">
            <h3>Ordenamiento</h3>
            <div className="inicio__table-wrapper">
              <table className="inicio__table">
                <thead>
                  <tr>
                    <th scope="col">Algoritmo</th>
                    <th scope="col">Mejor caso</th>
                    <th scope="col">Promedio</th>
                    <th scope="col">Peor caso</th>
                    <th scope="col">Espacio</th>
                    <th scope="col">Rasgo distintivo</th>
                  </tr>
                </thead>
                <tbody>
                  {SORTING_ROWS.map((row) => (
                    <tr key={row.name}>
                      <td>{row.name}</td>
                      <td><Complexity>{row.best}</Complexity></td>
                      <td><Complexity>{row.average}</Complexity></td>
                      <td><Complexity>{row.worst}</Complexity></td>
                      <td><Complexity>{row.space}</Complexity></td>
                      <td>{row.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="inicio__table-block">
            <h3>Búsqueda</h3>
            <div className="inicio__table-wrapper">
              <table className="inicio__table">
                <thead>
                  <tr>
                    <th scope="col">Algoritmo</th>
                    <th scope="col">Complejidad</th>
                    <th scope="col">Requisito</th>
                  </tr>
                </thead>
                <tbody>
                  {SEARCH_ROWS.map((row) => (
                    <tr key={row.name}>
                      <td>{row.name}</td>
                      <td><Complexity>{row.complexity}</Complexity></td>
                      <td>{row.requirement}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="inicio__table-block">
            <h3>Búsqueda textual</h3>
            <div className="inicio__table-wrapper">
              <table className="inicio__table">
                <thead>
                  <tr>
                    <th scope="col">Algoritmo</th>
                    <th scope="col">Tiempo</th>
                    <th scope="col">Espacio</th>
                    <th scope="col">Justificación</th>
                  </tr>
                </thead>
                <tbody>
                  {TEXT_SEARCH_ROWS.map((row) => (
                    <tr key={row.name}>
                      <td>{row.name}</td>
                      <td><Complexity>{row.complexity}</Complexity></td>
                      <td><Complexity>{row.space}</Complexity></td>
                      <td>{row.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="inicio__table-block">
            <h3>Indexación avanzada</h3>
            <div className="inicio__table-wrapper">
              <table className="inicio__table">
                <thead>
                  <tr>
                    <th scope="col">Estructura</th>
                    <th scope="col">Tiempo</th>
                    <th scope="col">Espacio</th>
                    <th scope="col">Justificación</th>
                  </tr>
                </thead>
                <tbody>
                  {INDEX_ROWS.map((row) => (
                    <tr key={row.name}>
                      <td>{row.name}</td>
                      <td><Complexity>{row.complexity}</Complexity></td>
                      <td><Complexity>{row.space}</Complexity></td>
                      <td>{row.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="inicio__table-block">
            <h3>Optimización y grafos</h3>
            <div className="inicio__table-wrapper">
              <table className="inicio__table">
                <thead>
                  <tr>
                    <th scope="col">Técnica</th>
                    <th scope="col">Módulo</th>
                    <th scope="col">Complejidad</th>
                    <th scope="col">Objetivo</th>
                  </tr>
                </thead>
                <tbody>
                  {TECHNIQUE_ROWS.map((row) => (
                    <tr key={row.name}>
                      <td>{row.name}</td>
                      <td>{row.module}</td>
                      <td><Complexity>{row.complexity}</Complexity></td>
                      <td>{row.goal}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="inicio__analyzer">
          <h3>Analizador estático de Python</h3>
          <p>
            Reconoce la categoría del algoritmo, calcula tiempo y espacio,
            explica cada bloque, construye la recurrencia, aplica el Teorema
            Maestro cuando corresponde y dibuja el grafo de llamadas. Cubre
            estas familias:
          </p>
          <ul className="inicio__chips">
            {ANALYZER_CATEGORIES.map((category) => (
              <li key={category}>{category}</li>
            ))}
          </ul>
        </div>
      </section>

      <div className="inicio__split">
        <article className="card inicio__block inicio__dataset" aria-labelledby="inicio-dataset">
          <header className="inicio__block-header">
            <h2 id="inicio-dataset">El dataset</h2>
            <p>
              Usa el mismo esquema que el <em>Credit Risk Dataset</em> de Kaggle.
              La muestra incluida es sintética (150 filas) y se puede reemplazar
              por datos reales conservando el encabezado.
            </p>
          </header>
          <p className="inicio__dataset-note">
            <strong>Variable objetivo:</strong> <code>loan_status</code> vale 1
            cuando el préstamo entró en default y 0 cuando se pagó. Los demás
            campos describen al solicitante, el préstamo y su historial.
          </p>
          <ul className="inicio__fields" aria-label="Campos del dataset">
            {DATASET_FIELDS.map((field) => (
              <li key={field}>{field}</li>
            ))}
          </ul>
        </article>

        <article className="card inicio__block" aria-labelledby="inicio-como-usar">
          <header className="inicio__block-header">
            <h2 id="inicio-como-usar">Cómo recorrerlo</h2>
            <p>Un flujo sugerido para aprovechar todos los módulos.</p>
          </header>
          <ol className="inicio__steps">
            {STEPS.map((step) => (
              <li key={step.title}>
                <strong>{step.title}.</strong> {step.text}
              </li>
            ))}
          </ol>
        </article>
      </div>

      <section className="card inicio__block" aria-labelledby="inicio-detalles">
        <header className="inicio__block-header">
          <h2 id="inicio-detalles">Detalles de implementación</h2>
          <p>
            Decisiones técnicas que sostienen la interfaz y mantienen el análisis
            rápido incluso con datasets grandes.
          </p>
        </header>
        <div className="inicio__details">
          {ENGINEERING_DETAILS.map((detail) => (
            <div className="inicio__detail" key={detail.title}>
              <strong>{detail.title}</strong>
              <p>{detail.text}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="inicio__split">
        <article className="card inicio__block" aria-labelledby="inicio-alcance">
          <header className="inicio__block-header">
            <h2 id="inicio-alcance">Qué cumple el programa</h2>
            <p>Objetivos académicos y de ingeniería que cubre el proyecto.</p>
          </header>
          <ul className="inicio__checks">
            {ACHIEVEMENTS.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>

        <article className="card inicio__block" aria-labelledby="inicio-limites">
          <header className="inicio__block-header">
            <h2 id="inicio-limites">Supuestos y limitaciones</h2>
            <p>Conviene tenerlos presentes al interpretar los resultados.</p>
          </header>
          <ul className="inicio__limits-list">
            {LIMITATIONS.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>
      </div>

      <p className="inicio__footer">
        Proyecto académico de análisis de algoritmos aplicado al riesgo
        crediticio. Navega con la barra lateral para abrir cada módulo.
      </p>
    </div>
  );
}
