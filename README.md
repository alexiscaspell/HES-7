# Konsung HES-7 — Visor 3D

Visor interactivo (órbita / zoom) del monitor paciente **Konsung HES-7** para TostaMel.

Modelo procedural de calidad product-viz (no fotogrametría), con texturas canvas y geometría detallada de puertos, botones, módulo posterior, clips de cable y kickstand.

## Desarrollo

```bash
npm install
npm run dev
```

Abrir `http://127.0.0.1:5173/`.

## Build

```bash
npm run build
npm run preview
```

## GitHub Pages

URL: https://alexiscaspell.github.io/HES-7/

Hoy Pages está en **Deploy from a branch** (`main` /). Por eso `npm run build`
también copia `dist/` a la raíz del repo (`index.html` + `assets/`) para que
GitHub sirva el bundle de producción (no el HTML de Vite con `/src/main.tsx`).

Alternativa (opcional): Settings → Pages → Source = **GitHub Actions** y usar
el workflow `.github/workflows/deploy-pages.yml`.

## Notas

- UI en español.
- Controles: OrbitControls + rotación automática opcional.
- Referencias fotográficas en `public/textures/` (fotos limpias del dispositivo).
