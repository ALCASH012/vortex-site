(() => {
  'use strict';

  if (!window.matchMedia) return;

  const mobile = window.matchMedia('(max-width: 899px)');

  const LIST_SELECTORS = [
    '.vx-chat-head',
    '.vx-chat-list-head',
    '.vx-chat-header-tools button',
    '.vx-chat-list-head button',
    '.vx-chat-inbox-row',
    '.vx-chat-inbox-row .vx-chat-hide-conversation'
  ];

  const THREAD_SELECTORS = [
    '.vx-chat-thread-head',
    '.vx-chat-back-icon',
    '.vx-chat-thread-close',
    '.vx-chat-listing-card',
    '.vx-call-bar',
    '.vx-call-bar button',
    '.vx-chat-date-separator',
    '.vx-chat-message:not(.vx-chat-media-only)',
    '.vx-chat-message-attachment-link',
    '.vx-chat-attachment-preview:not([hidden])',
    '.vx-chat-compose',
    '.vx-chat-compose-field',
    '.vx-chat-attach',
    '.vx-chat-emoji',
    '.vx-chat-send',
    '.vx-chat-emoji-picker:not([hidden])'
  ];

  const HOST_CLASS = 'vx-glass-refraction-host';
  const SURFACE_CLASS = 'vx-glass-refraction-surface';
  const CANVAS_CLASS = 'vx-glass-refraction-canvas';

  let dialog = null;
  let host = null;
  let active = false;
  let renderer = null;
  let markedSurfaces = new Set();
  let dialogObserver = null;
  let resizeObserver = null;
  let bootObserver = null;
  let rafId = 0;

  let imageUrl = '';
  let backgroundImage = null;
  let imageRequest = 0;
  let uploadedImageUrl = '';

  function shader(gl, type, source) {
    const result = gl.createShader(type);
    gl.shaderSource(result, source);
    gl.compileShader(result);

    if (!gl.getShaderParameter(result, gl.COMPILE_STATUS)) {
      const message = gl.getShaderInfoLog(result) || 'Shader compile failed';
      gl.deleteShader(result);
      throw new Error(message);
    }

    return result;
  }

  function makeTexture(gl) {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return texture;
  }

  function createRenderer() {
    const canvas = document.createElement('canvas');
    canvas.className = CANVAS_CLASS;
    canvas.setAttribute('aria-hidden', 'true');
    canvas.tabIndex = -1;

    const options = {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: false,
      powerPreference: 'high-performance'
    };

    const gl =
      canvas.getContext('webgl', options) ||
      canvas.getContext('experimental-webgl', options);

    if (!gl) return null;

    const vertexSource = `
      attribute vec2 aPosition;
      varying vec2 vUv;

      void main() {
        gl_Position = vec4(aPosition, 0.0, 1.0);
        vUv = aPosition * 0.5 + 0.5;
      }
    `;

    const fragmentSource = `
      precision mediump float;

      uniform sampler2D uBackground;
      uniform sampler2D uMask;
      uniform vec2 uResolution;
      uniform vec2 uViewSize;
      uniform vec2 uImageSize;
      uniform float uDensity;
      uniform float uStrength;

      varying vec2 vUv;

      void main() {
        vec2 texel = vec2(1.0) / uResolution;
        vec2 reach = vec2(7.0 * uDensity) / uResolution;

        float inside = texture2D(uMask, vUv).a;
        if (inside < 0.01) {
          gl_FragColor = vec4(0.0);
          return;
        }

        float left  = texture2D(uMask, vUv - vec2(reach.x, 0.0)).a;
        float right = texture2D(uMask, vUv + vec2(reach.x, 0.0)).a;
        float down  = texture2D(uMask, vUv - vec2(0.0, reach.y)).a;
        float up    = texture2D(uMask, vUv + vec2(0.0, reach.y)).a;

        vec2 gradient = vec2(right - left, up - down);
        float gradientLength = length(gradient);
        float edge = clamp(gradientLength, 0.0, 1.0);

        if (edge < 0.01) {
          gl_FragColor = vec4(0.0);
          return;
        }

        vec2 normal = gradient / (gradientLength + 0.0001);

        float coverScale = max(
          uViewSize.x / uImageSize.x,
          uViewSize.y / uImageSize.y
        );
        vec2 coverSize = uImageSize * coverScale;
        vec2 screenTop = vec2(vUv.x, 1.0 - vUv.y) * uViewSize;
        vec2 imageTop =
          (screenTop - 0.5 * (uViewSize - coverSize)) / coverSize;
        vec2 backgroundUv = vec2(imageTop.x, 1.0 - imageTop.y);

        backgroundUv +=
          vec2(normal.x, normal.y) *
          (uStrength * edge) /
          coverSize;

        backgroundUv = clamp(
          backgroundUv,
          vec2(0.001),
          vec2(0.999)
        );

        vec3 color = texture2D(uBackground, backgroundUv).rgb;
        color += vec3(0.025, 0.075, 0.14) * edge;

        gl_FragColor = vec4(color, inside * edge * 0.72);
      }
    `;

    try {
      const vertexShader = shader(gl, gl.VERTEX_SHADER, vertexSource);
      const fragmentShader = shader(gl, gl.FRAGMENT_SHADER, fragmentSource);
      const program = gl.createProgram();

      gl.attachShader(program, vertexShader);
      gl.attachShader(program, fragmentShader);
      gl.linkProgram(program);
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);

      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        throw new Error(gl.getProgramInfoLog(program) || 'Program link failed');
      }

      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
        gl.STATIC_DRAW
      );

      gl.useProgram(program);
      const position = gl.getAttribLocation(program, 'aPosition');
      gl.enableVertexAttribArray(position);
      gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

      const uniforms = {
        background: gl.getUniformLocation(program, 'uBackground'),
        mask: gl.getUniformLocation(program, 'uMask'),
        resolution: gl.getUniformLocation(program, 'uResolution'),
        viewSize: gl.getUniformLocation(program, 'uViewSize'),
        imageSize: gl.getUniformLocation(program, 'uImageSize'),
        density: gl.getUniformLocation(program, 'uDensity'),
        strength: gl.getUniformLocation(program, 'uStrength')
      };

      const backgroundTexture = makeTexture(gl);
      const maskTexture = makeTexture(gl);
      const maskCanvas = document.createElement('canvas');
      const maskContext = maskCanvas.getContext('2d');

      if (!maskContext) return null;

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.clearColor(0, 0, 0, 0);

      return {
        canvas,
        gl,
        program,
        uniforms,
        backgroundTexture,
        maskTexture,
        maskCanvas,
        maskContext,
        width: 0,
        height: 0
      };
    } catch (error) {
      console.warn('Mobile glass WebGL setup failed:', error);
      return null;
    }
  }

  function clearFrame() {
    if (!renderer) return;
    const gl = renderer.gl;
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
  }

  function resizeRenderer(rect, density) {
    const width = Math.max(1, Math.round(rect.width * density));
    const height = Math.max(1, Math.round(rect.height * density));

    if (renderer.width === width && renderer.height === height) {
      return { width, height };
    }

    renderer.width = width;
    renderer.height = height;
    renderer.canvas.width = width;
    renderer.canvas.height = height;
    renderer.maskCanvas.width = width;
    renderer.maskCanvas.height = height;

    const gl = renderer.gl;
    gl.viewport(0, 0, width, height);
    gl.bindTexture(gl.TEXTURE_2D, renderer.maskTexture);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      width,
      height,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      null
    );

    return { width, height };
  }

  function findBackgroundUrl(element) {
    const value = getComputedStyle(element).backgroundImage || 'none';
    const pattern = /url\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*))\s*\)/g;
    let match;

    while ((match = pattern.exec(value)) !== null) {
      const raw = (match[1] || match[2] || match[3] || '')
        .trim()
        .replace(/^['"]|['"]$/g, '');

      if (!raw) continue;

      try {
        return new URL(raw, document.baseURI).href;
      } catch (_) {
        return null;
      }
    }

    return null;
  }

  function requestBackground(url) {
    if (url === imageUrl) return backgroundImage;

    imageUrl = url;
    backgroundImage = null;
    uploadedImageUrl = '';
    clearFrame();

    const request = ++imageRequest;
    const image = new Image();
    image.decoding = 'async';

    image.onload = () => {
      if (request !== imageRequest) return;
      backgroundImage = image;
      schedule();
    };

    image.onerror = () => {
      if (request !== imageRequest) return;
      backgroundImage = null;
      if (dialog) dialog.dataset.vxGlassRefraction = 'background-error';
    };

    image.src = url;

    if (image.complete && image.naturalWidth > 0) {
      backgroundImage = image;
    }

    return backgroundImage;
  }

  function uploadBackground(url, image) {
    if (uploadedImageUrl === url) return true;

    const gl = renderer.gl;

    try {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, renderer.backgroundTexture);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        image
      );
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      uploadedImageUrl = url;
      return true;
    } catch (error) {
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      console.warn('Mobile glass background upload failed:', error);
      return false;
    }
  }

  function setHost(nextHost) {
    if (host === nextHost && renderer.canvas.parentNode === nextHost) return;

    if (host) {
      host.classList.remove(HOST_CLASS);
      if (resizeObserver) resizeObserver.unobserve(host);
    }

    host = nextHost;
    host.classList.add(HOST_CLASS);

    if (renderer.canvas.parentNode !== host) {
      host.insertBefore(renderer.canvas, host.firstChild);
    }

    if (resizeObserver) resizeObserver.observe(host);
    clearFrame();
  }

  function collectTargets(threadOpen) {
    if (dialog.id === 'vx-vihor-dialog') {
      return Array.from(dialog.querySelectorAll(
        '.vx-vihor-content, .vx-vihor-question, .vx-vihor-support-card, ' +
        '.vx-vihor-greeting, .vx-vihor-answer, .vx-vihor-faq-controls'
      ));
    }

    const selectors = threadOpen ? THREAD_SELECTORS : LIST_SELECTORS;
    const result = [];
    const seen = new Set();

    for (const selector of selectors) {
      for (const element of dialog.querySelectorAll(selector)) {
        if (!seen.has(element)) {
          seen.add(element);
          result.push(element);
        }
      }
    }

    return result;
  }

  function updateSurfaceClasses(targets) {
    const next = new Set(targets);

    for (const element of markedSurfaces) {
      if (!next.has(element)) element.classList.remove(SURFACE_CLASS);
    }

    for (const element of next) {
      if (!markedSurfaces.has(element)) {
        element.classList.add(SURFACE_CLASS);
      }
    }

    markedSurfaces = next;
  }

  function radiusFor(style, width, height) {
    const value =
      style.borderTopLeftRadius ||
      style.borderRadius ||
      '0';

    const token = value.trim().split('/')[0].trim().split(/\s+/)[0] || '0';

    if (token.endsWith('%')) {
      return Math.min(width, height) * (parseFloat(token) / 100);
    }

    return parseFloat(token) || 0;
  }

  function roundedPath(context, x, y, width, height, radius) {
    const r = Math.max(0, Math.min(radius, width / 2, height / 2));

    context.beginPath();

    if (r < 1) {
      context.rect(x, y, width, height);
      return;
    }

    context.moveTo(x + r, y);
    context.lineTo(x + width - r, y);
    context.quadraticCurveTo(x + width, y, x + width, y + r);
    context.lineTo(x + width, y + height - r);
    context.quadraticCurveTo(
      x + width,
      y + height,
      x + width - r,
      y + height
    );
    context.lineTo(x + r, y + height);
    context.quadraticCurveTo(x, y + height, x, y + height - r);
    context.lineTo(x, y + r);
    context.quadraticCurveTo(x, y, x + r, y);
    context.closePath();
  }

  function paintMask(hostRect, density, threadOpen) {
    const context = renderer.maskContext;
    const canvas = renderer.maskCanvas;
    const targets = collectTargets(threadOpen);
    updateSurfaceClasses(targets);

    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.setTransform(density, 0, 0, density, 0, 0);
    context.fillStyle = '#fff';

    const messageViewport = threadOpen
      ? dialog.querySelector('.vx-chat-messages')
      : null;
    const clipRect = messageViewport
      ? messageViewport.getBoundingClientRect()
      : null;

    let count = 0;

    for (const element of targets) {
      if (count >= 48) break;

      const style = getComputedStyle(element);
      if (
        style.display === 'none' ||
        style.visibility === 'hidden' ||
        style.opacity === '0'
      ) {
        continue;
      }

      const rect = element.getBoundingClientRect();
      if (rect.width < 6 || rect.height < 6) continue;
      if (
        rect.bottom <= hostRect.top ||
        rect.top >= hostRect.bottom ||
        rect.right <= hostRect.left ||
        rect.left >= hostRect.right
      ) {
        continue;
      }

      const inMessages = !!element.closest('.vx-chat-messages');

      context.save();

      if (inMessages && clipRect) {
        context.beginPath();
        context.rect(
          clipRect.left - hostRect.left,
          clipRect.top - hostRect.top,
          clipRect.width,
          clipRect.height
        );
        context.clip();
      }

      const x = rect.left - hostRect.left;
      const y = rect.top - hostRect.top;
      roundedPath(
        context,
        x,
        y,
        rect.width,
        rect.height,
        radiusFor(style, rect.width, rect.height)
      );
      context.fill();
      context.restore();
      count++;
    }

    return count;
  }

  function drawFrame(hostRect, density, image) {
    const gl = renderer.gl;
    const { width, height } = renderer;
    const uniforms = renderer.uniforms;

    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.useProgram(renderer.program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, renderer.backgroundTexture);
    gl.uniform1i(uniforms.background, 0);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, renderer.maskTexture);
    gl.uniform1i(uniforms.mask, 1);

    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texSubImage2D(
      gl.TEXTURE_2D,
      0,
      0,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      renderer.maskCanvas
    );
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);

    gl.uniform2f(uniforms.resolution, width, height);
    gl.uniform2f(uniforms.viewSize, hostRect.width, hostRect.height);
    gl.uniform2f(
      uniforms.imageSize,
      image.naturalWidth,
      image.naturalHeight
    );
    gl.uniform1f(uniforms.density, density);
    gl.uniform1f(uniforms.strength, 13.0);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  function render() {
    if (!active || !dialog || !renderer || !mobile.matches) return;

    const isVihor = dialog.id === 'vx-vihor-dialog';
    const threadOpen = !isVihor && dialog.classList.contains('vx-chat-thread-open');
    const nextHost = isVihor
      ? dialog
      : threadOpen
        ? dialog.querySelector('.vx-chat-thread:not([hidden])')
        : dialog.querySelector('.vx-chat-shell');

    if (!nextHost) {
      clearFrame();
      return;
    }

    setHost(nextHost);

    const hostRect = host.getBoundingClientRect();
    if (hostRect.width < 2 || hostRect.height < 2) return;

    const url = findBackgroundUrl(host);
    if (!url) {
      clearFrame();
      return;
    }

    const image = requestBackground(url);
    if (!image || !image.complete || !image.naturalWidth) {
      clearFrame();
      return;
    }

    if (!uploadBackground(url, image)) {
      clearFrame();
      return;
    }

    const density = Math.max(
      0.75,
      Math.min(window.devicePixelRatio || 1, 1)
    );

    resizeRenderer(hostRect, density);

    const targetCount = paintMask(hostRect, density, threadOpen);
    if (!targetCount) {
      clearFrame();
      return;
    }

    drawFrame(hostRect, density, image);

    dialog.dataset.vxGlassRefraction = 'webgl';
  }

  function schedule() {
    if (!active || rafId) return;

    rafId = window.requestAnimationFrame(() => {
      rafId = 0;
      render();
    });
  }

  function deactivate() {
    if (!active && !dialog) return;

    active = false;

    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }

    document.removeEventListener('scroll', schedule, true);
    window.removeEventListener('resize', schedule);

    if (window.visualViewport) {
      window.visualViewport.removeEventListener('resize', schedule);
      window.visualViewport.removeEventListener('scroll', schedule);
    }

    if (dialogObserver) {
      dialogObserver.disconnect();
      dialogObserver = null;
    }

    if (resizeObserver) {
      resizeObserver.disconnect();
      resizeObserver = null;
    }

    if (host) host.classList.remove(HOST_CLASS);
    host = null;

    for (const element of markedSurfaces) {
      element.classList.remove(SURFACE_CLASS);
    }
    markedSurfaces.clear();

    if (renderer && renderer.canvas.parentNode) {
      renderer.canvas.remove();
    }

    if (dialog) delete dialog.dataset.vxGlassRefraction;
    dialog = null;
  }

  function activate(element) {
    dialog = element;

    if (!renderer) renderer = createRenderer();

    if (!renderer) {
      dialog.dataset.vxGlassRefraction = 'webgl-unavailable';
      return;
    }

    active = true;

    dialogObserver = new MutationObserver(schedule);
    dialogObserver.observe(dialog, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['class', 'hidden']
    });

    resizeObserver = window.ResizeObserver
      ? new ResizeObserver(schedule)
      : null;

    if (resizeObserver) resizeObserver.observe(dialog);

    document.addEventListener('scroll', schedule, true);
    window.addEventListener('resize', schedule, { passive: true });

    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', schedule, {
        passive: true
      });
      window.visualViewport.addEventListener('scroll', schedule, {
        passive: true
      });
    }

    schedule();
  }

  function scan() {
    const chatDialog = document.getElementById('vx-chat-dialog');
    const vihorDialog = document.getElementById('vx-vihor-dialog');
    const found = vihorDialog && vihorDialog.open ? vihorDialog : chatDialog;

    if (active && (!mobile.matches || found !== dialog)) {
      deactivate();
    }

    if (mobile.matches && found && !active) {
      activate(found);
      if (bootObserver) {
        bootObserver.disconnect();
        bootObserver = null;
      }
    }
  }

  bootObserver = new MutationObserver(scan);
  bootObserver.observe(document.documentElement, {
    childList: true,
    subtree: true
  });

  // vx-vihor-webgl-open-state-v1
  const openDialogObserver = new MutationObserver(scan);
  openDialogObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['open'],
    subtree: true
  });

  if (mobile.addEventListener) {
    mobile.addEventListener('change', scan);
  } else if (mobile.addListener) {
    mobile.addListener(scan);
  }

  scan();
})();
