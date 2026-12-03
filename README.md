# Konsung HES-7 — Visor 3D

Visor interactivo (órbita / zoom) del monitor paciente **Konsung HES-7**.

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

## GitHub Pages / dominio

URL: https://hes.toast.com.ar/

Pages está en **Deploy from a branch** (`main` /) con CNAME `hes.toast.com.ar`.
`npm run build` copia `dist/` a la raíz (`index.html` + `assets/`) con `base: '/'`
para que los assets resuelvan en `/assets/...` (no `/HES-7/...`).

## Notas

- UI en español.
- Controles: OrbitControls + rotación automática opcional.
- Referencias fotográficas en `public/textures/` (fotos limpias del dispositivo).
