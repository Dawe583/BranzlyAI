/**
 * ═══════════════════════════════════════════════════════════════
 *  BRANZLY — WebGL Experience
 *  Three.js + Custom GLSL Shaders + Particles + Post-processing + GSAP
 *  + Full-page scroll snap with transitions
 * ═══════════════════════════════════════════════════════════════
 */

import * as THREE from 'three';
import { EffectComposer }  from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass }      from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass }      from 'three/addons/postprocessing/ShaderPass.js';
import gsap                from 'gsap';

/* ═══════════════════════════════════════════════════════════════
   CONFIG
   ═══════════════════════════════════════════════════════════════ */
const CONFIG = {
  colors: {
    bg:        0x050507,
    accent:    0x6c63ff,
    accent2:   0x00e5ff,
    light1:    0x8b6dff,
    light2:    0x00e5ff,
    light3:    0xff6b6b,
    particles: 0xffffff,
  },
  mesh: {
    type:           'icosahedron',
    radius:          1.4,
    detail:          80,
    noiseFrequency:  1.2,
    noiseAmplitude:  0.42,
    noiseSpeed:      0.38,
    mouseInfluence:  0.28,
  },
  particles: {
    count:        3500,
    spread:       4.5,
    size:         0.022,
    repelRadius:  1.2,
    repelStrength:0.6,
    returnSpeed:  0.04,
    waveSpeed:    0.5,
  },
  bloom: {
    enabled:   true,
    strength:  0.85,
    radius:    0.55,
    threshold: 0.22,
  },
  chromaticAberration: {
    enabled:  true,
    strength: 0.0018,
  },
  camera: {
    fov:      60,
    near:     0.1,
    far:      100,
    z:        4.2,
    lerpSpeed:0.04,
  },
};

/* ═══════════════════════════════════════════════════════════════
   VERTEX SHADER
   ═══════════════════════════════════════════════════════════════ */
const VERTEX_SHADER = /* glsl */`
  uniform float uTime;
  uniform float uNoiseFreq;
  uniform float uNoiseAmp;
  uniform vec2  uMouse;
  uniform float uMouseInfluence;

  varying vec3  vNormal;
  varying vec3  vWorldPos;
  varying float vNoise;
  varying vec2  vUv;

  vec3 mod289(vec3 x) { return x - floor(x * (1.0/289.0)) * 289.0; }
  vec4 mod289(vec4 x) { return x - floor(x * (1.0/289.0)) * 289.0; }
  vec4 permute(vec4 x) { return mod289(((x*34.0)+1.0)*x); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

  float snoise(vec3 v) {
    const vec2 C = vec2(1.0/6.0, 1.0/3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
    vec3 i  = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);
    vec3 g  = step(x0.yzx, x0.xyz);
    vec3 l  = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;
    i = mod289(i);
    vec4 p = permute(
      permute(permute(i.z + vec4(0.0, i1.z, i2.z, 1.0))
                    + i.y + vec4(0.0, i1.y, i2.y, 1.0))
                    + i.x + vec4(0.0, i1.x, i2.x, 1.0));
    float n_ = 0.142857142857;
    vec3  ns = n_ * D.wyz - D.xzx;
    vec4 j  = p - 49.0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);
    vec4 x  = x_ * ns.x + ns.yyyy;
    vec4 y  = y_ * ns.x + ns.yyyy;
    vec4 h  = 1.0 - abs(x) - abs(y);
    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);
    vec4 s0 = floor(b0)*2.0 + 1.0;
    vec4 s1 = floor(b1)*2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
    vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
    p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
    vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
  }

  void main() {
    vUv = uv;
    float t = uTime * uNoiseFreq;
    float n1 = snoise(normal * t + 0.0);
    float n2 = snoise(normal * t * 2.1 + 3.7) * 0.5;
    float n3 = snoise(normal * t * 4.3 + 7.1) * 0.25;
    float noise = (n1 + n2 + n3) / 1.75;
    vec3 mouseDir = vec3(uMouse, 0.0);
    float mouseDist = length(uMouse);
    float mouseEffect = smoothstep(1.5, 0.0, mouseDist) * uMouseInfluence;
    noise += dot(normal, mouseDir) * mouseEffect * 0.5;
    vec3 newPos = position + normal * noise * uNoiseAmp;
    vNoise    = noise;
    vNormal   = normalMatrix * normal;
    vWorldPos = (modelMatrix * vec4(newPos, 1.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(newPos, 1.0);
  }
`;

