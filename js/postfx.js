import * as THREE from '../vendor/three.module.min.js';

// Spider-Verse / Hi-Fi Rush Stylized Post-FX Pipeline:
// Subtle Screen-Space Comic Ink Creases + Ben-Day Halftone Dot Overlay + Dynamic Action Speed-Lines + Chromatic Smash Flash + Crisp Neon Bloom!
export class SpiderVersePostFX {
  constructor(renderer, width, height) {
    this.renderer = renderer;
    this.orthoCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const opts = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, type: THREE.HalfFloatType };
    this.sceneRT = new THREE.WebGLRenderTarget(width, height, opts);
    const bw = Math.max(2, Math.floor(width / 2));
    const bh = Math.max(2, Math.floor(height / 2));
    this.bloomA = new THREE.WebGLRenderTarget(bw, bh, opts);
    this.bloomB = new THREE.WebGLRenderTarget(bw, bh, opts);

    const vs = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';

    this.brightMat = new THREE.ShaderMaterial({
      uniforms: { tScene: { value: null }, uThresh: { value: 0.92 } },
      vertexShader: vs,
      fragmentShader: `
        uniform sampler2D tScene;
        uniform float uThresh;
        varying vec2 vUv;
        void main() {
          vec3 c = texture2D(tScene, vUv).rgb;
          float lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
          float sat = max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b));
          gl_FragColor = vec4(c * smoothstep(uThresh, uThresh + 0.38, lum + sat * 0.28), 1.0);
        }
      `,
    });

    this.blurMat = new THREE.ShaderMaterial({
      uniforms: { tInput: { value: null }, uDir: { value: new THREE.Vector2(1 / bw, 0) } },
      vertexShader: vs,
      fragmentShader: `
        uniform sampler2D tInput;
        uniform vec2 uDir;
        varying vec2 vUv;
        void main() {
          vec3 s = texture2D(tInput, vUv).rgb * 0.227027;
          s += texture2D(tInput, vUv + uDir * 1.3846).rgb * 0.316216;
          s += texture2D(tInput, vUv - uDir * 1.3846).rgb * 0.316216;
          s += texture2D(tInput, vUv + uDir * 3.2307).rgb * 0.070270;
          s += texture2D(tInput, vUv - uDir * 3.2307).rgb * 0.070270;
          gl_FragColor = vec4(s, 1.0);
        }
      `,
    });

