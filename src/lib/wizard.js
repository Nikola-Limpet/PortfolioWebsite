import {
  OrthographicCamera,
  Scene,
  ShaderMaterial,
  TextureLoader,
  Vector3,
  WebGLRenderer,
} from "three";
import { createCloak } from "./cloak";
import { batchRig } from "./rig";
import { group, sculpt } from "./sculpt";
import { scholar } from "./scholar";
import { costume } from "./rider";
import { broom } from "./broom";

const SPIN_MS = 1350;
const vertexShader = `
  varying vec3 n, local, world;
  varying vec2 mapping;
  #ifdef BATCH
    attribute vec4 finish;
    varying vec4 surface;
  #endif
  void main() {
    #ifdef BATCH
      surface = finish;
    #endif
    mapping = uv;
    n = normalMatrix * normal;
    local = position;
    world = (modelMatrix * vec4(position, 1.)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
  }
`;
const fragmentShader = `
  varying vec3 n, local, world;
  varying vec2 mapping;
  uniform vec3 wandTip,chin;
  uniform float radiance, fillLight;
  #ifdef FACE
    uniform sampler2D portrait;
  #endif
  #ifdef BATCH
    varying vec4 surface;
    #define paint surface.rgb
    #define gloss surface.a
  #else
    uniform vec3 paint;
    uniform float gloss;
  #endif
  void main(){
    vec3 N=normalize(n)*(gl_FrontFacing?1.:-1.);
    vec3 R=reflect(vec3(0.,0.,-1.),N);
    vec3 key=normalize(vec3(-.86,.63,.46));
    vec3 moon=normalize(vec3(.61,.59,-.47));
    float light=max(0.,dot(key,N));
    float edge=pow(1.-abs(N.z),2.);
    vec3 base=paint;
    #ifdef FELT
      if(local.y > .68 && local.y < 1.54) {
        vec2 p=vec2(atan(local.x,local.z)*1.92,(local.y-.66)*2.62);
        p.x+=.5*floor(p.y);
        vec2 q=abs(fract(p)-.5);
        float star=pow(q.x,.64)+pow(q.y*.84,.64);
        base=mix(base,vec3(.86,.67,.38),1.-smoothstep(.323,.37,star));
      }
    #endif
    vec3 col=base*(vec3(.23,.296,.372)+.09*N.y+
      vec3(.89,.733,.541)*light+vec3(.35,.86,1.)*max(0.,dot(moon,N)));
    // Occlusion below the collar, warm key and a cool rim from the moon.
    col*=.51+.49*smoothstep(.15,.72,length(world-chin));
    col+=gloss*(vec3(1.,.82,.65)*pow(max(0.,dot(R,key)),17.)+
                vec3(.61,.86,1.)*pow(max(0.,dot(R,moon)),8.));
    #ifdef FACE
      col=texture2D(portrait,mapping).rgb*(vec3(.6,.59,.61)+vec3(.56,.451,.385)*light);
      col*=1.-.45*smoothstep(.12,.29,local.y);
    #endif
    col+=edge*vec3(.17,.35,.394)*max(0.,N.x+.46);
    col+=vec3(.63,.81,.91)*smoothstep(.63,1.,dot(moon,N));
    col+=vec3(.59,.34,.139)*edge*max(0.,-N.x);
    #ifdef LAMP
      col=paint*(.78+.4*abs(N.z));
    #endif
    vec3 ray=wandTip-world;
    col+=vec3(.53,.94,1.)*radiance/(.7+dot(ray,ray))*(.1+.8*max(0.,dot(normalize(ray),N)));
    vec3 seed=fract(local*vec3(126.1,172.91,181.13));
    seed+=dot(seed,seed.zxy+31.32);
    col*=.944+.112*fract((seed.x+seed.y)*seed.z);
    col+=fillLight*(base*.3+vec3(.036,.058,.072)+.22*edge);
    col=min(col,vec3(.76))+.242*(1.-exp(-max(col-.76,0.)*4.1));
    gl_FragColor=vec4(col,1.);
  }
`;