/* ═══════════════════════════════════════════════════════════════
   FRAGMENT SHADER
   ═══════════════════════════════════════════════════════════════ */
const FRAGMENT_SHADER = /* glsl */`
  uniform float uTime;
  uniform vec3  uColorA;
  uniform vec3  uColorB;
  uniform vec3  uColorC;
  uniform vec3  uLightPos;
  uniform float uRimPower;

  varying vec3  vNormal;
  varying vec3  vWorldPos;
  varying float vNoise;
  varying vec2  vUv;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 L = normalize(uLightPos - vWorldPos);
    vec3 V = normalize(cameraPosition - vWorldPos);
    float diff = max(dot(N, L), 0.0) * 0.7 + 0.3;
    float rim = pow(1.0 - max(dot(N, V), 0.0), uRimPower);
    float t = vNoise * 0.5 + 0.5;
    float pulse = sin(uTime * 0.8) * 0.5 + 0.5;
    vec3 col = mix(uColorA, uColorB, t);
    col      = mix(col, uColorC, rim * 0.6 + pulse * 0.15);
    vec3 H    = normalize(L + V);
    float spec = pow(max(dot(N, H), 0.0), 64.0) * 0.5;
    col += spec * uColorC;
    col = col * diff + rim * uColorC * 0.45;
    float vign = 1.0 - smoothstep(0.3, 1.2, length(vUv - 0.5) * 2.0);
    col *= 0.85 + 0.15 * vign;
    float alpha = smoothstep(-0.3, 0.5, t) * 0.9 + 0.1;
    gl_FragColor = vec4(col, alpha);
  }
`;

/* ═══════════════════════════════════════════════════════════════
   CHROMATIC ABERRATION
   ═══════════════════════════════════════════════════════════════ */
const ChromaticAberrationShader = {
  uniforms: {
    tDiffuse:  { value: null },
    uStrength: { value: CONFIG.chromaticAberration.strength },
    uTime:     { value: 0 },
  },
  vertexShader: /* glsl */`
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse;
    uniform float     uStrength;
    uniform float     uTime;
    varying vec2      vUv;
    void main() {
      vec2 center   = vUv - 0.5;
      float dist    = length(center);
      float strength = uStrength * (0.8 + 0.2 * sin(uTime * 0.5));
      vec2 offset = center * dist * strength;
      float r = texture2D(tDiffuse, vUv + offset * 1.0).r;
      float g = texture2D(tDiffuse, vUv).g;
      float b = texture2D(tDiffuse, vUv - offset * 1.0).b;
      gl_FragColor = vec4(r, g, b, 1.0);
    }
  `,
};

/* ═══════════════════════════════════════════════════════════════
   PARTICLE SHADERS
   ═══════════════════════════════════════════════════════════════ */
const PARTICLE_VERTEX = /* glsl */`
  attribute vec3  aOrigPos;
  attribute float aRandom;
  uniform float uTime;
  uniform float uSize;
  uniform vec3  uMouseWorld;
  uniform float uRepelRadius;
  uniform float uRepelStr;
  uniform float uWaveSpeed;
  varying float vAlpha;
  varying float vDist;

  void main() {
    vec3 pos = position;
    float wave = sin(uTime * uWaveSpeed + aRandom * 6.28) * 0.06;
    pos += aOrigPos * wave * 0.08;
    vec3 toMouse  = pos - uMouseWorld;
    float dist    = length(toMouse);
    float repel   = smoothstep(uRepelRadius, 0.0, dist);
    vec3 repelDir = normalize(toMouse + 0.001);
    pos += repelDir * repel * uRepelStr;
    vAlpha = 0.25 + 0.55 * (1.0 - repel);
    vDist  = dist;
    float pointSize = uSize * (1.0 + repel * 2.5);
    vec4 mvPos    = modelViewMatrix * vec4(pos, 1.0);
    gl_Position   = projectionMatrix * mvPos;
    gl_PointSize  = pointSize * (350.0 / -mvPos.z);
  }
`;

