import { Component, Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Astronaut } from './components/Astronaut';
import AboutDancer from './components/AboutDancer';
import { projects } from './projects';
import * as THREE from 'three';

const vertex = `varying vec3 p;
void main(){ vec4 w = modelMatrix * vec4(position,1.0); p=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
const fragment = `uniform float time; varying vec3 p;
void main(){
  float d=length(p.xz-cameraPosition.xz);
  float wave=sin(p.z*19.0+sin(p.x*1.7+time*.35)*1.8+time*.5);
  float fine=sin(p.z*47.0+p.x*2.0-time*.7);
  float glow=exp(-abs(p.x-cameraPosition.x+1.5)*.34)*exp(-d*.075);
  float line=pow(max(0.0,wave*.72+fine*.28),6.0);
  vec3 c=mix(vec3(.012,.022,.065),vec3(.075,.13,.25),glow*.7);
  c+=vec3(.23,.39,.62)*line*(.15+glow*.8);
  c=mix(c,vec3(.018,.025,.085),smoothstep(14.0,65.0,d));
  gl_FragColor=vec4(c,1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const routeX = (p) => -1.8 + .95 * (1 - p) + Math.sin(p * Math.PI * 8) * .38;
const cameraStops = [[0,6],[.075,2],[.19,2],[.25,-6],[.40,-6],[.46,-14],[.61,-14],[.68,-22],[.83,-22],[.90,-31],[1,-31]];
function journeyDepth(p) {
  for (let i = 1; i < cameraStops.length; i++) {
    const [end, to] = cameraStops[i];
    const [start, from] = cameraStops[i - 1];
    if (p <= end) {
      const t = Math.max(0, Math.min(1, (p - start) / (end - start)));
      return from + (to - from) * t * t * (3 - 2 * t);
    }
  }
  return cameraStops[cameraStops.length - 1][1];
}

function Water() {
  const material = useRef();
  const uniforms = useMemo(() => ({ time: { value: 0 } }), []);
  useFrame(({ clock }) => {
    if (material.current && !reducedMotion()) uniforms.time.value = clock.elapsedTime;
  });
  return <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.2, -25]}>
    <planeGeometry args={[160, 160]} />
    <shaderMaterial ref={material} vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} />
  </mesh>;
}

function Platform() {
  const lines = useMemo(() => {
    const points = [];
    for (let i = 0; i < 140; i++) {
      const a = i * Math.PI * 2 / 140;
      points.push(Math.cos(a)*.38, 0, Math.sin(a)*.38, Math.cos(a+.7)*1.24, 0, Math.sin(a+.7)*1.24);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
    return geometry;
  }, []);
  return <group position={[0, -1.04, 0]}>
    <lineSegments geometry={lines}><lineBasicMaterial color="#73d9e9" transparent opacity={.65} /></lineSegments>
    {[.38, 1.24, 1.31].map(r => <mesh key={r} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[r, r + .012, 96]} /><meshBasicMaterial color="#83e7f2" side={THREE.DoubleSide} />
    </mesh>)}
  </group>;
}

