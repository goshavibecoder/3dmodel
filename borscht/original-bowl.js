async function loadOriginalBowl(T) {
 const response=await fetch('original-bowl-red.glb?v=7');
 if(!response.ok) throw Error('Bowl asset unavailable');
 const raw=await response.arrayBuffer(), jsonSize=new DataView(raw).getUint32(12,true);
 const model=JSON.parse(new TextDecoder().decode(new Uint8Array(raw,20,jsonSize)));
 const primitive=model.meshes[0].primitives[0];
 function attribute(i,Type,width){
  const a=model.accessors[i],v=model.bufferViews[a.bufferView];
  const offset=28+jsonSize+(v.byteOffset||0)+(a.byteOffset||0);
  return new T.BufferAttribute(new Type(raw,offset,a.count*width),width);
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',attribute(primitive.attributes.POSITION,Float32Array,3));
 geometry.setAttribute('color',attribute(primitive.attributes.COLOR_0,Float32Array,3));
 geometry.setIndex(attribute(primitive.indices,Uint32Array,1));
 geometry.applyMatrix4(new T.Matrix4().fromArray(model.nodes[1].matrix));
 geometry.translate(-258.8,0,6.7);
 geometry.scale(1/26,1/26,1/26);
 geometry.computeVertexNormals();
 // The supplied bowl has concentric rings on its inside and an octagonal exterior.
 const rings=new Map(), pos=geometry.attributes.position;
 for(let i=0;i<pos.count;i++){
  const y=pos.getY(i),r=Math.hypot(pos.getX(i),pos.getZ(i));
  if(y>.01 && r<3.8) rings.set(Math.round(y*1e4),[r,y]);
 }
 const profile=Array.from(rings.values()).sort((a,b)=>a[0]-b[0]);
 const rim=profile[profile.length-1][1];
 function floorAt(x,z){
  const r=Math.hypot(x,z);
  let lo=0,hi=profile.length;
  while(lo<hi){const mid=(lo+hi)>>1;if(profile[mid][0]<r)lo=mid+1;else hi=mid;}
  if(!lo)return profile[0][1];
  if(lo===profile.length){
   const angle=Math.atan2(z,x), sector=Math.PI/4;
   const edge=4.28846*Math.cos(sector/2)/Math.cos(((angle%sector+sector)%sector)-sector/2);
   return r<=edge?rim:0;
  }
  const [r0,y0]=profile[lo-1],[r1,y1]=profile[lo];
  return y0+(y1-y0)*(r-r0)/(r1-r0);
 }
 return {geometry,floorAt};
}
