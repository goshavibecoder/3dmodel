$fn=32;
part="frame";
hole=2.8;
module seat(z){translate([0,0,z])difference(){union(){difference(){cube([40,40,4]);translate([4,4,-1])cube([32,32,6]);}for(x=[0,29],y=[0,29])translate([x,y,0])cube([11,11,4]);}for(x=[7,33],y=[7,33])translate([x,y,-1])cylinder(h=6,d=hole);}}
module frame(){union(){seat(0);seat(56);for(x=[0,36],y=[0,36])translate([x,y,0])cube([4,4,60]);}}
module pad(){cylinder(h=3,r=3.35);}
module rod(k){
 length=k==1?26:26*sqrt(2);
 rise=k==0?0:49;
 difference(){union(){pad();translate([length,0,rise])pad();
 hull(){translate([2.0,-1.2,0.35])cube([1,2.4,2.3]);translate([length-3,-1.2,rise+0.35])cube([1,2.4,2.3]);}}
 for(a=[[0,0],[length,rise]])translate([a[0],0,a[1]-1])cylinder(h=5,d=hole);}
}
module pin(){for(h=[2.6,5.6])translate([0,0,h]){cylinder(h=.52,d1=2.55,d2=2.86);translate([0,0,.52])cylinder(h=.52,d1=2.86,d2=2.55);}cylinder(h=1.4,d=4.9);translate([0,0,1.39])cylinder(h=6.21,d=2.55);translate([0,0,7.59])cylinder(h=.61,d1=2.55,d2=2.15);}
if(part=="frame")frame();
if(part=="base")rod(0);
if(part=="side")rod(1);
if(part=="space")rod(2);
if(part=="pin")pin();
