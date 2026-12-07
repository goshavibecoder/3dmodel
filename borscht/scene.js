(async()=>{
const T=THREE, canvas=document.querySelector('canvas'), renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
const scene=new T.Scene(), camera=new T.PerspectiveCamera(36,1,.1,140);
const dish=new T.Group(), movable=[], initial=new Map();scene.add(dish);
scene.add(new T.HemisphereLight(0xfff5e4,0xffdbca,2.1));
const lamp=new T.DirectionalLight(0xfff9ed,2.6);lamp.position.set(-5,10,5);scene.add(lamp);
function mesh(parent,geometry,color,x=0,y=0,z=0,roughness=.55){
 const m=new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness}));m.position.set(x,y,z);parent.add(m);return m;
}
function cylinder(parent,color,rt,rb,h,x,y,z,n=48){
 return mesh(parent,new T.CylinderGeometry(rt,rb,h,n),color,x,y,z);
}
function item(x,y,z,rot=0){
 const g=new T.Group();dish.add(g);g.position.set(x,y,z);g.rotation.y=rot;movable.push(g);initial.set(g,g.position.clone());return g;
}
const raw=await (await fetch('bowl.bin')).arrayBuffer(), count=new DataView(raw).getUint32(0,true);
const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(new Float32Array(raw,4,count*3),3));geo.setIndex(new T.BufferAttribute(new Uint16Array(raw,4+count*12),1));geo.computeVertexNormals();
const bowl=mesh(dish,geo,0xf2e5cb);bowl.material.side=T.DoubleSide;
const surface=3.72;
cylinder(dish,0x991d32,3.68,3.60,.14,0,surface-.07,0,112).material.roughness=.24;
// One scene unit represents 2 cm.
for (const [x,z,angle] of [[-1.42,-.80,-.60],[1.45,.56,1.12]]) {
 const carrot=item(x,surface+.38,z,angle);
 const axis=new T.Group();
 carrot.add(axis);
 axis.rotation.z=Math.PI/2;
 const radius=.5, cylinderHeight=1, coneHeight=1;
 cylinder(axis,0xf78326,radius,radius,cylinderHeight,0,-cylinderHeight/2,0,64);
 mesh(axis,new T.ConeGeometry(radius,coneHeight,64),0xe76216,0,coneHeight/2,0);
}
for (const [x,z,tilt] of [[-2.10,.94,1.8],[.15,-.25,.30],[.77,1.85,1.05]]) {
 const potato=item(x,surface+.14,z);
 potato.rotation.x=-tilt;
 const radius=.5;
 mesh(potato,new T.SphereGeometry(radius,64,32,0,2*Math.PI,0,Math.PI/2),0xf0c670);
 const cut=mesh(potato,new T.CircleGeometry(radius,64),0xffdf95);
 cut.rotation.x=Math.PI/2;
}
for (const [x,z,angle] of [[-.24,-2.15,.30],[1.90,-1.29,-.5],[-1.14,1.86,.55]]) {
 const beet=item(x,surface+.15,z,angle);
 mesh(beet,new T.BoxGeometry(1,.5,.5),0xa82549);
}
for (const [x,z] of [[-.64,.82],[.04,2.60],[-2.57,-.45],[.80,-1.53]]) {
 const pea=item(x,surface+.15,z);
 mesh(pea,new T.SphereGeometry(.25,32,20),0x76a943);
}
const picks=new T.Raycaster(),pointer=new T.Vector2(),plane=new T.Plane(new T.Vector3(0,1,0),0),hit=new T.Vector3(),offset=new T.Vector3(), touches=new Map();
let yaw=.25,pitch=.80,zoom=1,active=null,mode='drag',distance=0;
function render(){
 const w=canvas.clientWidth,h=canvas.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
 const radius=zoom*Math.max(15.7,15.3/camera.aspect);
 camera.position.set(radius*Math.sin(yaw)*Math.cos(pitch),2.2+radius*Math.sin(pitch),radius*Math.cos(yaw)*Math.cos(pitch));camera.lookAt(0,2.2,0);renderer.render(scene,camera);
}
function ray(e){const b=canvas.getBoundingClientRect();pointer.set(2*(e.clientX-b.left)/b.width-1,1-2*(e.clientY-b.top)/b.height);picks.setFromCamera(pointer,camera);}
function gap(){const [a,b]=touches.values();return Math.hypot(a.x-b.x,a.y-b.y);}
function setMode(m){mode=m;for(const id of ['drag','orbit'])document.getElementById(id).setAttribute('aria-pressed',id===m);}
for(const id of ['drag','orbit'])document.getElementById(id).onclick=()=>setMode(id);
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,{x:e.clientX,y:e.clientY});active=null;
 if(touches.size===2){distance=gap();return;}
 if(mode!=='drag'||touches.size!==1)return;
 ray(e);const first=picks.intersectObjects(dish.children,true)[0];if(!first)return;
 let o=first.object;while(o.parent!==dish)o=o.parent;
 active=movable.includes(o)?o:dish;plane.constant=-first.point.y;
 active.getWorldPosition(offset).sub(first.point);
};
canvas.onpointermove=e=>{
 const prev=touches.get(e.pointerId);if(!prev)return;touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(touches.size===2){const now=gap();if(distance&&now)zoom=T.MathUtils.clamp(zoom*distance/now,.55,2.4);distance=now;}
 else if(active){ray(e);if(picks.ray.intersectPlane(plane,hit)){hit.add(offset);if(active!==dish)dish.worldToLocal(hit);active.position.x=T.MathUtils.clamp(hit.x,-7,7);active.position.z=T.MathUtils.clamp(hit.z,-7,7);}}
 else {yaw-=(e.clientX-prev.x)*.009;pitch=T.MathUtils.clamp(pitch+(e.clientY-prev.y)*.008,-1.4,1.54);}
 render();
};
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{touches.delete(e.pointerId);active=null;};
canvas.onwheel=e=>{e.preventDefault();zoom=T.MathUtils.clamp(zoom*Math.exp(e.deltaY*.001),.55,2.4);render();};
document.querySelector('#reset').onclick=()=>{dish.position.set(0,0,0);for(const [g,p] of initial)g.position.copy(p);yaw=.25;pitch=.80;zoom=1;render();};
addEventListener('resize',render);render();
})();
