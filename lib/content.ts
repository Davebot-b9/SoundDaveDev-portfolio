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

export type JobArt = "salinas" | "ferrer" | "biomarine" | "accesspack" | "asofarma" | "afterlife";

export interface Job {
  id: JobArt;
  /** Número de carta, en orden cronológico. */
  level: number;
  company: string;
  role: string;
  period: string;
  duration?: string;
  stack: string[];
  missions: string[];
}

export const currentJob: Job = {
  id: "salinas",
  level: 6,
  company: "Grupo Salinas",
  role: "Desarrollador frontend",
  period: "Actualidad",
  stack: ["Frontend"],
  missions: [],
};

export const pastJobs: Job[] = [
  {
    id: "ferrer",
    level: 5,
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
  {
    id: "biomarine",
    level: 4,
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
    id: "accesspack",
    level: 3,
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
    id: "asofarma",
    level: 2,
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
    id: "afterlife",
    level: 1,
    company: "AfterLife Game Studios",
    role: "Gameplay programmer",
    period: "Ago 2022 a abr 2023",
    duration: "8 meses",
    stack: ["Unity", "C#"],
    missions: [
      "Desarrollé y mejoré el modo de juego Dungeon de Nova Miningverse.",
      "Programé la inteligencia de los enemigos con máquinas de estados finitos.",
      "Optimicé código y recursos gráficos para mejorar el rendimiento del juego.",
    ],
  },
];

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

export const backendSkills: Skill[] = [
  { name: "Django y DRF", proof: "Inventarios, lotes y trazabilidad en Asofarma y Biomarine" },
  { name: "FastAPI y Flask", proof: "Microservicios de etiquetas en Biomarine" },
  { name: "GPT-4 y Llama", proof: "Chatbot y transcriptor de juntas en AccessPack" },
  { name: "MySQL y SQLite", proof: "Modelado y optimización en Biomarine" },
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
