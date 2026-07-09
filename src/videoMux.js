export class VideoMux {
  constructor(gl) {
    this.gl = gl;
    this.video = document.createElement('video');
    this.video.muted = true;
    this.video.loop = true;
    this.video.playsInline = true;
    this.video.crossOrigin = 'anonymous';
    this.ready = false;
    this.label = 'procedural only';
    this.texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([8, 8, 16, 255]));
  }

  bindToUI({ fileInput, loadManifestBtn, manifestSelect, status }) {
    fileInput.addEventListener('change', () => {
      const f = fileInput.files?.[0];
      if (!f) return;
      const url = URL.createObjectURL(f);
      this.loadUrl(url, f.name);
    });

    loadManifestBtn.addEventListener('click', async () => {
      try {
        const res = await fetch('./media/flowmux/index.json', { cache: 'no-store' });
        if (!res.ok) throw new Error('No media/flowmux/index.json found. Run tools/import_flowmux.py first.');
        const data = await res.json();
        manifestSelect.innerHTML = '';
        for (const item of data.entries || []) {
          const opt = document.createElement('option');
          opt.value = item.url;
          opt.textContent = item.filename;
          manifestSelect.appendChild(opt);
        }
        if (manifestSelect.options.length) {
          this.loadUrl(manifestSelect.value, manifestSelect.options[manifestSelect.selectedIndex].textContent);
        }
      } catch (err) {
        status.textContent = String(err.message || err);
      }
    });

    manifestSelect.addEventListener('change', () => {
      if (!manifestSelect.value) return;
      this.loadUrl(manifestSelect.value, manifestSelect.options[manifestSelect.selectedIndex].textContent);
    });
  }

  async loadUrl(url, label) {
    this.ready = false;
    this.label = `loading ${label}`;
    this.video.src = url;
    this.video.load();
    try {
      await this.video.play();
      this.label = label;
      this.ready = true;
    } catch (err) {
      this.label = `${label} (click page to start)`;
      const resume = async () => {
        try { await this.video.play(); this.ready = true; this.label = label; }
        finally { window.removeEventListener('pointerdown', resume); }
      };
      window.addEventListener('pointerdown', resume);
    }
  }

  update() {
    const gl = this.gl;
    if (!this.ready || this.video.readyState < 2) return;
    gl.bindTexture(gl.TEXTURE_2D, this.texture);
    try {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.video);
    } catch (_) {
      this.ready = false;
      this.label = 'video upload blocked';
    }
  }
}
