/* Binary — behaviours for the bn-* components. Vanilla, no dependencies. Exposes window.Binary. */
(function () {
  "use strict";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function once(el, key) {
    if (el.dataset["bn" + key]) return false;
    el.dataset["bn" + key] = "1";
    return true;
  }

  /* ---- Colour helpers: read tokens from CSS so themes stay the source of truth ---- */
  function parseColor(str) {
    str = (str || "").trim();
    var m;
    if ((m = /^#([0-9a-f]{3,8})$/i.exec(str))) {
      var h = m[1];
      if (h.length <= 4) h = h.split("").map(function (c) { return c + c; }).join("");
      return [parseInt(h.slice(0, 2), 16) / 255, parseInt(h.slice(2, 4), 16) / 255, parseInt(h.slice(4, 6), 16) / 255];
    }
    if ((m = /rgba?\(([^)]+)\)/i.exec(str))) {
      var p = m[1].split(/[\s,\/]+/).filter(Boolean).map(parseFloat);
      return [p[0] / 255, p[1] / 255, p[2] / 255];
    }
    return [0, 0, 0];
  }
  function token(el, name) { return parseColor(getComputedStyle(el).getPropertyValue("--" + name)); }

  /* ---- Spotlight: pointer-driven light + optional tilt (class bn-spot, bn-tilt) ---- */
  function spotlight(el) {
    if (!once(el, "Spot")) return;
    var tilt = el.classList.contains("bn-tilt") && !reduce;
    el.addEventListener("pointermove", function (e) {
      if (e.pointerType === "touch") return;
      var r = el.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
      el.style.setProperty("--my", (y * 100).toFixed(1) + "%");
      el.style.setProperty("--lit", "1");
      if (tilt) {
        el.style.setProperty("--rx", ((0.5 - y) * 4).toFixed(2) + "deg");
        el.style.setProperty("--ry", ((x - 0.5) * 4).toFixed(2) + "deg");
      }
    });
    el.addEventListener("pointerleave", function () {
      el.style.setProperty("--lit", "0");
      el.style.setProperty("--rx", "0deg");
      el.style.setProperty("--ry", "0deg");
    });
  }

  /* ---- Bit toggle: role=switch, flips aria-checked, emits bn-change ---- */
  function toggle(el) {
    if (!once(el, "Toggle")) return;
    el.addEventListener("click", function () {
      if (el.disabled) return;
      var on = el.getAttribute("aria-checked") !== "true";
      el.setAttribute("aria-checked", String(on));
      el.dispatchEvent(new CustomEvent("bn-change", { bubbles: true, detail: { value: on ? 1 : 0 } }));
    });
  }

  /* ---- Shader field: 1-bit ordered-dither grid that wakes up around the pointer ---- */
  var VS = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
  var FS = [
    "precision mediump float;",
    "uniform vec2 uRes;uniform vec2 uMouse;uniform float uTime;uniform float uLit;uniform float uCell;uniform float uRadius;",
    "uniform vec3 uBg;uniform vec3 uInk;uniform vec3 uSig;",
    "float b2(vec2 a){a=floor(a);return fract(a.x/2.+a.y*a.y*.75);}",
    "float b4(vec2 a){return b2(.5*a)*.25+b2(a);}",
    "float b8(vec2 a){return b4(.5*a)*.25+b2(a);}",
    "void main(){",
    "  vec2 cell=floor(gl_FragCoord.xy/uCell);",
    "  vec2 c=(cell+.5)*uCell;",
    "  vec2 f=fract(gl_FragCoord.xy/uCell)-.5;",
    "  float d=distance(c,uMouse);",
    "  float near=smoothstep(uRadius,0.,d)*uLit;",
    "  float drift=.10+.08*sin(uTime*.6+cell.x*.21+cell.y*.13)+.06*sin(uTime*.37-cell.y*.17);",
    "  float field=clamp(drift+near,0.,1.);",
    "  float bit=step(b8(cell),field);",
    "  float sq=step(max(abs(f.x),abs(f.y)),.28);",
    "  vec3 on=mix(uInk,uSig,smoothstep(.45,.85,near));",
    "  float a=bit*sq*mix(.22,1.,near);",
    "  float ghost=(1.-bit)*step(max(abs(f.x),abs(f.y)),.08)*.18;",
    "  gl_FragColor=vec4(mix(mix(uBg,uInk,ghost),on,a),1.);",
    "}"
  ].join("\n");

  function shaderField(canvas, opts) {
    if (!once(canvas, "Shader")) return null;
    opts = opts || {};
    var host = canvas.parentElement || canvas;
    var cell = opts.cell || parseFloat(canvas.dataset.cell) || 12;
    var radius = opts.radius || parseFloat(canvas.dataset.radius) || 180;
    var gl = canvas.getContext("webgl", { antialias: false, premultipliedAlpha: false });
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var mouse = [-9999, -9999], lit = 0, target = 0, raf = 0, t0 = performance.now(), colors;

    function readColors() { colors = { bg: token(host, "surface"), ink: token(host, "ink"), sig: token(host, "signal-solid") }; }
    readColors();
    new MutationObserver(function () { readColors(); kick(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    function size() {
      var r = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.round(r.width * dpr));
      canvas.height = Math.max(1, Math.round(r.height * dpr));
      kick();
    }

    if (!gl) { // Fallback: static dot grid in 2D
      var ctx = canvas.getContext("2d");
      var draw2d = function () {
        var w = canvas.width, h = canvas.height, s = cell * dpr, c = colors;
        ctx.fillStyle = "rgb(" + c.bg.map(function (v) { return v * 255; }) + ")"; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "rgba(" + c.ink.map(function (v) { return v * 255; }) + ",0.18)";
        for (var y = s / 2; y < h; y += s) for (var x = s / 2; x < w; x += s) ctx.fillRect(x - 1, y - 1, 2, 2);
      };
      var kick = function () { draw2d(); };
      new ResizeObserver(size).observe(canvas); size();
      return { destroy: function () {} };
    }

    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
    var prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog); gl.useProgram(prog);
    var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ["uRes", "uMouse", "uTime", "uLit", "uCell", "uRadius", "uBg", "uInk", "uSig"].forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });

    function frame(now) {
      raf = 0;
      lit += (target - lit) * 0.12;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(U.uRes, canvas.width, canvas.height);
      gl.uniform2f(U.uMouse, mouse[0], mouse[1]);
      gl.uniform1f(U.uTime, reduce ? 0 : (now - t0) / 1000);
      gl.uniform1f(U.uLit, lit);
      gl.uniform1f(U.uCell, cell * dpr);
      gl.uniform1f(U.uRadius, radius * dpr);
      gl.uniform3fv(U.uBg, colors.bg); gl.uniform3fv(U.uInk, colors.ink); gl.uniform3fv(U.uSig, colors.sig);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!reduce || Math.abs(target - lit) > 0.01) kick();
    }
    function kick() { if (!raf && visible) raf = requestAnimationFrame(frame); }

    var visible = true;
    if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; kick(); }).observe(canvas);

    host.addEventListener("pointermove", function (e) {
      var r = canvas.getBoundingClientRect();
      mouse = [(e.clientX - r.left) * dpr, (r.bottom - e.clientY) * dpr];
      target = 1; kick();
    });
    host.addEventListener("pointerleave", function () { target = 0; kick(); });
    new ResizeObserver(size).observe(canvas); size();
    return { destroy: function () { cancelAnimationFrame(raf); } };
  }

  function init(root) {
    root = root || document;
    root.querySelectorAll(".bn-spot").forEach(spotlight);
    root.querySelectorAll(".bn-toggle").forEach(toggle);
    root.querySelectorAll("canvas[data-bn-shader]").forEach(function (c) { shaderField(c); });
  }

  window.Binary = { init: init, spotlight: spotlight, toggle: toggle, shaderField: shaderField };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { init(); });
  else init();
})();
