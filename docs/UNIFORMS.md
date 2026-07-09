# Uniform contract

`shaders/hyper59.frag.glsl` expects these uniforms:

| Uniform | Type | Meaning |
|---|---:|---|
| `u_resolution` | `vec2` | render target size in pixels |
| `u_time` | `float` | elapsed seconds |
| `u_timeScale` | `float` | temporal multiplier |
| `u_mouse` | `vec2` | pointer position in pixels |
| `u_dimCount` | `int` | active dimensions, clamped 3–59 by UI |
| `u_raySteps` | `int` | volumetric ray steps |
| `u_projection` | `int` | 0 spherical, 1 toroidal, 2 lattice, 3 lagrangian, 4 flowmux |
| `u_palette` | `int` | 0 aurora, 1 blackbody, 2 spectra, 3 ice-rhone, 4 afrho-cypher |
| `u_fold` | `float` | 3D pre-fold and latent curvature |
| `u_strain` | `float` | high-dimensional strain damping |
| `u_density` | `float` | volume density scalar |
| `u_exposure` | `float` | post tonemap exposure |
| `u_videoMix` | `float` | optional video texture mixing amount |
| `u_videoReady` | `float` | 1 when sampler has live video |
| `u_video` | `sampler2D` | optional FLOWMUX/local video texture |