function makePanelTexture(project, index) {
  const canvas = document.createElement('canvas');
  canvas.width = 800; canvas.height = 500;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createLinearGradient(0, 0, 800, 500);
  gradient.addColorStop(0, '#1e304b'); gradient.addColorStop(1, '#0a1121');
  ctx.fillStyle = gradient; ctx.fillRect(0, 0, 800, 500);
  ctx.strokeStyle = project.color; ctx.lineWidth = 4; ctx.strokeRect(3, 3, 794, 494);
  ctx.fillStyle = '#ffffff20'; ctx.fillRect(0, 66, 800, 2);
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.arc(25+i*19, 34, 5, 0, Math.PI*2); ctx.fillStyle = project.color; ctx.fill();
  }
  ctx.font = 'bold 23px Arial'; ctx.fillStyle = '#edf5ff'; ctx.fillText(project.label, 100, 42);
  ctx.fillStyle = '#ffffff0d'; ctx.fillRect(20, 88, 142, 390);
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = project.color; ctx.globalAlpha = i ? .4 : 1; ctx.fillRect(34, 108+i*43, 14, 14);
    ctx.fillStyle = '#b7c9df'; ctx.fillRect(58, 112+i*43, 75-i*4, 5);
  }
  ctx.globalAlpha = 1; ctx.fillStyle = '#eff7ff'; ctx.font = 'bold 25px Arial';
  ctx.fillText(['Reconciliation overview','Queue activity','Service overview','Meeting intelligence','Campus overview'][index], 185, 120);
  for (let i = 0; i < 3; i++) {
    const x = 185+i*197;
    ctx.fillStyle = '#ffffff12'; ctx.fillRect(x, 142, 180, 75);
    ctx.fillStyle = '#aebbd0'; ctx.fillRect(x+14, 157, 65, 5);
    ctx.fillStyle = project.color; ctx.fillRect(x+14, 177, 82+i*15, 18);
  }
  ctx.fillStyle = '#ffffff0b'; ctx.fillRect(185, 238, 576, 230);
  const heights = [48, 85, 61, 125, 95, 155, 118, 170];
  heights.forEach((h, i) => {
    ctx.globalAlpha = .5+i*.07; ctx.fillStyle = project.color;
    ctx.fillRect(208+i*66, 445-h, 38, h);
  });
  ctx.globalAlpha = 1;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function ProjectPanel({ project, index }) {
  const compact = useThree(state => state.size.width / state.size.height < 1.25);
  const texture = useMemo(() => makePanelTexture(project, index), [project, index]);
  useEffect(() => () => texture.dispose(), [texture]);
  const x = compact ? .7 : 2.3;
  const z = [-5, -13, -21, -29, -38][index];
  return <mesh position={[x, 1.05, z]} rotation={[0, -x*.045, 0]}>
    <planeGeometry args={compact ? [1.9, 1.19] : [4.8, 3]} />
    <meshBasicMaterial map={texture} side={THREE.DoubleSide} toneMapped={false} />
  </mesh>;
}

function JourneyRig({ progress }) {
  const traveler = useRef();
  const compact = useThree(state => state.size.width / state.size.height < 1.25);
  useFrame(({ camera, pointer }, delta) => {
    const p = progress.current;
    const z = journeyDepth(p);
    const x = routeX(p);
    const targetX = x * .18 + (reducedMotion() ? 0 : pointer.x * .12);
    camera.position.x = THREE.MathUtils.damp(camera.position.x, targetX, 7, delta);
    camera.position.y = 1.5;
    camera.position.z = z;
    camera.lookAt(x * .18, .05, z - 6);
    if (traveler.current) {
      traveler.current.position.set(compact ? x * .38 : x, 0, z - 6 - p * .4);
      traveler.current.rotation.y = Math.cos(p*Math.PI*4) * .55;
    }
  });
  return <group ref={traveler} position={[0, 0, 0]}>
    <Platform />
    <group scale={.48} rotation={[0, 0, Math.PI]}>
      <Suspense fallback={null}><Astronaut scale={.38} position={[0, -1, 0]} danceProgress={progress} /></Suspense>
    </group>
  </group>;
}

const stars = Array.from({ length: 100 }, (_, i) => ({
  left: `${(i * 73.137) % 100}%`, top: `${(i * 37.719) % 100}%`,
  opacity: .2 + (i % 5) * .13, width: i % 9 === 0 ? 3 : 2,
}));

class SceneBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}

