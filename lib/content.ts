/** Todo el contenido del portafolio vive aquí: para actualizarlo no hace falta tocar componentes. */

export const person = {
  brand: "Oscar Morelos",
  fullName: "Oscar David Morelos Reyes",
  email: "odmr345@gmail.com",
  whatsapp: "https://wa.me/525558661766",
  github: "https://github.com/Davebot-b9",
  linkedin: "https://www.linkedin.com/in/oscar-morelos-reyes-696460205/",
  instagram: "https://www.instagram.com/_davesound_dev",
  youtube: "https://www.youtube.com/channel/UClVumPqV_lRptOOfUeByE5g",
} as const;

export const navigation = [
  { href: "#actual", label: "Hoy" },
  { href: "#trayectoria", label: "Trayectoria" },
  { href: "#proyectos", label: "Proyectos" },
  { href: "#videojuegos", label: "Videojuegos" },
  { href: "#contacto", label: "Contacto" },
] as const;

/** Orden de los dibujos en public/pixel/lugares.png (scripts/pixel-art/landmarks.mjs). */
export const landmarkOrder = [
  "utel",
  "kataplum",
  "supervecino",
  "afterlife",
  "asofarma",
  "accesspack",
  "biomarine",
  "ferrer",
  "salinas",
] as const;

/** Mundos del juego y del mapa; el arte está en public/pixel/mundo-*.png (scripts/pixel-art/worlds.mjs). */
export type WorldId = "ciudad" | "selva" | "noche" | "cosmos";

export interface Job {
  id: (typeof landmarkOrder)[number];
  /** Nombre de su carta de lotería. */
  card: string;
  /** Mundo donde ocurre la etapa; el mapa supone 3, 2, 2 y 2 etapas por mundo (scripts/pixel-art/build.mjs). */
  world: WorldId;
  /** Número de carta, en orden cronológico; la escuela es el nivel 0. */
  level: number;
  /** Letrero del minijuego: hasta 4 caracteres. */
  sign: string;
  /** Momento de la etapa en el mapa del trayecto. */
  when: string;
  /** Qué representó esta etapa, en pocas palabras. */
  headline: string;
  company: string;
  role: string;
  period: string;
  duration?: string;
  stack: string[];
  missions: string[];
}

export const currentJob: Job = {
  id: "salinas",
  card: "El jugador",
  world: "cosmos",
  level: 8,
  sign: "HOY",
  when: "Hoy",
  headline: "Aquí estoy hoy",
  company: "Grupo Salinas",
  role: "Desarrollador frontend",
  period: "Actualidad",
  stack: ["Frontend"],
  missions: [],
};

export const school: Job = {
  id: "utel",
  card: "El tecolote",
  world: "ciudad",
  level: 0,
  sign: "2019",
  when: "2019",
  headline: "Estudiar y trabajar al mismo tiempo",
  company: "UTEL",
  role: "Licenciatura en Sistemas Computacionales",
  period: "2019 a 2023",
  stack: ["Programación", "Videojuegos 2D"],
  missions: [
    "Empecé la carrera en 2019 y la terminé en 2023.",
    "Trabajé mientras estudiaba: primero en un parque de diversiones, luego en atención al cliente y después en un estudio de videojuegos.",
    "Mi práctica de grado fue un juego de plataformas en 2D.",
  ],
};