const PARTICLE_FRAGMENT = /* glsl */`
  uniform vec3  uColor;
  uniform vec3  uColorHot;
  varying float vAlpha;
  varying float vDist;

  void main() {
    vec2  uv   = gl_PointCoord - 0.5;
    float dist = length(uv);
    if (dist > 0.5) discard;
    float alpha = (1.0 - dist * 2.0) * vAlpha;
    float heat  = smoothstep(0.4, 0.0, vDist / 3.0);
    vec3  col   = mix(uColor, uColorHot, heat);
    gl_FragColor = vec4(col, alpha);
  }
`;

/* ═══════════════════════════════════════════════════════════════
   SCROLL MANAGER — full-page snap with GSAP transitions
   ═══════════════════════════════════════════════════════════════ */
class ScrollManager {
  constructor(onSectionChange) {
    this.sections     = document.querySelectorAll('.sec');
    this.total        = this.sections.length;
    this.current      = 0;
    this.isAnimating  = false;
    this.onSectionChange = onSectionChange;

    this._buildDotNav();
    this._updateSecIdx();
    this._showSection(0, 'none');
    this._bindEvents();
  }

  _buildDotNav() {
    const nav = document.getElementById('dotnav');
    if (!nav) return;
    nav.innerHTML = '';
    this.dots = [];
    for (let i = 0; i < this.total; i++) {
      const d = document.createElement('button');
      d.className = 'dnb';
      d.setAttribute('aria-label', `Sekce ${i + 1}`);
      d.addEventListener('click', () => this.goTo(i));
      nav.appendChild(d);
      this.dots.push(d);
    }
    this._updateDots();
  }

  _updateDots() {
    this.dots?.forEach((d, i) => {
      d.classList.toggle('active', i === this.current);
    });
  }

  _updateSecIdx() {
    const el = document.getElementById('secIdx');
    if (el) el.textContent = `0${this.current + 1} / 0${this.total}`;
  }

  _showSection(idx, dir) {
    // Instantly position all sections; animate only current/prev
    this.sections.forEach((s, i) => {
      if (i === idx) {
        gsap.set(s, { display: 'flex', opacity: 1, y: 0, zIndex: 5 });
      } else {
        gsap.set(s, { display: 'none', opacity: 0, y: 0, zIndex: 1 });
      }
    });
    this._animateIn(this.sections[idx]);
  }

  _animateIn(section) {
    // Reset and animate children
    const animEls = section.querySelectorAll('.fi2, .li, .sh, .bh, .eyebrow, .sititle, .pname, .ibt, .stpt, .crv, .sbn, .ctah, .ctag');
    gsap.fromTo(animEls,
        { opacity: 0, y: 28 },
        { opacity: 1, y: 0, duration: 0.65, stagger: 0.055, ease: 'power3.out', clearProps: 'opacity,y' }
    );
  }

  goTo(idx) {
    if (idx === this.current || this.isAnimating || idx < 0 || idx >= this.total) return;
    this.isAnimating = true;
    const dir = idx > this.current ? 1 : -1;
    const prev = this.current;
    this.current = idx;

    const prevSec = this.sections[prev];
    const nextSec = this.sections[idx];

    // Slide out previous
    gsap.to(prevSec, {
      opacity: 0,
      y: dir * -60,
      duration: 0.2,
      ease: 'power2.in',
      onComplete: () => {
        gsap.set(prevSec, { display: 'none' });
      }
    });

    // Slide in next
    gsap.set(nextSec, { display: 'flex', opacity: 0, y: dir * 60, zIndex: 5 });
    gsap.to(nextSec, {
      opacity: 1,
      y: 0,
      duration: 0.65,
      ease: 'power3.out',
      delay: 0.02,
      onStart: () => { this._animateIn(nextSec); },
      onComplete: () => {
        gsap.set(prevSec, { zIndex: 1 });
        this.isAnimating = false;
      }
    });

    this._updateDots();
    this._updateSecIdx();
    this.onSectionChange?.(idx, prev);
  }

