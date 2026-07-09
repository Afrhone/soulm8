import { PRESETS, applyPresetToControls, readControls } from './presets.js';
import { VideoMux } from './videoMux.js';

const canvas = document.getElementById('glCanvas');
const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, stencil: false, preserveDrawingBuffer: true });
if (!gl) {
  document.body.innerHTML = '<main class="panel"><h1>WebGL2 required</h1><p>This shader bundle needs a WebGL2-capable browser/GPU.</p></main>';
  throw new Error('WebGL2 unavailable');
}

const $ = (id) => document.getElementById(id);
const controls = {
  dimCount: $('dimCount'), raySteps: $('raySteps'), fold: $('fold'), strain: $('strain'), density: $('density'), exposure: $('exposure'),
  timeScale: $('timeScale'), videoMix: $('videoMix'), projection: $('projection'), palette: $('palette')
};
const outputs = {
  dimCount: $('dimOut'), raySteps: $('stepsOut'), fold: $('foldOut'), strain: $('strainOut'), density: $('densityOut'), exposure: $('exposureOut'),
  timeScale: $('timeScaleOut'), videoMix: $('videoMixOut')
};

const state = {
  start: performance.now(), paused: false, pauseTime: 0, mouse: [0, 0], fps: 0, frame: 0, lastFpsAt: performance.now(), fpsFrames: 0
};

async function loadText(url) {
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error(`Failed to load ${url}: ${res.status}`);
  return await res.text();
}

function compileShader(type, source, label) {
  const sh = gl.createShader(type);
  gl.shaderSource(sh, source);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(sh);
    console.error(source.split('\n').map((l, i) => `${String(i + 1).padStart(4)} ${l}`).join('\n'));
    throw new Error(`${label} compile error:\n${log}`);
  }
  return sh;
}

function createProgram(vsSource, fsSource) {
  const prog = gl.createProgram();
  gl.attachShader(prog, compileShader(gl.VERTEX_SHADER, vsSource, 'vertex'));
  gl.attachShader(prog, compileShader(gl.FRAGMENT_SHADER, fsSource, 'fragment'));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    throw new Error(`program link error:\n${gl.getProgramInfoLog(prog)}`);
  }
  return prog;
}

const [vs, fs] = await Promise.all([
  loadText('./shaders/hyper59.vert.glsl'),
  loadText('./shaders/hyper59.frag.glsl')
]);
const program = createProgram(vs, fs);
gl.useProgram(program);
const vao = gl.createVertexArray();
gl.bindVertexArray(vao);

const U = Object.fromEntries([
  'u_resolution','u_time','u_timeScale','u_mouse','u_dimCount','u_raySteps','u_projection','u_palette','u_fold','u_strain','u_density','u_exposure','u_videoMix','u_videoReady','u_video'
].map((name) => [name, gl.getUniformLocation(program, name)]));

const videoMux = new VideoMux(gl);
videoMux.bindToUI({
  fileInput: $('videoFile'),
  loadManifestBtn: $('loadManifest'),
  manifestSelect: $('manifestVideos'),
  status: $('stats')
});

gl.uniform1i(U.u_video, 0);

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.max(2, Math.floor(canvas.clientWidth * dpr));
  const h = Math.max(2, Math.floor(canvas.clientHeight * dpr));
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w; canvas.height = h;
    gl.viewport(0, 0, w, h);
  }
}
window.addEventListener('resize', resize);

function updateOutput() {
  for (const [key, out] of Object.entries(outputs)) {
    const input = controls[key];
    if (!input) continue;
    const value = Number(input.value);
    out.textContent = Number.isInteger(value) ? String(value) : value.toFixed(2);
  }
}
Object.values(controls).forEach((input) => input.addEventListener('input', updateOutput));
updateOutput();

function setPreset(name) {
  const p = PRESETS[name];
  if (!p) return;
  applyPresetToControls(p, controls);
  updateOutput();
}
document.querySelectorAll('[data-preset]').forEach((button) => {
  button.addEventListener('click', () => setPreset(button.dataset.preset));
});

$('pauseBtn').addEventListener('click', () => {
  state.paused = !state.paused;
  $('pauseBtn').textContent = state.paused ? 'Resume' : 'Pause';
  if (!state.paused) {
    const now = performance.now();
    state.start += now - state.pauseTime;
  } else {
    state.pauseTime = performance.now();
  }
});

