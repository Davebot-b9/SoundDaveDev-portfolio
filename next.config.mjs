/** @type {import('next').NextConfig} */
const nextConfig = {
  // El sitio pasó de varias páginas a una sola; las rutas anteriores siguen funcionando.
  async redirects() {
    return [
      { source: "/about-me", destination: "/#trayectoria", permanent: true },
      { source: "/services", destination: "/#actual", permanent: true },
      { source: "/portfolio", destination: "/#proyectos", permanent: true },
      { source: "/testimonials", destination: "/#contacto", permanent: true },
    ];
  },
};

export default nextConfig;