/** Empleos anteriores, del primero al más reciente. */
export const pastJobs: Job[] = [
  {
    id: "kataplum",
    card: "El mono",
    world: "ciudad",
    level: 1,
    sign: "2019",
    when: "2019",
    headline: "Mi primer trabajo formal",
    company: "Kataplum",
    role: "Parque de diversiones",
    period: "2019",
    stack: ["Trato con el público"],
    missions: [
      "Entré a trabajar a un parque de diversiones el mismo año en que empecé la carrera.",
      "Fue mi primer empleo formal.",
    ],
  },
  {
    id: "supervecino",
    card: "La guacamaya",
    world: "ciudad",
    level: 2,
    sign: "TEL",
    when: "Después",
    headline: "De contestar llamadas a ser líder",
    company: "Supervecino",
    role: "Asesor de experiencia con el cliente",
    period: "Menta México, entre 2019 y 2022",
    stack: ["Atención al cliente", "Liderazgo"],
    missions: [
      "Atendí a los clientes por teléfono.",
      "Llegué a ser líder.",
      "Seguía estudiando la carrera.",
    ],
  },
  {
    id: "afterlife",
    card: "El xolo",
    world: "selva",
    level: 3,
    sign: "2022",
    when: "2022",
    headline: "Programar un videojuego como servicio social",
    company: "AfterLife Game Studios",
    role: "Gameplay programmer",
    period: "Ago 2022 a abr 2023",
    duration: "8 meses",
    stack: ["Unity", "C#"],
    missions: [
      "Hice aquí el servicio social de la licenciatura.",
      "Desarrollé y mejoré el modo de juego Dungeon de Nova Miningverse.",
      "Programé la inteligencia de los enemigos con máquinas de estados finitos.",
      "Optimicé código y recursos gráficos para mejorar el rendimiento del juego.",
    ],
  },
  {
    id: "asofarma",
    card: "La serpiente",
    world: "selva",
    level: 4,
    sign: "2023",
    when: "2023",
    headline: "Mi primer empleo ya como desarrollador web",
    company: "Asofarma",
    role: "Desarrollador Python",
    period: "May 2023 a mar 2024",
    duration: "10 meses",
    stack: ["Django", "Python", "SQLite"],
    missions: [
      "Creé y mantuve plataformas web en Django para inventarios, control de lotes y trazabilidad de medicamentos.",
      "Administré bases de datos en SQLite, cuidando su integridad y seguridad.",
      "Automaticé validaciones de calidad, alertas de stock y generación de reportes.",
      "Refactoricé código en Python para mejorar el rendimiento de las aplicaciones.",
      "Trabajé con calidad, producción y TI para desarrollar soluciones a la medida.",
    ],
  },
  {
    id: "accesspack",
    card: "El conejo",
    world: "noche",
    level: 5,
    sign: "2024",
    when: "2024",
    headline: "Un chatbot para repartidores",
    company: "AccessPack",
    role: "Desarrollador de IA",
    period: "Abr a jul 2024",
    duration: "3 meses",
    stack: ["Python", "GPT-4", "Llama 3.1"],
    missions: [
      "Desarrollé la API de un chatbot de reclutamiento y soporte para conductores de delivery.",
      "Implementé pruebas de automatización con GPT-4 y Llama 3.1.",
      "Creé un transcriptor de minutas que convierte juntas en texto, con resumen, puntos clave y análisis de sentimiento.",
    ],
  },
  {
    id: "biomarine",
    card: "El ajolote",
    world: "noche",
    level: 6,
    sign: "2024",
    when: "2024",
    headline: "Software para la producción industrial",
    company: "Biomarine CDMX",
    role: "Desarrollador Python",
    period: "Ago 2024 a mar 2025",
    duration: "7 meses",
    stack: ["Angular", "Django", "FastAPI", "MySQL"],
    missions: [
      "Creé aplicaciones web en Django para la gestión de producción e inventarios.",
      "Desarrollé interfaces web dinámicas con Angular.",
      "Modelé y optimicé bases de datos en MySQL y SQLite.",
      "Construí APIs REST con Django Rest Framework para comunicar sistemas industriales.",
      "Implementé microservicios con FastAPI y Flask para generar etiquetas y gestionar inventarios.",
      "Llevé las migraciones de Django para actualizar la estructura de las bases de datos.",
    ],
  },
  {
    id: "ferrer",
    card: "El jaguar",
    world: "cosmos",
    level: 7,
    sign: "2025",
    when: "2025",
    headline: "Plataformas con IA para un despacho",
    company: "Ferrer y Asociados",
    role: "Desarrollador fullstack",
    period: "Mayo de 2025",
    stack: ["React", "Next.js", "IA"],
    missions: [
      "Renové y di mantenimiento a la plataforma de gestión de agentes.",
      "Desarrollé interfaces web dinámicas con React y Next.js.",
      "Construí un sistema de gestión de auditorías potenciado con inteligencia artificial para el despacho de Auditoría.",
      "Creé la plataforma central del equipo de innovación: gestión de proyectos, monitoreo de redes y reportes de prensa.",
    ],
  },
];

/** El trayecto completo: lo recorren el mapa de la sección y los letreros del minijuego. */
export const journey: Job[] = [school, ...pastJobs, currentJob];

export interface Skill {
  name: string;
  proof: string;
}