export default function Scene({ progress }) {
  return <div className="scene-art">
    <div className="stars">{stars.map((style, i) => <i key={i} style={style} />)}</div>
    <div className="scene-glyphs"><span>{'{ }'}</span><span>{'</>'}</span><span>✦</span><span>∑</span><span>[ ]</span></div>
    <SceneBoundary><Canvas camera={{ position: [0, 1.5, 6], fov: 43 }} dpr={[1, 1.6]} gl={{ alpha: true, antialias: true }}>
      <ambientLight intensity={1.5} />
      <directionalLight position={[3, 5, 4]} intensity={2.2} />
      <pointLight position={[-3, 1, 1]} intensity={18} color="#75cfff" />
      <Water />
      {projects.map((project, index) => <ProjectPanel key={project.repo} project={project} index={index} />)}
      <JourneyRig progress={progress} />
    </Canvas></SceneBoundary>
  </div>;
}

function AboutRig() {
  useFrame(({ camera }) => {
    camera.lookAt(0, .05, 0);
  });
  return <group>
    <Platform />
    <Suspense fallback={null}><AboutDancer /></Suspense>
  </group>;
}

export function AboutScene() {
  return <SceneBoundary><Canvas camera={{ position: [0, 1.5, 6], fov: 43 }} dpr={[1, 1.5]} gl={{ alpha: true, antialias: true }}>
    <ambientLight intensity={1.5} />
    <directionalLight position={[3, 5, 4]} intensity={2.2} />
    <pointLight position={[-3, 1, 1]} intensity={18} color="#75cfff" />
    <Water /><AboutRig />
  </Canvas></SceneBoundary>;
}


function JourneyTravelRig() {
  const traveler = useRef();
  const viewport = useThree(state => state.viewport);
  const materials = useMemo(() => ({ copies: new Map(), owned: new Set() }), []);
  useEffect(() => () => {
    materials.owned.forEach(material => material.dispose());
  }, [materials]);

  useFrame(({ camera, clock }) => {
    camera.lookAt(0, .05, 0);
    const group = traveler.current;
    if (!group) return;
    const reduced = reducedMotion();
    const phase = reduced ? .5 : (clock.elapsedTime / 12) % 1;
    const travel = phase * phase * (3 - 2 * phase);
    const edge = Math.min(1, phase / .10, (1 - phase) / .10);
    const fade = reduced ? 1 : edge * edge * (3 - 2 * edge);
    const scale = Math.min(.9, Math.max(.42, viewport.width / 5.6));
    const span = Math.max(.08, viewport.width / 2 - 1.4 * scale - .18);
    group.position.set((travel * 2 - 1) * span, -1.04 * (1 - scale), -.45 + travel * .9);
    group.scale.setScalar(scale);
    group.rotation.y = .7;
    group.traverse(object => {
      if (!object.material) return;
      const prepare = original => {
        if (materials.owned.has(original)) return original;
        let copy = materials.copies.get(original);
        if (!copy) {
          copy = original.clone();
          copy.transparent = true;
          copy.userData.baseOpacity = original.opacity;
          materials.copies.set(original, copy);
          materials.owned.add(copy);
        }
        return copy;
      };
      object.material = Array.isArray(object.material)
        ? object.material.map(prepare) : prepare(object.material);
      const applyFade = material => {
        material.opacity = material.userData.baseOpacity * fade;
        material.depthWrite = fade > .98;
      };
      if (Array.isArray(object.material)) object.material.forEach(applyFade);
      else applyFade(object.material);
    });
  });

  return <group ref={traveler}>
    <Platform />
    <Suspense fallback={null}><AboutDancer /></Suspense>
  </group>;
}

export function JourneyScene() {
  return <SceneBoundary><Canvas camera={{ position: [0, 1.5, 6], fov: 43 }} dpr={[1, 1.5]} gl={{ alpha: true, antialias: true }}>
    <ambientLight intensity={1.5} />
    <directionalLight position={[3, 5, 4]} intensity={2.2} />
    <pointLight position={[-3, 1, 1]} intensity={18} color="#75cfff" />
    <Water /><JourneyTravelRig />
  </Canvas></SceneBoundary>;
}
