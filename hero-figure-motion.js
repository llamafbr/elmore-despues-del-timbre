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

  function create(scene, image) {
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
      if (!gl) return null;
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
            }
          }
        },
        dispose
      };
    } catch (_) {
      dispose();
      fail();
      return null;
    }
  }

  window.DDTHeroFigure = Object.freeze({ create });
})();
