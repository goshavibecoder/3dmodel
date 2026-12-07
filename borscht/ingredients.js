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
   return profile([[0,0],...arc(20,0,0,Math.PI/2)]).scale(1,23/20,1);
  case 'carrot':
   return new T.ConeGeometry(20*Math.SQRT2,70,4).rotateY(Math.PI/4);
  case 'beet':
   return profile([[0,-25],[30,0],[30,30],[0,30]]);
  case 'potato':
   return profile([...arc(20,-15,-Math.PI/2,0),...arc(20,15,0,Math.PI/2)]);
  case 'salo':
   return new T.BoxGeometry(45,15,20);
 }
}
