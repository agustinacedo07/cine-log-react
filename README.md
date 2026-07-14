# CineLog

Tu diario personal de películas y series: búscalas, valóralas del 1 al 5,
organiza tu biblioteca y recibe recomendaciones basadas en tu propio gusto.

Hecho con **Vite + React 19 + TypeScript + React Router**, usando
**[TMDB](https://www.themoviedb.org/)** como fuente de datos.

## Puesta en marcha

```bash
npm install
npm run dev
```

Abre `http://localhost:5173`, ve a **Ajustes** y pega tu API key gratuita
de TMDB (la sacas en https://www.themoviedb.org/settings/api). Se guarda
solo en tu navegador.

## Scripts

- `npm run dev` — servidor de desarrollo con recarga en caliente
- `npm run build` — comprueba tipos y genera el build de producción en `dist/`
- `npm run preview` — sirve el build de producción localmente
- `npm run lint` — pasa el linter (oxlint)

## Documentación

Este proyecto incluye **[MANUAL.md](./MANUAL.md)**: una guía de cómo está
montada la app y por qué, pensada para alguien que viene de Vue y está
aprendiendo React sobre la marcha. Léela antes de tocar el código si
vienes de Vue — te ahorrará bastantes "¿y esto por qué se hace así?".

## Dónde seguir a partir de aquí

El proyecto está pensado para crecer. Algunas ideas naturales de
siguientes pasos:

- Sustituir `LocalStorageLibraryRepository` por una que hable con tu
  propio backend (el patrón ya está preparado, ver `src/services/`).
- Listas personalizadas ("mis 10 favoritas de terror", etc.).
- Exportar/importar tu biblioteca en JSON.
- Un motor de recomendaciones más fino (ahora mismo es solo por géneros
  más repetidos entre tus mejores valoraciones).