  _bindEvents() {
    // Wheel
    let wheelDelta = 0;
    let wheelTimer = null;
    window.addEventListener('wheel', (e) => {
      e.preventDefault();
      wheelDelta += e.deltaY;
      clearTimeout(wheelTimer);
      wheelTimer = setTimeout(() => {
        if (Math.abs(wheelDelta) > 30) {
          this.goTo(this.current + (wheelDelta > 0 ? 1 : -1));
        }
        wheelDelta = 0;
      }, 50);
    }, { passive: false });

    // Keyboard
    window.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'PageDown') this.goTo(this.current + 1);
      if (e.key === 'ArrowUp'   || e.key === 'PageUp')   this.goTo(this.current - 1);
    });

    // Touch
    let touchY = 0;
    window.addEventListener('touchstart', (e) => { touchY = e.touches[0].clientY; }, { passive: true });
    window.addEventListener('touchend',   (e) => {
      const dy = touchY - e.changedTouches[0].clientY;
      if (Math.abs(dy) > 40) this.goTo(this.current + (dy > 0 ? 1 : -1));
    }, { passive: true });

    // Nav buttons
    document.querySelectorAll('[data-go]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.go, 10);
        this.goTo(idx);
      });
    });
  }
}

/* ═══════════════════════════════════════════════════════════════
   MAIN CLASS
   ═══════════════════════════════════════════════════════════════ */
class WebGLExperience {
  constructor() {
    this.canvas      = document.getElementById('webgl-canvas');
    this.loader      = document.getElementById('loader');
    this.loaderFill  = document.getElementById('loaderFill');
    this.loaderPct   = document.getElementById('loaderPct');

    this.clock        = new THREE.Clock();
    this.mouse        = new THREE.Vector2(0, 0);
    this.mouseWorld   = new THREE.Vector3(0, 0, 0);
    this.targetCamPos = new THREE.Vector3(0, 0, CONFIG.camera.z);
    this.raycaster    = new THREE.Raycaster();
    this.currentSection = 0;

    this.particleOrigPos = null;

    this._init();
  }

  _init() {
    this._setupRenderer();
    this._setupCamera();
    this._setupLights();
    this._setupMesh();
    this._setupParticles();
    this._setupPostProcessing();
    this._setupEvents();
    this._simulateLoad();
    this._tick();

    // Init scroll manager after loader
    setTimeout(() => {
      this.scrollMgr = new ScrollManager((idx, prev) => {
        this._onSectionChange(idx, prev);
      });
    }, 1800);
  }

  _onSectionChange(idx, prev) {
    this.currentSection = idx;
    // Zoom/unzoom 3D object based on section
    const zMap = [4.2, 5.5, 5.0, 4.8, 6.0, 5.5, 4.5];
    const targetZ = zMap[idx] ?? CONFIG.camera.z;
    gsap.to(this.targetCamPos, {
      z: targetZ,
      duration: 1.2,
      ease: 'power2.inOut',
    });

    // Bloom pulse on section change
    if (this.bloomPass) {
      gsap.fromTo(this.bloomPass, { strength: 1.8 }, {
        strength: CONFIG.bloom.strength,
        duration: 1.0,
        ease: 'power2.out',
      });
    }

    // Mesh rotation change
    if (this.mesh) {
      gsap.to(this.mesh.rotation, {
        y: idx * Math.PI * 0.4,
        duration: 1.4,
        ease: 'power2.inOut',
      });
    }
  }