export const frontendSkills: Skill[] = [
  { name: "React y Next.js", proof: "Interfaces web dinámicas en Ferrer y Asociados" },
  { name: "TypeScript", proof: "La interfaz completa de NEO Workflows" },
  { name: "Angular", proof: "Interfaces de producción e inventarios en Biomarine" },
  { name: "Tailwind CSS", proof: "Este portafolio" },
];

export interface World {
  id: WorldId;
  title: string;
  text: string;
  tools: string[];
}

/** Recorrido que avanza con el scroll: lo que hago además del frontend, un mundo por tema. */
export const worlds: World[] = [
  {
    id: "selva",
    title: "Desarrollo mundos virtuales",
    text: "Empecé programando enemigos en un estudio de videojuegos y sigo haciendo los míos: mecánicas, jefes finales y mapas, desde cero.",
    tools: ["Unity", "C#", "Unreal Engine", "C++", "SFML"],
  },
  {
    id: "noche",
    title: "Les doy inteligencia",
    text: "En AccessPack hice un chatbot para repartidores y un transcriptor de juntas. En Ferrer y Asociados, un sistema de auditorías con IA.",
    tools: ["GPT-4", "Llama 3.1", "Python"],
  },
  {
    id: "cosmos",
    title: "Creo experiencias reales",
    text: "Detrás de cada pantalla hay APIs y datos. Los construí para inventarios, lotes de medicamentos y etiquetas de producción.",
    tools: ["Django", "FastAPI", "Flask", "MySQL", "SQLite"],
  },
];

export const neoWorkflows = {
  title: "NEO Workflows",
  description:
    "Un centro de control para decisiones con IA. Le das un texto, busca precedentes parecidos, consulta un modelo local y decide según su nivel de confianza. Cada decisión queda registrada.",
  detail:
    "La interfaz reúne centro de control, playground, historial, editor de workflows y fine-tuning. Todo corre en local con Docker y una GPU.",
  url: "https://github.com/Davebot-b9/neo-workflows",
  services: [
    { name: "Interfaz", tech: "TypeScript, React, Vite", highlight: true },
    { name: "API y lógica", tech: "Go, PostgreSQL" },
    { name: "Búsqueda semántica", tech: "Rust" },
    { name: "Modelo y fine-tuning", tech: "Python" },
  ],
};

export const otherProjects = [
  {
    title: "TechPal",
    kind: "Aplicación web",
    description: "Chat de soporte técnico con interfaz en React y Vite, y un backend en FastAPI que maneja la conversación.",
    url: "https://github.com/Davebot-b9/techpal",
  },
  {
    title: "SoundFresh",
    kind: "Aplicación de escritorio",
    description:
      "Reproductor de música en Python y PyQt6, con cuentas de usuario, playlists guardadas en SQLite y contraseñas cifradas.",
    url: "https://github.com/Davebot-b9/SoundFresh-Reproductor",
    image: "/juegos/soundfresh.jpg",
  },
];

export const foxAdventure = {
  title: "Fox Adventure",
  description:
    "Un juego de plataformas en 2D hecho en Unity. Escribí en C# cada mecánica desde cero y creé las animaciones en el motor. El arte viene de la tienda de Unity.",
  systems: [
    "Enemigos terrestres y voladores",
    "Jefe final: un tanque con minas y proyectiles",
    "Mapa para elegir nivel, con gemas y tiempo objetivo",
    "Checkpoints, plataformas móviles e interruptores",
  ],
  url: "https://github.com/Davebot-b9/FoxAdventure",
};

export const otherGames = [
  {
    title: "Epic Survival Game",
    engine: "Unreal Engine 4 y C++",
    description:
      "Demo de supervivencia en tercera persona, basada en un proyecto de ejemplo: inventario, ciclo de día y noche, y enemigos con IA.",
    image: "/image-4.png",
    pixelated: false,
    url: "https://github.com/Davebot-b9/EpicSurvivalGame",
  },
  {
    title: "3D Platformer",
    engine: "Unity y C#",
    description: "Plataformas en 3D donde los enemigos usan NavMesh para encontrar la ruta y perseguir al jugador.",
    image: "/pixel/portada-3d-platformer.png",
    pixelated: true,
    url: "https://github.com/Davebot-b9/3D-Platformer",
  },
  {
    title: "Asteroids",
    engine: "C++ y SFML",
    description: "El clásico de arcade sin motor de por medio: nave, disparos, colisiones y explosiones animadas.",
    image: "/pixel/portada-asteroids.png",
    pixelated: true,
    url: "https://github.com/Davebot-b9/Asteroids",
  },
];
