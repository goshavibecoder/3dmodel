// Dimensions are in millimetres for both the web viewer and the STL files.
function ingredientGeometry(T, name) {
 const profile = points => new T.LatheGeometry(points.map(([r,y])=>new T.Vector2(r,y)),64);
 function arc(radius, center, start, end) {
  return Array.from({length:25},(_,i)=>{
   const a=start+(end-start)*i/24;
   return [Math.abs(Math.cos(a))<1e-10 ? 0 : radius*Math.cos(a), center+radius*Math.sin(a)];
  });
 }
 switch(name) {
  case 'onion':
   return profile([[0,0],...arc(12,0,0,Math.PI/2)]);
  case 'carrot':
   return new T.ConeGeometry(10*Math.SQRT2,32,4).rotateY(Math.PI/4);
  case 'beet':
   return profile([[0,-14],[10,0],[10,16],[0,16]]);
  case 'potato':
   return profile([...arc(10,-8,-Math.PI/2,0),...arc(10,8,0,Math.PI/2)]);
  case 'salo':
   return new T.BoxGeometry(24,10,14);
 }
}
