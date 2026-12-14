/* Continuous, local texture animation for the approved landing artwork.
   No extracted character, sprite strips, image rewrite, or independent RAF. */
(() => {
  'use strict';

  const VERTEX = `
    attribute vec2 a_position;
    varying vec2 v_screen;
    void main() {
      v_screen = vec2((a_position.x + 1.0) * 0.5, (1.0 - a_position.y) * 0.5);
      gl_Position = vec4(a_position, 0.0, 1.0);
    }
  `;

  const FRAGMENT = `
    precision highp float;
    varying vec2 v_screen;
    uniform sampler2D u_art;
    uniform vec2 u_size;
    uniform vec2 u_offset;
    uniform float u_scale;
    uniform float u_time;

    float ellipse(vec2 p, vec2 center, vec2 radius) {
      return 1.0 - smoothstep(0.82, 1.17, length((p - center) / radius));
    }

    vec2 motion(vec2 p) {
      if (p.x <= 1035.0 || p.x >= 1375.0 || p.y <= 55.0 || p.y >= 730.0) return vec2(0.0);
      float head = ellipse(p, vec2(1216.0, 262.0), vec2(165.0, 171.0));
      float body = ellipse(p, vec2(1224.0, 520.0), vec2(132.0, 202.0));
      float boundary = smoothstep(1035.0, 1070.0, p.x)
        * (1.0 - smoothstep(1345.0, 1375.0, p.x));
      float feet = 1.0 - smoothstep(612.0, 730.0, p.y);
      float silhouette = (1.0 - (1.0 - head) * (1.0 - body)) * boundary * feet;
      float upper = clamp((730.0 - p.y) / 440.0, 0.0, 1.0);
      float breath = sin(u_time * 1.38);
      float sway = sin(u_time * 0.87);
      float tilt = sin(u_time * 0.56) * 0.017;
      vec2 neck = p - vec2(1220.0, 395.0);
      vec2 drift = vec2(4.6 * sway * upper, -2.6 * breath * upper);
      vec2 expansion = vec2((p.x - 1224.0) * 0.016 * breath, -1.0 * breath) * body;
      vec2 turn = vec2(-neck.y, neck.x) * tilt * head;
      vec2 result = (drift + expansion + turn) * silhouette;
      // Bound the combined motion and retain a smooth, joined surface.
      result *= min(1.0, 10.0 / max(0.001, length(result)));
      return result;
    }

    void main() {
      vec2 world = (v_screen * u_size - u_offset) / u_scale;
      // Two inverse iterations avoid visible stretching when the head tilts.
      vec2 source = world - motion(world);
      source = world - motion(source);
      vec2 uv = source / vec2(1671.0, 941.0);
      if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
        gl_FragColor = vec4(0.00784, 0.01569, 0.01569, 1.0);
      } else {
        gl_FragColor = texture2D(u_art, uv);
      }
    }
  `;

  function createWebGL(scene, image) {
    const canvas = scene.querySelector('.hero-figure-motion');
    if (!canvas || !image || !image.naturalWidth) return null;
    const hero = scene.closest('#inicio');
    let gl = null;
    let program = null;
    let texture = null;
    let buffer = null;
    let vertex = null;
    let fragment = null;
    let lost = false;
    let disposed = false;
    let layout = null;
    let firstDraw = true;

    function hide() {
      if (hero) hero.dataset.figureReady = 'false';
    }

    function fail(event) {
      lost = Boolean(event && event.type === 'webglcontextlost');
      hide();
      if (hero) hero.dataset.figureState = 'static';
      dispose();
    }

    function compile(type, source) {
      const shader = gl.createShader(type);
      if (!shader) throw new Error('Shader unavailable');
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        throw new Error('Hero shader unavailable');
      }
      return shader;
    }

    function dispose() {
      if (disposed) return;
      disposed = true;
      hide();
      canvas.removeEventListener('webglcontextlost', fail);
      if (!gl || lost) return;
      if (buffer) gl.deleteBuffer(buffer);
      if (texture) gl.deleteTexture(texture);
      if (program) gl.deleteProgram(program);
      if (vertex) gl.deleteShader(vertex);
      if (fragment) gl.deleteShader(fragment);
    }

    try {
      gl = canvas.getContext('webgl', {
        alpha: false, antialias: false, depth: false, stencil: false,
        premultipliedAlpha: false, preserveDrawingBuffer: true,
        powerPreference: 'low-power'
      });
      if (!gl) {
        if (hero) hero.dataset.figureFallbackReason = 'webgl-unavailable';
        return null;
      }
      vertex = compile(gl.VERTEX_SHADER, VERTEX);
      fragment = compile(gl.FRAGMENT_SHADER, FRAGMENT);
      program = gl.createProgram();
      if (!program) throw new Error('Hero program unavailable');
      gl.attachShader(program, vertex);
      gl.attachShader(program, fragment);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('Hero program unavailable');
      gl.useProgram(program);
      buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
      const position = gl.getAttribLocation(program, 'a_position');
      gl.enableVertexAttribArray(position);
      gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
      texture = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      gl.uniform1i(gl.getUniformLocation(program, 'u_art'), 0);
      const size = gl.getUniformLocation(program, 'u_size');
      const offset = gl.getUniformLocation(program, 'u_offset');
      const scale = gl.getUniformLocation(program, 'u_scale');
      const time = gl.getUniformLocation(program, 'u_time');
      canvas.addEventListener('webglcontextlost', fail);

      return {
        resize(next) {
          if (lost || disposed) return;
          layout = next;
          if (!next.width || !next.height) {
            canvas.width = canvas.height = 1;
            gl.viewport(0, 0, 1, 1);
            return;
          }
          // Share the atmosphere crop exactly; bound this second surface to 2MP.
          const ratio = Math.min(1.25, window.devicePixelRatio || 1,
            Math.sqrt(2000000 / Math.max(1, next.width * next.height)));
          canvas.width = Math.max(1, Math.floor(next.width * ratio));
          canvas.height = Math.max(1, Math.floor(next.height * ratio));
          gl.viewport(0, 0, canvas.width, canvas.height);
          gl.uniform2f(size, next.width, next.height);
          gl.uniform2f(offset, next.x, next.y);
          gl.uniform1f(scale, next.scale);
        },
        render(seconds) {
          if (lost || disposed || !layout || !layout.width || !layout.height) return;
          gl.uniform1f(time, seconds);
          gl.drawArrays(gl.TRIANGLES, 0, 6);
          if (firstDraw) {
            firstDraw = false;
            if (gl.getError() !== gl.NO_ERROR) { fail(); return; }
            if (hero) {
              hero.dataset.figureReady = 'true';
              hero.dataset.figureState = 'rendered';
              hero.dataset.figureMode = 'webgl';
            }
          }
        },
        healthy: () => !lost && !disposed,
        dispose
      };
    } catch (error) {
      if (hero) hero.dataset.figureFallbackReason = error.message || 'webgl-error';
      dispose();
      fail();
      return null;
    }
  }

  // The same joined deformation has a native Canvas path for browsers that
  // cannot create or compile a WebGL context. It shares the main scene clock.
  function createCanvas(scene, image) {
    const canvas = scene.querySelector('.hero-figure-fallback');
    const hero = scene.closest('#inicio');
    if (!canvas || !image) return null;
    let paint;
    try { paint = canvas.getContext('2d', { alpha: true }); } catch (_) { return null; }
    if (!paint) return null;
    let layout = null;
    let lastDraw = null;
    let disposed = false;
    const box = { x: 1020, y: 55, width: 370, height: 690 };
    const xs = [1020, 1035, 1070, 1110, 1150, 1190, 1230, 1270, 1310, 1345, 1375, 1390];
    const ys = [55, 80, 110, 145, 180, 215, 250, 285, 320, 355, 390, 425, 460, 495, 530, 565, 600, 630, 660, 690, 710, 730, 745];
    const smooth = (a, b, x) => {
      const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
      return t * t * (3 - 2 * t);
    };
    const ellipse = (x, y, cx, cy, rx, ry) => 1 - smooth(0.82, 1.17, Math.hypot((x - cx) / rx, (y - cy) / ry));
    const points = ys.flatMap(y => xs.map(x => {
      const head = ellipse(x, y, 1216, 262, 165, 171);
      const body = ellipse(x, y, 1224, 520, 132, 202);
      const edge = smooth(1035, 1070, x) * (1 - smooth(1345, 1375, x));
      const feet = 1 - smooth(612, 730, y);
      return {
        sx: x, sy: y, x, y, head, body,
        weight: (1 - (1 - head) * (1 - body)) * edge * feet,
        upper: Math.max(0, Math.min(1, (730 - y) / 440))
      };
    }));
    const triangles = [];
    for (let row = 0; row < ys.length - 1; row++) {
      for (let col = 0; col < xs.length - 1; col++) {
        const a = row * xs.length + col, b = a + 1, c = a + xs.length, d = c + 1;
        triangles.push([points[a], points[b], points[c]], [points[b], points[d], points[c]]);
      }
    }
    for (const triangle of triangles) {
      const left = Math.min(...triangle.map(p => p.sx)) - 2;
      const top = Math.min(...triangle.map(p => p.sy)) - 2;
      triangle.crop = {
        x: left, y: top,
        width: Math.max(...triangle.map(p => p.sx)) - left + 2,
        height: Math.max(...triangle.map(p => p.sy)) - top + 2
      };
    }

    function drawTriangle(triangle, overlap) {
      const [a, b, c] = triangle;
      const ux = b.sx - a.sx, uy = b.sy - a.sy;
      const vx = c.sx - a.sx, vy = c.sy - a.sy;
      const inv = 1 / (ux * vy - vx * uy);
      const ma = ((b.x - a.x) * vy - (c.x - a.x) * uy) * inv;
      const mb = ((b.y - a.y) * vy - (c.y - a.y) * uy) * inv;
      const mc = ((c.x - a.x) * ux - (b.x - a.x) * vx) * inv;
      const md = ((c.y - a.y) * ux - (b.y - a.y) * vx) * inv;
      const me = a.x - ma * a.sx - mc * a.sy;
      const mf = a.y - mb * a.sx - md * a.sy;
      const centerX = (a.x + b.x + c.x) / 3;
      const centerY = (a.y + b.y + c.y) / 3;
      paint.save();
      paint.beginPath();
      for (let i = 0; i < 3; i++) {
        const p = triangle[i];
        const dx = p.x - centerX, dy = p.y - centerY;
        const factor = 1 + overlap / Math.max(1, Math.hypot(dx, dy));
        const x = centerX + dx * factor, y = centerY + dy * factor;
        if (i === 0) paint.moveTo(x, y); else paint.lineTo(x, y);
      }
      paint.closePath();
      paint.clip();
      paint.transform(ma, mb, mc, md, me, mf);
      const crop = triangle.crop;
      paint.drawImage(image, crop.x, crop.y, crop.width, crop.height,
        crop.x, crop.y, crop.width, crop.height);
      paint.restore();
    }

    return {
      resize(next) {
        if (disposed) return;
        layout = next;
        lastDraw = null;
        if (!next.width || !next.height) { canvas.width = canvas.height = 1; return; }
        const ratio = Math.min(1.25, window.devicePixelRatio || 1,
          Math.sqrt(2000000 / Math.max(1, next.width * next.height)));
        canvas.width = Math.max(1, Math.floor(next.width * ratio));
        canvas.height = Math.max(1, Math.floor(next.height * ratio));
        paint.imageSmoothingEnabled = true;
        paint.imageSmoothingQuality = 'high';
      },
      render(t) {
        if (disposed || !layout || !layout.width || !layout.height) return;
        if (lastDraw !== null && t >= lastDraw && t - lastDraw < 1 / 30 - 0.002) return;
        lastDraw = t;
        const breath = Math.sin(t * 1.38), sway = Math.sin(t * 0.87), tilt = Math.sin(t * 0.56) * 0.017;
        for (const p of points) {
          let dx = (4.6 * sway * p.upper + (p.sx - 1224) * 0.016 * breath * p.body
            - (p.sy - 395) * tilt * p.head) * p.weight;
          let dy = (-2.6 * breath * p.upper - breath * p.body
            + (p.sx - 1220) * tilt * p.head) * p.weight;
          const cap = Math.min(1, 10 / Math.max(0.001, Math.hypot(dx, dy)));
          p.x = p.sx + dx * cap;
          p.y = p.sy + dy * cap;
        }
        const px = canvas.width / layout.width, py = canvas.height / layout.height;
        paint.setTransform(1, 0, 0, 1, 0, 0);
        paint.clearRect(0, 0, canvas.width, canvas.height);
        paint.setTransform(px * layout.scale, 0, 0, py * layout.scale, px * layout.x, py * layout.y);
        // A matched base prevents hairline gaps; expanded shared edges cover it.
        paint.drawImage(image, box.x, box.y, box.width, box.height,
          box.x, box.y, box.width, box.height);
        const overlap = Math.min(1.2, 0.6 / layout.scale);
        for (const triangle of triangles) drawTriangle(triangle, overlap);
        if (hero) {
          hero.dataset.figureReady = 'true';
          hero.dataset.figureState = 'rendered';
          hero.dataset.figureMode = 'canvas';
        }
      },
      healthy: () => !disposed,
      dispose() {
        disposed = true;
        if (hero) hero.dataset.figureReady = 'false';
      }
    };
  }

  function create(scene, image) {
    let renderer = createWebGL(scene, image);
    let software = false;
    let layout = null;
    let disposed = false;
    if (!renderer) { renderer = createCanvas(scene, image); software = true; }
    if (!renderer) return null;
    return {
      resize(next) { if (disposed) return; layout = next; renderer.resize(next); },
      render(t) {
        if (disposed) return;
        renderer.render(t);
        if (!software && !renderer.healthy()) {
          renderer.dispose();
          renderer = createCanvas(scene, image);
          software = true;
          if (!renderer) throw new Error('Hero renderer unavailable');
          if (layout) renderer.resize(layout);
          renderer.render(t);
        }
      },
      dispose() { if (disposed) return; disposed = true; if (renderer) renderer.dispose(); }
    };
  }

  window.DDTHeroFigure = Object.freeze({ create });
})();
