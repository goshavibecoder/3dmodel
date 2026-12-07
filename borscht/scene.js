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
function ell(parent,color,x,y,z,a,b,c){
 const m=mesh(parent,new T.SphereGeometry(1,30,18),color,x,y,z);m.scale.set(a,b,c);return m;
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
for(const [x,z,rot] of [[-1.38,-.67,-.67],[1.56,.47,1.26]]){
 const g=item(x,surface+.15,z,rot),root=new T.Group();g.add(root);root.rotation.z=1.34;
 cylinder(root,0xef711d,.40,.018,1.72,0,0,0);
 for(let i=0;i<3;i++){const h=new T.Group();root.add(h);h.position.y=.85;h.rotation.z=(i-1)*.39;h.rotation.x=(1-i)*.22;ell(h,0x50762d,0,.19,0,.075,.32,.085);}
}
for(const [x,z,r] of [[.83,-1.28,.12],[-.64,1.62,.28]]){
 const g=item(x,surface+.11,z);g.rotation.z=r;
 cylinder(g,0xec6b23,.47,.47,.23,0,0,0);cylinder(g,0xffa444,.25,.25,.012,0,.12,0);
}
for(const [x,z,r] of [[-2.15,.74,.45],[.30,-.28,-.52],[1.14,1.76,.22]]){
 const g=item(x,surface+.16,z,r);const m=mesh(g,new T.CylinderGeometry(.56,.66,.55,4),0xf6cd80);m.scale.z=.77;m.rotation.z=.16;
}
for(const [x,z,r] of [[-.34,-1.9,.36],[1.98,-1.1,-.7],[-1.35,1.60,.7]]){
 const g=item(x,surface+.13,z,r);const m=mesh(g,new T.BoxGeometry(.96,.33,.34),0xa52e50);m.rotation.z=.12;
}
for(const [x,z] of [[-.45,.67],[.27,2.50],[-2.40,-.51]]){
 const g=item(x,surface+.10,z);ell(g,0x77aa46,0,0,0,.25,.24,.25);
}
for(const [x,z,r] of [[.16,-.96,.8],[1.94,1.22,.23],[-1.82,-1.62,-.8]]){
 const g=item(x,surface+.12,z,r);for(let i=-1;i<=1;i++){const leaf=ell(g,0x507e38,i*.14,0,.02,.11,.05,.32);leaf.rotation.y=i*.65;}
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
