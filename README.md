# Shader 3D → 59D FLOWMUX Bundle

A self-contained WebGL2 shader laboratory for lifting a 3D raymarch field into a configurable **3D→59D latent manifold**, then projecting it back into color, density, curvature, and motion.

The uploaded `FLOWMUX.zip` was inspected and indexed. It contains MP4 source material, but the videos are not duplicated here to keep this generated bundle light. Use the importer to activate them as local video textures.

## Run

```bash
unzip shader-3d-59d-flowmux-bundle.zip
cd shader-3d-59d-flowmux-bundle
python3 server.py
```

Open:

```text
http://127.0.0.1:8059
```

## Optional: import FLOWMUX videos as shader textures

```bash
python3 tools/import_flowmux.py /path/to/FLOWMUX.zip --out media/flowmux --mode symlink-or-extract
python3 server.py
```

Then click **Load FLOWMUX manifest** in the browser UI, or drop/select a video file manually.

## What it does

- Starts with a camera ray in 3D.
- Lifts each sampled 3D point into up to 59 procedural dimensions.
- Uses pairwise phase rotations, strain, shell-density, and projection basis accumulation.
- Collapses the high-dimensional state into a volumetric raymarch color field.
- Exposes live controls for dimension count, projection mode, fold, manifold strain, palette, exposure, ray steps, and video texture mixing.

## Main files

```text
index.html                  browser shader dashboard
server.py                   zero-dependency local server
src/app.js                  WebGL2 runtime + UI orchestration
src/videoMux.js             optional FLOWMUX video texture loader
src/presets.js              preset management
shaders/hyper59.vert.glsl   fullscreen triangle vertex shader
shaders/hyper59.frag.glsl   3D→59D raymarch fragment shader
shaders/hyper59.lib.glsl    reusable high-dimensional GLSL notes/snippets
presets/hyper59.presets.json
config/dimensions59.json
tools/import_flowmux.py     extract/index videos from FLOWMUX.zip
tools/export_shader_pack.py collect shader files for other engines
```

## Controls

- **Dimensions**: 3 to 59 active manifold coordinates.
- **Projection**: spherical, toroidal, lattice, Lagrangian, and FLOWMUX modes.
- **Fold / strain**: controls high-dimensional curvature and energy.
- **Ray steps**: quality/performance trade-off.
- **Video mix**: blends local FLOWMUX video texture into the field.
- **Pointer field**: mouse/touch input steers the manifold.

## Embed in other projects

The shader uses WebGL2 / GLSL ES 3.00. Copy `shaders/hyper59.frag.glsl` and provide the uniforms listed in `docs/UNIFORMS.md`.

## Safety / performance

This is a GPU visual engine. On weaker laptops start with 32–48 ray steps and 12–24 dimensions, then climb toward 59D.
# soulm8