function makeRider(scene, distant, portrait) {
  const pilot = group(scene);
  const tools = sculpt(distant);
  const wandTip = { value: new Vector3() },
    chin = { value: new Vector3() },
    radiance = { value: 0 },
    fillLight = { value: 0 };
  function finish(rgb, gloss = 0.25, feature) {
    return new ShaderMaterial({
      vertexShader,
      fragmentShader,
      defines: feature ? { [feature]: 1 } : {},
      uniforms: {
        paint: { value: new Vector3(...rgb) },
        gloss: { value: gloss },
        chin,
        wandTip,
        radiance,
        fillLight,
        portrait: { value: portrait },
      },
    });
  }
  const brass = finish([1.06, 0.69, 0.27], 0.7);
  broom(pilot, tools, finish, brass);
  const { arm, grip, tip, legs } = costume(pilot, tools, finish, brass);
  const head = group(pilot, 0, 1.523, 0.662);
  const lamp = scholar(head, tools, finish);
  batchRig([pilot, head, arm, grip, ...legs], finish([1, 1, 1], 0, "BATCH"));
  const cloak = createCloak(pilot, distant, fillLight);
  return {
    pilot,
    fillLight,
    lamp,
    tip,
    pose(t, x, y, wave, descent, turn, cast, steer, speed) {
      const bank = Math.sin(Math.PI * descent);
      const flutter = Math.sin(t * 1.52);
      pilot.position.set(0.021, 0.084 * flutter, 0);

      pilot.rotation.set(
        0.055 + 0.055 * y + 0.14 * bank,
        -0.894 + 0.145 * x + turn - Math.PI * 2 * descent + 0.41 * steer,
        -0.253 +
          0.039 * Math.cos(t * 1.48) +
          bank * 0.38 +
          speed * 0.125 -
          steer * 0.255,
        "ZXY",
      );
      pilot.scale.setScalar(1 + 0.198 * Math.cos(pilot.rotation.y) ** 2);
      head.rotation.set(
        0.049 + 0.12 * y + 0.03 * flutter - 0.076 * cast,
        0.54 + x * 0.246 - 0.18 * bank,
        0.065 + 0.036 * Math.sin(t * 0.93),
      );
      arm.rotation.x = -0.064 - 0.11 * wave - 0.19 * cast + 0.06 * y;
      grip.rotation.x = 0.835 + 0.049 * flutter + 0.096 * y - 0.135 * cast;
      grip.rotation.z = 0.093 + x * 0.12;
      legs[0].rotation.x = 0.085 + 0.096 * Math.sin(t * 1.6) + 0.22 * bank;
      legs[1].rotation.x = 0.547 + 0.077 * Math.cos(t * 1.6) + 0.25 * bank;
      cloak(t, Math.max(-1, Math.min(1, -steer + 0.65 * speed + 0.54 * bank)));
      tip.getWorldPosition(wandTip.value);
      head.updateWorldMatrix(true, false);
      chin.value.set(0, -0.33, 0.064).applyMatrix4(head.matrixWorld);
      radiance.value = 0.46 + 2.4 * cast;
    },
  };
}
export function loadPortrait() {
  return new TextureLoader().loadAsync("/world/scholar.webp");
}

export function createWizard(canvas, portrait) {
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!context) return null;
  const renderer = new WebGLRenderer({
    canvas,
    context,
    alpha: true,
    antialias: true,
  });
  const scene = new Scene();
  const camera = new OrthographicCamera(-4, 4, 4.18, -3.82, 0.1, 30);
  camera.position.z = 10;
  const close = makeRider(scene, false, portrait);
  const distant = makeRider(scene, true, portrait);
  let rig = close;
  const clasp = new Vector3();
  const spark = new Vector3();
  const bristles = new Vector3();
  let lastTime = 0;
  let spinStart = -Infinity;
  // Size the drawing buffer to the projected model. Quantized tiers and a
  // dead band avoid reallocating the GPU surface on every scroll tick.
  let side = 0;
  const draw = (
    time,
    x = 0,
    y = 0,
    wave = 0,
    scroll = 0,
    cast = 0,
    size = canvas.clientWidth,
    steer = 0,
    speed = 0,
  ) => {
    // Reserve supersampling for the close-up and fine details at a distance.
    // During the full-body turn, one device pixel per CSS pixel is enough.
    const density = scroll <= 0.025 ? 1.5 : scroll < 1 ? 1 : 1.25;
    const desired = Math.min(1200, size * Math.min(density, devicePixelRatio));
    if (!side || desired > side * 1.13 || desired < side * 0.66) {
      side = [96, 144, 208, 288, 416, 576, 808, 1024, 1200].find(
        (s) => s >= desired,
      );
      renderer.setSize(side, side, false);
    }
    if (size < 225) rig = distant;
    else if (size > 265) rig = close;
    close.pilot.visible = rig === close;
    distant.pilot.visible = rig === distant;
    const { pose, lamp, tip } = rig;
    // Lift the shadow detail as the rider shrinks against the night sky.
    rig.fillLight.value = Math.max(0, 1 - size / 300);
    lastTime = time;
    const progress = Math.min(1, (time - spinStart) / SPIN_MS);
    const turn =
      progress < 1 ? Math.PI * (1 - Math.cos(progress * Math.PI)) : 0;
    pose(time / 1000, x, y, wave, scroll, turn, cast, steer, speed);
    // Project the anchors into the square canvas. Keep the original depth
    // so the wand light can fade as it passes behind the pilot.
    lamp.getWorldPosition(clasp);
    tip.getWorldPosition(spark);
    bristles.set(0, -0.94, -3.48).applyMatrix4(rig.pilot.matrixWorld);
    for (const point of [clasp, spark, bristles]) {
      point.x = 0.5 + point.x / (camera.right - camera.left);
      point.y = (camera.top - point.y) / (camera.top - camera.bottom);
    }
    renderer.render(scene, camera);
  };
  draw(0);
  return {
    draw,
    clasp,
    spark,
    bristles,
    spin() {
      if (lastTime - spinStart >= SPIN_MS) spinStart = lastTime;
    },
    reset() {
      spinStart = -Infinity;
    },
    destroy() {
      const resources = new Set();
      scene.traverse((node) => {
        if (node.isMesh) {
          resources.add(node.geometry);
          resources.add(node.material);
        }
      });
      resources.forEach((item) => item.dispose());
      portrait.dispose();
      renderer.dispose();
    },
  };
}
