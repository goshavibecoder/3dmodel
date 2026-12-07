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
function item(x,y,z,rot=0){
 const g=new T.Group();dish.add(g);g.position.set(x,y,z);g.rotation.y=rot;movable.push(g);return g;
}
const {geometry,inside,outside,rimHeight}=deepBowlGeometry(T);
const bowl=mesh(dish,geometry,0xffffff);
bowl.material.vertexColors=true;
function restOnBowl(group){
 const {x,z}=group.position;
 let height=-Infinity;
 for(const v of group.userData.vertices){
  const radiusSquared=(x+v.x)**2+(z+v.z)**2;
  let floor=0;
  if(radiusSquared<=inside**2) floor=rimHeight-Math.sqrt(inside**2-radiusSquared);
  else if(radiusSquared<=outside**2) floor=rimHeight+.11;
  height=Math.max(height,floor-v.y);
 }
 group.position.y=height;
}
// One scene unit represents 20 mm.
const ingredients=[
 ['onion',0xffeac6,[[-2.06,.90,.2,-1.6],[.30,-1.28,.5,-.50]]],
 ['carrot',0xf07924,[[-1.46,-.83,-.68,1.48],[1.57,.70,.96,1.45]]],
 ['beet',0xb82e50,[[1.98,-1.13,.80,1.25],[-.42,1.97,-.70,1.32]]],
 ['potato',0xf0c878,[[.00,.22,.58,1.55],[-2.10,-1.78,1.12,1.42]]],
 ['salo',0xffd9c6,[[.85,2.28,.65,.12],[-.22,-2.37,-.52,.13]]]
];
for(const [name,color,placements] of ingredients){
 const geometry=ingredientGeometry(T,name);
 geometry.scale(.05,.05,.05);
 for(const [x,z,yaw,tilt] of placements){
  const g=item(x,0,z,yaw);
  const food=mesh(g,geometry,color);
  food.rotation.x=tilt;
  const vertices=geometry.attributes.position;
  g.userData.vertices=Array.from({length:vertices.count},(_,i)=>
   new T.Vector3().fromBufferAttribute(vertices,i).applyQuaternion(food.quaternion).applyQuaternion(g.quaternion));
  restOnBowl(g);
  initial.set(g,g.position.clone());
 }
}
const picks=new T.Raycaster(),pointer=new T.Vector2(),plane=new T.Plane(new T.Vector3(0,1,0),0),hit=new T.Vector3(),offset=new T.Vector3(), touches=new Map();
let yaw=.25,pitch=1.03,zoom=1,active=null,mode='drag',distance=0;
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
 else if(active){ray(e);if(picks.ray.intersectPlane(plane,hit)){hit.add(offset);if(active!==dish)dish.worldToLocal(hit);active.position.x=T.MathUtils.clamp(hit.x,-7,7);active.position.z=T.MathUtils.clamp(hit.z,-7,7);if(active!==dish)restOnBowl(active);}}
 else {yaw-=(e.clientX-prev.x)*.009;pitch=T.MathUtils.clamp(pitch+(e.clientY-prev.y)*.008,-1.4,1.54);}
 render();
};
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{touches.delete(e.pointerId);active=null;};
canvas.onwheel=e=>{e.preventDefault();zoom=T.MathUtils.clamp(zoom*Math.exp(e.deltaY*.001),.55,2.4);render();};
document.querySelector('#reset').onclick=()=>{dish.position.set(0,0,0);for(const [g,p] of initial)g.position.copy(p);yaw=.25;pitch=1.03;zoom=1;render();};
addEventListener('resize',render);render();
})();
