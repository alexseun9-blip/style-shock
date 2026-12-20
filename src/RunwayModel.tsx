import { useEffect, useRef } from 'react'
import * as THREE from 'three'

type Person={id:string;name:string;skin:string;hair:string;shape:string}
type Props={character:Person;topColour:string;bottomColour:string;shoeColour:string;accessory:string}

export default function RunwayModel({character,topColour,bottomColour,shoeColour,accessory}:Props){
 const host=useRef<HTMLDivElement>(null)
 const rig=useRef<THREE.Group|null>(null)
 const materials=useRef<{top:THREE.MeshStandardMaterial;bottom:THREE.MeshStandardMaterial;shoes:THREE.MeshStandardMaterial}|null>(null)
 useEffect(()=>{
  const root=host.current;if(!root)return
  const scene=new THREE.Scene();scene.background=null
  const camera=new THREE.PerspectiveCamera(32,1,.1,100);camera.position.set(0,2.15,8.8);camera.lookAt(0,1.95,0)
  const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});const mobile=window.matchMedia('(max-width: 760px)').matches;renderer.setPixelRatio(Math.min(window.devicePixelRatio,mobile?2:2.25));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;root.appendChild(renderer.domElement)
  scene.add(new THREE.HemisphereLight(0xffe8f2,0x261426,2))
  const key=new THREE.DirectionalLight(0xffe0ee,3.1);key.position.set(-3,6,5);scene.add(key)
  const rim=new THREE.PointLight(0xf04b9d,22,12);rim.position.set(2,3, -2);scene.add(rim)
  const fill=new THREE.PointLight(0x9dbdff,8,10);fill.position.set(-3,2,3);scene.add(fill)
  const shape=character.shape
  const width=shape==='plus'?1.18:shape==='curvy'?1.08:shape==='athletic'?1.02:shape==='petite'?.88:1
  const height=shape==='tall'?1.08:shape==='petite'?.94:1
  const group=new THREE.Group();group.scale.y=height;scene.add(group);rig.current=group
  const mat=(colour:string,roughness=.62)=>new THREE.MeshStandardMaterial({color:colour,roughness,metalness:.02})
  const skin=mat(character.skin),hair=mat(character.hair,.42),top=mat(topColour,.36),bottom=mat(bottomColour,.48),shoes=mat(shoeColour,.3),gold=mat('#d8b36a',.25),white=mat('#f7e8e8')
  materials.current={top,bottom,shoes}
  const sphere=(parent:THREE.Object3D,m:THREE.Material,pos:[number,number,number],scale:[number,number,number])=>{const o=new THREE.Mesh(new THREE.SphereGeometry(1,32,24),m);o.position.set(...pos);o.scale.set(...scale);o.castShadow=true;parent.add(o);return o}
  const cylinder=(parent:THREE.Object3D,m:THREE.Material,a:[number,number,number],b:[number,number,number],r1:number,r2:number)=>{const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),dir=end.clone().sub(start);const o=new THREE.Mesh(new THREE.CylinderGeometry(r2,r1,dir.length(),24),m);o.position.copy(start.add(end).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());o.castShadow=true;parent.add(o);return o}
  const body=sphere(group,skin,[0,2.04,0],[.43*width,.58,.25])
  body.scale.x=.43*width
  cylinder(group,skin,[0,2.42,0],[0,2.68,0],.13,.12)
  sphere(group,skin,[0,2.99,0],[.34,.43,.3])
  // Facial features face toward the camera.
  const eye=mat('#24151b',.25),lip=mat('#8e4350',.4)
  sphere(group,eye,[-.125,3.04,.278],[.035,.018,.014]);sphere(group,eye,[.125,3.04,.278],[.035,.018,.014])
  sphere(group,lip,[0,2.86,.29],[.055,.018,.014])
  // Sculpted bob hairstyle with crown and side panels.
  sphere(group,hair,[0,3.16,-.015],[.355,.37,.32])
  sphere(group,hair,[0,3.36,-.01],[.34,.2,.3])
  sphere(group,hair,[-.29,3.02,-.005],[.105,.32,.24]);sphere(group,hair,[.29,3.02,-.005],[.105,.32,.24])
  // Neckline, fitted top, waist and trousers.
  sphere(group,top,[0,2.08,.015],[.445*width,.47,.265])
  sphere(group,bottom,[0,1.48,0],[.42*width,.3,.27])
  cylinder(group,bottom,[-.2*width,1.42,0],[-.23*width,.48,0],.19,.14)
  cylinder(group,bottom,[.2*width,1.42,0],[.23*width,.48,0],.19,.14)
  // Arms are articulated as tapered segments; hands remain visible.
  for(const side of [-1,1]){
   const shoulder:[number,number,number]=[side*.43*width,2.32,0]
   const elbow:[number,number,number]=[side*.59*width,1.78,.015]
   const wrist:[number,number,number]=[side*.56*width,1.18,.06]
   cylinder(group,skin,shoulder,elbow,.115,.085);sphere(group,skin,elbow,[.09,.09,.09]);cylinder(group,skin,elbow,wrist,.08,.055);sphere(group,skin,[side*.56*width,1.08,.07],[.07,.12,.055])
   cylinder(group,shoes,[side*.22*width,.49,.02],[side*.22*width,.16,.02],.145,.11)
   sphere(group,shoes,[side*.22*width,.12,.11],[.16,.075,.27])
  }
  // Minimal jewellery and a tiny shoulder bag add a premium fashion cue.
  for(const side of [-1,1]){const e=sphere(group,gold,[side*.34,2.93,.02],[.035,.055,.025]);e.scale.set(.035,.055,.025)}
  const bag=sphere(group,gold,[.55,1.8,.12],[.13,.16,.08])
  const floor=new THREE.Mesh(new THREE.CircleGeometry(1.7,64),new THREE.MeshBasicMaterial({color:'#241326',transparent:true,opacity:.42}));floor.rotation.x=-Math.PI/2;floor.position.y=.035;group.add(floor)
  let dragging=false,lastX=0,rotation=0
  const down=(e:PointerEvent)=>{dragging=true;lastX=e.clientX;renderer.domElement.setPointerCapture(e.pointerId)}
  const move=(e:PointerEvent)=>{if(!dragging)return;rotation+=(e.clientX-lastX)*.012;lastX=e.clientX;group.rotation.y=rotation}
  const up=()=>{dragging=false}
  renderer.domElement.addEventListener('pointerdown',down);renderer.domElement.addEventListener('pointermove',move);renderer.domElement.addEventListener('pointerup',up);renderer.domElement.addEventListener('pointercancel',up)
  const resize=()=>{const w=Math.max(root.clientWidth,1),h=Math.max(root.clientHeight,1);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
  const observer=new ResizeObserver(resize);observer.observe(root);resize()
  let frame=0;let visible=true;const draw=()=>{if(!visible)return;if(!dragging)group.rotation.y+=(rotation-group.rotation.y)*.025;renderer.render(scene,camera)};const animate=()=>{frame=requestAnimationFrame(animate);draw()};const visibility=new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting??true;if(visible)draw()});visibility.observe(root);animate()
  return()=>{cancelAnimationFrame(frame);visibility.disconnect();observer.disconnect();renderer.domElement.removeEventListener('pointerdown',down);renderer.domElement.removeEventListener('pointermove',move);renderer.domElement.removeEventListener('pointerup',up);renderer.domElement.removeEventListener('pointercancel',up);scene.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material.dispose()}});renderer.dispose();root.removeChild(renderer.domElement);rig.current=null}
 },[character.id,character.skin,character.hair,character.shape])
 useEffect(()=>{if(!materials.current)return;materials.current.top.color.set(topColour);materials.current.bottom.color.set(bottomColour);materials.current.shoes.color.set(shoeColour)},[topColour,bottomColour,shoeColour])
 return <div className="runway-model-wrap"><div className="model-drag-hint">↔ DRAG TO ROTATE</div><div className="model-accessory">{accessory}</div><div className="runway-model-canvas" ref={host}/></div>
}
