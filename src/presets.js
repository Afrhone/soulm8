export const PRESETS = {
  core59: {
    dimCount: 59, raySteps: 72, fold: 1.16, strain: 0.72, density: 0.82, exposure: 1.06,
    timeScale: 1.0, videoMix: 0.0, projection: 3, palette: 2
  },
  flowmux: {
    dimCount: 59, raySteps: 88, fold: 1.74, strain: 1.08, density: 1.05, exposure: 1.18,
    timeScale: 1.22, videoMix: 0.38, projection: 4, palette: 4
  },
  europa: {
    dimCount: 33, raySteps: 80, fold: 0.82, strain: 0.48, density: 0.76, exposure: 1.15,
    timeScale: 0.62, videoMix: 0.0, projection: 0, palette: 3
  },
  lowgpu: {
    dimCount: 18, raySteps: 38, fold: 0.75, strain: 0.55, density: 0.70, exposure: 1.0,
    timeScale: 0.85, videoMix: 0.0, projection: 0, palette: 0
  }
};

export function applyPresetToControls(preset, controls) {
  for (const [key, value] of Object.entries(preset)) {
    if (!controls[key]) continue;
    controls[key].value = String(value);
  }
}

export function readControls(controls) {
  return {
    dimCount: Number(controls.dimCount.value),
    raySteps: Number(controls.raySteps.value),
    fold: Number(controls.fold.value),
    strain: Number(controls.strain.value),
    density: Number(controls.density.value),
    exposure: Number(controls.exposure.value),
    timeScale: Number(controls.timeScale.value),
    videoMix: Number(controls.videoMix.value),
    projection: Number(controls.projection.value),
    palette: Number(controls.palette.value)
  };
}