$('toggleUi').addEventListener('click', () => $('hud').classList.toggle('hidden'));
window.addEventListener('keydown', (ev) => {
  if (ev.key.toLowerCase() === 'h') $('hud').classList.toggle('hidden');
  if (ev.key.toLowerCase() === 's') {
    const a = document.createElement('a');
    a.download = `hyper59-${Date.now()}.png`;
    a.href = canvas.toDataURL('image/png');
    a.click();
  }
});

function pointer(ev) {
  const r = canvas.getBoundingClientRect();
  const x = (ev.clientX - r.left) / Math.max(r.width, 1);
  const y = 1 - (ev.clientY - r.top) / Math.max(r.height, 1);
  state.mouse = [x * canvas.width, y * canvas.height];
}
canvas.addEventListener('pointermove', pointer);
canvas.addEventListener('pointerdown', pointer);

function drawDimGraph(params, t) {
  const c = $('dimGraph');
  const ctx = c.getContext('2d');
  const w = c.width, h = c.height;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(255,255,255,0.035)';
  ctx.fillRect(0, 0, w, h);
  const dim = params.dimCount;
  for (let i = 0; i < 59; i++) {
    const x = 10 + (w - 20) * (i / 58);
    const active = i < dim;
    const phase = Math.sin(t * 0.7 + i * 0.47) * 0.5 + 0.5;
    const y = h - 12 - phase * (h - 28);
    ctx.beginPath();
    ctx.arc(x, y, active ? 3.2 : 1.4, 0, Math.PI * 2);
    ctx.fillStyle = active ? `rgba(${120+phase*120},${160+phase*80},255,0.88)` : 'rgba(255,255,255,0.16)';
    ctx.fill();
    if (i > 0 && active) {
      const px = 10 + (w - 20) * ((i - 1) / 58);
      const py = h - 12 - (Math.sin(t * 0.7 + (i - 1) * 0.47) * 0.5 + 0.5) * (h - 28);
      ctx.strokeStyle = 'rgba(180,210,255,0.22)';
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x, y); ctx.stroke();
    }
  }
  ctx.fillStyle = 'rgba(245,247,255,0.75)';
  ctx.font = '12px ui-sans-serif, system-ui';
  ctx.fillText(`${dim} active dimensions · projection ${params.projection}`, 12, 18);
}

function render(now) {
  resize();
  if (!state.paused) state.frame++;
  const t = state.paused ? (state.pauseTime - state.start) / 1000 : (now - state.start) / 1000;
  const params = readControls(controls);

  videoMux.update();

  gl.useProgram(program);
  gl.bindVertexArray(vao);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, videoMux.texture);

  gl.uniform2f(U.u_resolution, canvas.width, canvas.height);
  gl.uniform1f(U.u_time, t);
  gl.uniform1f(U.u_timeScale, params.timeScale);
  gl.uniform2f(U.u_mouse, state.mouse[0], state.mouse[1]);
  gl.uniform1i(U.u_dimCount, params.dimCount);
  gl.uniform1i(U.u_raySteps, params.raySteps);
  gl.uniform1i(U.u_projection, params.projection);
  gl.uniform1i(U.u_palette, params.palette);
  gl.uniform1f(U.u_fold, params.fold);
  gl.uniform1f(U.u_strain, params.strain);
  gl.uniform1f(U.u_density, params.density);
  gl.uniform1f(U.u_exposure, params.exposure);
  gl.uniform1f(U.u_videoMix, params.videoMix);
  gl.uniform1f(U.u_videoReady, videoMux.ready ? 1 : 0);

  gl.drawArrays(gl.TRIANGLES, 0, 3);

  state.fpsFrames++;
  if (now - state.lastFpsAt > 500) {
    state.fps = Math.round((state.fpsFrames * 1000) / (now - state.lastFpsAt));
    state.fpsFrames = 0;
    state.lastFpsAt = now;
    $('stats').textContent = [
      `fps: ${state.fps}`,
      `canvas: ${canvas.width}×${canvas.height}`,
      `dimensions: ${params.dimCount}/59`,
      `projection: ${['spherical','toroidal','lattice','lagrangian','flowmux'][params.projection]}`,
      `video: ${videoMux.label}`,
      `gpu: ${gl.getParameter(gl.RENDERER)}`
    ].join('\n');
    drawDimGraph(params, t);
  }
  requestAnimationFrame(render);
}

setPreset('core59');
requestAnimationFrame(render);