    this.compMat = new THREE.ShaderMaterial({
      uniforms: {
        tScene: { value: null },
        tBloom: { value: null },
        uRes: { value: new THREE.Vector2(width, height) },
        uTime: { value: 0 },
        uSpeed: { value: 0 },
        uHit: { value: 0 },
        uFever: { value: 0 },
      },
      vertexShader: vs,
      fragmentShader: `
        uniform sampler2D tScene;
        uniform sampler2D tBloom;
        uniform vec2 uRes;
        uniform float uTime;
        uniform float uSpeed;
        uniform float uHit;
        uniform float uFever;
        varying vec2 vUv;

        void main() {
          vec2 px = 1.0 / max(uRes, vec2(1.0));

          // Crisp Spider-Verse Chromatic Aberration Split on Smash / Trick Impact!
          float ca = (uHit * 0.009 + uSpeed * 0.0018);
          vec2 dirC = vUv - 0.5;
          vec3 col;
          col.r = texture2D(tScene, vUv + dirC * ca).r;
          col.g = texture2D(tScene, vUv).g;
          col.b = texture2D(tScene, vUv - dirC * ca).b;

          // Subtle Screen-Space Comic Ink Crease Detection (sharpens interior edges!)
          vec3 cL = texture2D(tScene, vUv - vec2(px.x, 0.0)).rgb;
          vec3 cR = texture2D(tScene, vUv + vec2(px.x, 0.0)).rgb;
          vec3 cU = texture2D(tScene, vUv + vec2(0.0, px.y)).rgb;
          vec3 cD = texture2D(tScene, vUv - vec2(0.0, px.y)).rgb;
          float edge = length(cR - cL) + length(cU - cD);
          float inkMask = smoothstep(0.46, 0.92, edge) * 0.42;
          col = mix(col, vec3(0.06, 0.03, 0.12), inkMask);

          // Additive Neon Bloom
          col += texture2D(tBloom, vUv).rgb * (0.28 + uFever * 0.14);

          // Authentic Spider-Verse Ben-Day Halftone Dots in Dark Shadows & Upper Twilight Corners!
          vec2 rotUv = mat2(0.866, -0.5, 0.5, 0.866) * (vUv * uRes * 0.135);
          vec2 cell = fract(rotUv) - 0.5;
          float dotDist = length(cell);
          float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
          float shadowZone = smoothstep(0.42, 0.08, lum);
          float dotMask = smoothstep(0.34, 0.20, dotDist) * shadowZone * 0.14;
          col = mix(col, col * 0.58 + vec3(0.08, 0.02, 0.16), dotMask);

          // Dynamic Comic Action Speed-Lines around Perimeter during Grapple / Fever / Boost!
          if (uSpeed > 0.02) {
            vec2 d = vUv - vec2(0.5, 0.48);
            float r = length(d * vec2(1.0, 1.35));
            float ang = atan(d.y, d.x);
            float rays = pow(abs(sin(ang * 26.0 + floor(uTime * 18.0) * 1.7)), 14.0);
            float ring = smoothstep(0.36, 0.74, r);
            vec3 lineCol = mix(vec3(0.75, 1.0, 0.22), vec3(0.35, 0.95, 1.0), step(0.0, sin(ang * 13.0)));
            col = mix(col, lineCol, rays * ring * uSpeed * 0.55);
          }

          // White-Gold Comic Impact Flash on Drone Smash & Midnight Finale!
          col += vec3(0.95, 0.92, 0.72) * uHit * 0.28;

          // Punchy vibrant graphic-novel contrast curve
          col = clamp(col, 0.0, 1.0);
          col = pow(col, vec3(0.95));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });

    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.brightMat);
    this.postScene = new THREE.Scene();
    this.postScene.add(this.quad);
  }

  resize(width, height) {
    this.sceneRT.setSize(width, height);
    const bw = Math.max(2, Math.floor(width / 2));
    const bh = Math.max(2, Math.floor(height / 2));
    this.bloomA.setSize(bw, bh);
    this.bloomB.setSize(bw, bh);
    this.compMat.uniforms.uRes.value.set(width, height);
  }

  render(scene, camera, fx, elapsed) {
    const r = this.renderer;
    r.setRenderTarget(this.sceneRT);
    r.render(scene, camera);

    this.quad.material = this.brightMat;
    this.brightMat.uniforms.tScene.value = this.sceneRT.texture;
    r.setRenderTarget(this.bloomA);
    r.render(this.postScene, this.orthoCam);

    this.quad.material = this.blurMat;
    for (let pass = 0; pass < 2; pass++) {
      const k = pass === 0 ? 1.0 : 2.0;
      this.blurMat.uniforms.tInput.value = this.bloomA.texture;
      this.blurMat.uniforms.uDir.value.set(k / this.bloomA.width, 0);
      r.setRenderTarget(this.bloomB);
      r.render(this.postScene, this.orthoCam);
      this.blurMat.uniforms.tInput.value = this.bloomB.texture;
      this.blurMat.uniforms.uDir.value.set(0, k / this.bloomA.height);
      r.setRenderTarget(this.bloomA);
      r.render(this.postScene, this.orthoCam);
    }

    this.quad.material = this.compMat;
    const u = this.compMat.uniforms;
    u.tScene.value = this.sceneRT.texture;
    u.tBloom.value = this.bloomA.texture;
    u.uTime.value = elapsed;
    u.uSpeed.value = fx.speed;
    u.uHit.value = fx.hit;
    u.uFever.value = fx.fever;
    r.setRenderTarget(null);
    r.render(this.postScene, this.orthoCam);
  }
}
