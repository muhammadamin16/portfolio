import * as T from "three";
import { FullScreenQuad } from "three/addons/postprocessing/Pass.js";

// One optional depth-aware pass. Keep the HTML layer outside the color pipeline.
export function lens(renderer) {
  const target = new T.WebGLRenderTarget(1, 1, {
    type: T.HalfFloatType,
    depthTexture: new T.DepthTexture(1, 1),
  });
  const size = new T.Vector2();
  const uniforms = {
    frame: { value: target.texture },
    depth: { value: target.depthTexture },
    pixel: { value: new T.Vector2() },
    planes: { value: new T.Vector2() },
    focus: { value: 1 },
    strength: { value: 0 },
  };
  const material = new T.ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    vertexShader: `varying vec2 st;
 void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `varying vec2 st;
 uniform sampler2D frame,depth;
 uniform vec2 pixel,planes;
 uniform float focus,strength;
 float linearZ(vec2 p){
 float z=texture2D(depth,p).x;
 return planes.x*planes.y/(planes.y-z*(planes.y-planes.x));
 }
 void main(){
 float z=linearZ(st);
 float radius=strength*min(5.,abs(1.-focus/z)*3.);
 vec3 color=texture2D(frame,st).rgb;
 vec3 blurred=color;
 vec3 bloom=vec3(0.);
 float occlusion=0.;
 for(int i=0;i<10;i++){
 float t=float(i)+1.;
 vec2 dir=vec2(cos(t*2.4),sin(t*2.4))*pixel;
 blurred+=texture2D(frame,st+dir*radius*sqrt(t*.1)).rgb;
 vec3 c=texture2D(frame,st+dir*t*1.4).rgb;
 bloom+=max(c-1.12,vec3(0.));
 float dz=(z-linearZ(st+dir*t*.86))/z;
 occlusion+=smoothstep(.002,.028,dz)*(1.-smoothstep(.04,.17,dz));
 }
 color=mix(color,blurred/11.,smoothstep(.2,1.,radius));
 gl_FragColor=vec4(color*(1.-occlusion*.036)+bloom*.038,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`,
  });
  const quad = new FullScreenQuad(material);
  return {
    draw(scene, cam, distance, p) {
      renderer.getDrawingBufferSize(size);
      target.setSize(size.x, size.y);
      uniforms.pixel.value.set(1 / size.x, 1 / size.y);
      uniforms.planes.value.set(cam.near, cam.far);
      uniforms.focus.value = distance;
      uniforms.strength.value =
        T.MathUtils.smoothstep(p, 0.39, 0.53) *
        (1 - T.MathUtils.smoothstep(p, 0.7, 0.86));
      renderer.setRenderTarget(target);
      renderer.render(scene, cam);
      renderer.setRenderTarget(null);
      quad.render(renderer);
    },
    dispose() {
      target.dispose();
      material.dispose();
      quad.dispose();
    },
  };
}
