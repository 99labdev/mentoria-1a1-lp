// ScreenQuad (drei) só fornece o atributo "position" (sem "uv") — derivar vUv
// direto da position em clip space, senão o three injeta uv=[0,0] pra todo
// vértice (defaultAttributeValues) e a tela inteira vira uma cor só.
export const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = position.xy * 0.5 + 0.5;
    gl_Position = vec4(position.xy, 1.0, 1.0);
  }
`

export const fragmentShader = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform float uTime;
  uniform float uScroll;
  uniform vec2  uMouse;
  uniform vec2  uRes;
  uniform vec3  uBg;
  uniform vec3  uAccent;
  uniform vec3  uAccent2;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i),                 hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p *= 2.02;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 p = (vUv - 0.5) * vec2(uRes.x / uRes.y, 1.0);
    p += uMouse * 0.12;

    float t = uTime * 0.06 + uScroll * 0.9;
    float n = fbm(p * 2.4 + vec2(0.0, t));
    n = pow(smoothstep(0.25, 0.95, n), 1.6);

    vec3 col = mix(uBg, uAccent, n * 0.40);
    col = mix(col, uAccent2, smoothstep(0.6, 1.0, n) * 0.18);

    float vig = smoothstep(1.15, 0.25, length(p));
    col *= mix(0.55, 1.0, vig);

    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`
