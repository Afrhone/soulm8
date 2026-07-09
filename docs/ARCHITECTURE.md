# 3D → 59D architecture

The shader is a high-dimensional projection engine, not a literal 59-axis camera. A 3D raymarch point is lifted into 59 scalar latent coordinates. Those coordinates encode phase, strain, shell density, kinetic energy, potential energy, and projection color basis.

```text
screen pixel
  ↓
3D camera ray
  ↓
volumetric sample p ∈ R³
  ↓
for D01..D59:
  rotate p over xy/yz/zx phase pairs
  compute scalar latent coordinate vᵢ
  accumulate kinetic, potential, strain, shell, RGB basis
  ↓
L = kinetic - potential
  ↓
projection mode maps {L, shell, strain, phase} → density
  ↓
ray integration collapses density/color back to screen RGB
```

## Projection modes

- **Spherical**: shell/sphere density with folded radial rings.
- **Toroidal**: torus-like density around xz axis.
- **Lattice**: repeated high-dimensional crystal cells.
- **Lagrangian**: kinetic minus potential energy field.
- **FLOWMUX**: ribbon/vortex projection designed to receive video texture modulation.

## Why 59D?

59 is treated as the maximum latent basis count. Every dimension has deterministic frequency, rotation phase, and RGB basis. The UI can reduce the active dimensions to compare lower-dimensional projections.