  _setupRenderer() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(CONFIG.colors.bg);
    this.scene.fog = new THREE.FogExp2(CONFIG.colors.bg, 0.065);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
  }

  _setupCamera() {
    const { fov, near, far, z } = CONFIG.camera;
    this.camera = new THREE.PerspectiveCamera(fov, window.innerWidth / window.innerHeight, near, far);
    this.camera.position.set(0, 0, z);
  }

  _setupLights() {
    const ambient = new THREE.AmbientLight(0xffffff, 0.15);
    this.scene.add(ambient);
    const lights = [
      { color: CONFIG.colors.light1, intensity: 3.5, pos: [2.5, 2.5, 2.5] },
      { color: CONFIG.colors.light2, intensity: 2.8, pos: [-2.5, -1.5, 1.5] },
      { color: CONFIG.colors.light3, intensity: 1.8, pos: [0, -3, -2] },
    ];
    this.pointLights = lights.map(({ color, intensity, pos }) => {
      const light = new THREE.PointLight(color, intensity, 12);
      light.position.set(...pos);
      this.scene.add(light);
      return light;
    });
  }

  _setupMesh() {
    const geo = new THREE.IcosahedronGeometry(CONFIG.mesh.radius, CONFIG.mesh.detail);
    this.meshUniforms = {
      uTime:          { value: 0 },
      uNoiseFreq:     { value: CONFIG.mesh.noiseSpeed },
      uNoiseAmp:      { value: CONFIG.mesh.noiseAmplitude },
      uMouse:         { value: new THREE.Vector2(0, 0) },
      uMouseInfluence:{ value: CONFIG.mesh.mouseInfluence },
      uRimPower:      { value: 2.8 },
      uLightPos:      { value: new THREE.Vector3(2.5, 2.5, 2.5) },
      uColorA: { value: new THREE.Color(CONFIG.colors.accent)  },
      uColorB: { value: new THREE.Color(CONFIG.colors.accent2) },
      uColorC: { value: new THREE.Color(0xffffff) },
    };
    const mat = new THREE.ShaderMaterial({
      vertexShader:   VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms:       this.meshUniforms,
      transparent:    true,
      side:           THREE.FrontSide,
    });
    this.mesh = new THREE.Mesh(geo, mat);
    this.scene.add(this.mesh);
  }

  _setupParticles() {
    const { count, spread, size } = CONFIG.particles;
    const positions = new Float32Array(count * 3);
    const origPos   = new Float32Array(count * 3);
    const randoms   = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const r     = spread * (0.4 + Math.random() * 0.6);
      const theta = Math.random() * Math.PI * 2;
      const phi   = Math.acos(2 * Math.random() - 1);
      const x = r * Math.sin(phi) * Math.cos(theta);
      const y = r * Math.sin(phi) * Math.sin(theta);
      const z = r * Math.cos(phi);
      positions[i*3] = origPos[i*3] = x;
      positions[i*3+1] = origPos[i*3+1] = y;
      positions[i*3+2] = origPos[i*3+2] = z;
      randoms[i] = Math.random();
    }
    this.particleOrigPos = origPos;

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aOrigPos', new THREE.BufferAttribute(origPos,   3));
    geo.setAttribute('aRandom',  new THREE.BufferAttribute(randoms,   1));

    this.particleUniforms = {
      uTime:        { value: 0 },
      uSize:        { value: size * window.devicePixelRatio },
      uMouseWorld:  { value: new THREE.Vector3(0, 0, 0) },
      uRepelRadius: { value: CONFIG.particles.repelRadius },
      uRepelStr:    { value: CONFIG.particles.repelStrength },
      uWaveSpeed:   { value: CONFIG.particles.waveSpeed },
      uColor:       { value: new THREE.Color(CONFIG.colors.particles) },
      uColorHot:    { value: new THREE.Color(CONFIG.colors.accent) },
    };

    const mat = new THREE.ShaderMaterial({
      vertexShader:   PARTICLE_VERTEX,
      fragmentShader: PARTICLE_FRAGMENT,
      uniforms:       this.particleUniforms,
      transparent:    true,
      depthWrite:     false,
      blending:       THREE.AdditiveBlending,
    });
    this.particles = new THREE.Points(geo, mat);
    this.scene.add(this.particles);
  }

  _setupPostProcessing() {
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    if (CONFIG.bloom.enabled) {
      const { strength, radius, threshold } = CONFIG.bloom;
      this.bloomPass = new UnrealBloomPass(
          new THREE.Vector2(window.innerWidth, window.innerHeight),
          strength, radius, threshold
      );
      this.composer.addPass(this.bloomPass);
    }
    if (CONFIG.chromaticAberration.enabled) {
      this.chromaPass = new ShaderPass(ChromaticAberrationShader);
      this.composer.addPass(this.chromaPass);
    }
  }

  _setupEvents() {
    window.addEventListener('mousemove', (e) => {
      this.mouse.x =  (e.clientX / window.innerWidth)  * 2 - 1;
      this.mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;

      const px = e.clientX;
      const py = e.clientY;
      const dot  = document.getElementById('cursor-dot');
      const ring = document.getElementById('cursor-ring');
      if (dot)  { dot.style.left  = px + 'px'; dot.style.top  = py + 'px'; }
      if (ring) {
        gsap.to(ring, { left: px, top: py, duration: 0.12, ease: 'power2.out' });
      }

      const ray = new THREE.Vector3(this.mouse.x, this.mouse.y, 0.5);
      ray.unproject(this.camera);
      const dir = ray.sub(this.camera.position).normalize();
      const dist = -this.camera.position.z / dir.z;
      this.mouseWorld.copy(this.camera.position.clone().add(dir.multiplyScalar(dist)));
    });

    document.querySelectorAll('a, button, .si, .ib, .sb, .plan')
        .forEach(el => {
          el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
          el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
        });

    window.addEventListener('resize', () => this._onResize());

    // Submit button notification
    const btn = document.getElementById('fsubBtn');
    const notif = document.getElementById('notif');
    if (btn && notif) {
      btn.addEventListener('click', () => {
        notif.classList.add('show');
        setTimeout(() => notif.classList.remove('show'), 3500);
      });
    }
  }

  _onResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.composer.setSize(w, h);
  }

  _simulateLoad() {
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * (progress < 70 ? 8 : 3);
      if (progress > 100) progress = 100;
      this.loaderFill.style.width = progress + '%';
      this.loaderPct.textContent  = Math.round(progress) + '%';
      if (progress >= 100) {
        clearInterval(interval);
        setTimeout(() => { this.loader.classList.add('hidden'); }, 400);
      }
    }, 60);
  }

  _tick() {
    requestAnimationFrame(() => this._tick());
    const elapsed = this.clock.getElapsedTime();

    if (this.meshUniforms) {
      this.meshUniforms.uTime.value = elapsed;
      this.meshUniforms.uMouse.value.copy(this.mouse);
    }
    if (this.particleUniforms) {
      this.particleUniforms.uTime.value = elapsed;
      this.particleUniforms.uMouseWorld.value.copy(this.mouseWorld);
    }
    if (this.chromaPass) {
      this.chromaPass.uniforms.uTime.value = elapsed;
    }

    const camLerp = CONFIG.camera.lerpSpeed;
    this.camera.position.x += (this.mouse.x * 0.35 - this.camera.position.x) * camLerp;
    this.camera.position.y += (this.mouse.y * 0.20 - this.camera.position.y) * camLerp;
    this.camera.position.z += (this.targetCamPos.z - this.camera.position.z) * camLerp;
    this.camera.lookAt(0, 0, 0);

    if (this.mesh) {
      this.mesh.rotation.x = Math.sin(elapsed * 0.25) * 0.08;
      this.mesh.rotation.z = Math.cos(elapsed * 0.18) * 0.05;
    }

    this.pointLights?.forEach((light, i) => {
      const speed  = 0.3 + i * 0.15;
      const radius = 3.5;
      light.position.x = Math.sin(elapsed * speed + i * 2.1) * radius;
      light.position.y = Math.cos(elapsed * speed * 0.7 + i) * radius * 0.6;
      light.position.z = Math.cos(elapsed * speed + i * 1.4) * radius * 0.5;
    });

    if (this.particles) {
      const posAttr = this.particles.geometry.attributes.position;
      const origArr = this.particleOrigPos;
      const rs      = CONFIG.particles.returnSpeed;
      for (let i = 0; i < posAttr.count; i++) {
        posAttr.setX(i, posAttr.getX(i) + (origArr[i*3]   - posAttr.getX(i)) * rs);
        posAttr.setY(i, posAttr.getY(i) + (origArr[i*3+1] - posAttr.getY(i)) * rs);
        posAttr.setZ(i, posAttr.getZ(i) + (origArr[i*3+2] - posAttr.getZ(i)) * rs);
      }
      posAttr.needsUpdate = true;
    }

    this.composer.render();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new WebGLExperience();
});