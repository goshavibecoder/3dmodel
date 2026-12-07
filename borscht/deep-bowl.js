// The inner wall is a hemisphere. The outer wall has a small flat foot.
function deepBowlGeometry(T) {
 const inside=4.06, outside=4.28, points=[new T.Vector2(0,0)];
 const footRadius=1.05, rimHeight=Math.sqrt(outside**2-footRadius**2);
 const start=Math.asin(footRadius/outside);
 for(let i=0;i<=64;i++){
  const angle=start+(Math.PI/2-start)*i/64;
  points.push(new T.Vector2(outside*Math.sin(angle),rimHeight-outside*Math.cos(angle)));
 }
 const lip=(outside-inside)/2;
 for(let i=1;i<=12;i++){
  const angle=Math.PI*i/12;
  points.push(new T.Vector2(inside+lip+lip*Math.cos(angle),rimHeight+lip*Math.sin(angle)));
 }
 for(let i=1;i<=64;i++){
  const angle=Math.PI*(1-i/64)/2;
  points.push(new T.Vector2(inside*Math.sin(angle),rimHeight-inside*Math.cos(angle)));
 }
 return {geometry:new T.LatheGeometry(points,128),inside,rimHeight};
}
