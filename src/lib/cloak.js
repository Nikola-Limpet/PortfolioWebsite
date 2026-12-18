import { DoubleSide, Mesh, PlaneGeometry, ShaderMaterial } from "three";

// The two corners wrap round the shoulders. The pleats open into the
// slipstream behind the saddle and lag the rider's banking motion.
export function createCloak(body, distant, fillLight) {
  const wind = { value: 0 },
    time = { value: 0 };
  const material = new ShaderMaterial({
    uniforms: { wind, time, fillLight },
    side: DoubleSide,
    vertexShader: `
      uniform float time, wind;
      varying vec2 cloth;
      varying vec3 n;
      vec3 fold(float u, float v) {
        float wave=time*2.7-6.*v+1.8*u;
        float flare=v*v;
        float pleat=sin(u*14.+.57*sin(wave)+2.*v);
        float seam=abs(u);
        return vec3(
          u*(.61+.58*v)+flare*(.21*sin(wave)-.56*wind),
          1.06-.21*sin(v*3.1)-.115*v-(.21+v*1.03)*seam*seam +
            (.035+.143*v)*pleat + flare*(.29*sin(wave)+.63*abs(wind)),
          .27-3.25*v+(.28-.45*v)*u*u+.12*pleat*(1.-v)+flare*.23*sin(u*6.+wave)
        );
      }
      void main(){
        float u=uv.x*2.-1., v=1.-uv.y;
        cloth=vec2(u,v);
        vec3 p=fold(u,v);
        n=normalMatrix * normalize(cross(fold(u+.004,v)-p,fold(u,v+.004)-p));
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader: `
      uniform float fillLight;
      varying vec2 cloth;
      varying vec3 n;
      void main(){
        vec3 N=normalize(n)*(gl_FrontFacing ? -1. : 1.);
        float key=clamp(dot(N,normalize(vec3(-.8,.9,.5))),0.,1.);
        float rim=pow(1.-abs(N.z),2.);
        float edge=min(1.-abs(cloth.x),1.-cloth.y);
        float trim=1.-smoothstep(.012,.023,edge);
        trim+=1.-smoothstep(.003,.009,abs(edge-.052));
        // Embroidered stars follow the double border around the hem.
        vec2 q=abs(vec2(fract(cloth.y*13.)-.5,(abs(cloth.x)-.86)*8.));
        trim+=1.-smoothstep(.41,.52,sqrt(q.x)+sqrt(q.y*.44));
        vec3 color=mix(vec3(.035,.076,.11),vec3(.105,.355,.398),key);
        if(gl_FrontFacing)color=mix(vec3(.12,.045,.047),vec3(.51,.163,.104),key);
        color+=rim*vec3(.11,.23,.265);
        color=mix(color,vec3(.96,.72,.39)*(.42+.58*key),trim);
        color+=vec3(.047,.096,.108)*fillLight;
        gl_FragColor=vec4(color*(.61+.39*cloth.y),1.);
      }`,
  });
  const cloak = new Mesh(
    new PlaneGeometry(1, 1, distant ? 22 : 50, distant ? 9 : 22),
    material,
  );
  cloak.frustumCulled = false;
  body.add(cloak);
  return (seconds, air) => {
    time.value = seconds;
    wind.value = air;
  };
}
