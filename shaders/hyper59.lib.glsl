// hyper59.lib.glsl
// Reusable concepts for porting the 3D→59D shader to TouchDesigner, Three.js, regl, Shadertoy, or native OpenGL.
//
// Core idea:
//   vec3 p → float dim[59]  // high-dimensional latent coordinates
//   dim[59] → density, strain, phase, projector RGB
//
// Uniform contract is documented in docs/UNIFORMS.md.
// The production shader is shaders/hyper59.frag.glsl.

#ifndef HYPER59_MAX_DIM
#define HYPER59_MAX_DIM 59
#endif

// Minimal pseudo-code:
// for i in 0..dimCount-1:
//   q = rotate(p, phase(i,time,mouse))
//   v = sin(dot(q, irrationalBasis(i))) + cos(length(q)*freq(i))
//   kinetic += v*v
//   potential += cos(v*pi + i)
//   projector += rgbBasis(i)*v
// lagrangian = kinetic - potential
// density = projection(lagrangian, shell, strain)
