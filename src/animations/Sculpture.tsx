import { useEffect, useRef } from "react";
import {
  Scene,
  OrthographicCamera,
  WebGLRenderer,
  TorusKnotGeometry,
  ShaderMaterial,
  Mesh,
} from "three";

export default function Sculpture() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const gl = canvas.getContext("webgl2", { alpha: true, antialias: true });
    if (!gl) return;
    const renderer = new WebGLRenderer({
      canvas,
      context: gl,
      alpha: true,
      antialias: true,
    });
    const scene = new Scene(),
      camera = new OrthographicCamera(-2.05, 2.05, 2.05, -2.05, 0.1, 20);
    camera.position.z = 6;
    const geometry = new TorusKnotGeometry(1, 0.364, 420, 112, 2, 3);
    const material = new ShaderMaterial({
      vertexShader: `
 varying vec3 n,p; varying vec2 v;
 void main(){n=normalMatrix*normal;v=uv; p=(modelViewMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*vec4(p,1.);}`,
      fragmentShader: `
 varying vec3 n,p; varying vec2 v;
 void main(){
 vec3 N=normalize(n);
 float a=v.y*68.+v.x*17.;
 float f=fract(a);
 float line=smoothstep(.28,.49,abs(f-.5))*(1.-smoothstep(.25,.85,fwidth(a)));
 float edge=pow(1.-abs(N.z),1.6);
 float l=dot(N,normalize(vec3(-.55,.8,.42)));
 float s=dot(N,normalize(vec3(.86,-.55,.2)));
 float h=sin(9.*l+2.*p.y+p.x);
 float light=.095+.55*pow(max(l,0.),3.)+.28*max(s,0.)+.42*edge;
 float shine=pow(max(h,0.),9.)*.6+pow(max(0.,s),20.)*.9+pow(max(0.,l),30.);
 vec3 color=mix(vec3(.05,.23,1.),vec3(.59,.12,1.),smoothstep(-1.4,1.5,p.x+.45*p.y+N.x*.6));
 color=color*(light+.36*(h+1.)*.5)+shine*vec3(.65,.67,1.)+edge*vec3(.24,.26,.68);
 color*=.72+.28*smoothstep(.0,.8,f);
 color+=line*.8*(vec3(.32,.35,.63)+light*.45);
 color*=smoothstep(-7.55,-5.45,p.z)*.86+.16;
 gl_FragColor=vec4(color,1.);
 }`,
    });
    const mesh = new Mesh(geometry, material);
    scene.add(mesh);
    let x = 0,
      y = 0,
      frame = 0,
      last = -100,
      visible = true;
    const move = (e: PointerEvent) => {
      x = e.clientX / innerWidth - 0.5;
      y = e.clientY / innerHeight - 0.5;
    };
    function draw(t: number) {
      if (!visible) return;
      frame = requestAnimationFrame(draw);
      if (t - last < 32) return;
      last = t;
      mesh.rotation.x +=
        (-0.27 + y * 0.65 + Math.sin(t * 0.0005) * 0.09 - mesh.rotation.x) *
        0.07;
      mesh.rotation.y +=
        (0.18 + x * 0.8 + Math.sin(t * 0.00035) * 0.13 - mesh.rotation.y) *
        0.07;
      mesh.rotation.z = 0.76 + Math.sin(t * 0.00022) * 0.13;
      renderer.render(scene, camera);
      canvas.style.opacity = "1";
    }
    mesh.rotation.set(-0.27, 0.18, 0.76);
    const resize = new ResizeObserver(() => {
      const w = Math.min(1280, canvas.clientWidth * devicePixelRatio);
      renderer.setSize(w, w, false);
    });
    const watch = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(frame);
      draw(performance.now());
    });
    resize.observe(canvas);
    watch.observe(canvas);
    window.addEventListener("pointermove", move);
    return () => {
      resize.disconnect();
      watch.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      renderer.dispose();
      geometry.dispose();
      material.dispose();
    };
  }, []);
  return (
    <canvas
      style={{
        width: "100%",
        display: "block",
        opacity: 0,
        transition: "opacity .4s",
      }}
      ref={ref}
    />
  );
}
