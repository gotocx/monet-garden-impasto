// Canopy shadows are evaluated in world space, from the same grove and willow
// plantings used by the garden. No shadow-map sampler is involved.
export const sunlight=`
float crown(vec2 p,vec2 at,vec2 radii){
 vec2 d=(p-at)/radii;
 float noise=.10*sin(p.x*2.8+p.y*.7)+.12*cos(p.y*2.4-p.x*.9)+.065*sin(p.x*5.8+p.y*4.3);
 return 1.-smoothstep(.67,1.09,dot(d,d)+noise);}
float shadeAt(vec3 p){
 vec2 q=p.xz+vec2(-.34,.24)*p.y;
 float shade=0.;
 shade=max(shade,crown(q,vec2(32.,1.),vec2(5.8,4.5)));
 shade=max(shade,crown(q,vec2(39.,5.4),vec2(5.2,4.7)));
 shade=max(shade,crown(q,vec2(25.4,3.5),vec2(4.8,4.2)));
 shade=max(shade,crown(q,vec2(25.,-6.4),vec2(5.7,4.4)));
 shade=max(shade,crown(q,vec2(44.,12.),vec2(4.8,3.9)));
 shade=max(shade,crown(q,vec2(22.3,20.),vec2(4.9,4.4)));
 shade=max(shade,crown(q,vec2(-13.3,13.1),vec2(5.3,4.7)));
 shade=max(shade,crown(q,vec2(14.4,20.4),vec2(5.9,4.8)));
 shade=max(shade,crown(q,vec2(-13.1,-23.7),vec2(5.6,4.4)));
 shade=max(shade,crown(q,vec2(19.,-25.6),vec2(4.6,4.2)));
 vec2 orch=q-vec2(-30.,5.7);float fruit=(1.-smoothstep(.62,1.18,dot(orch/vec2(12.,12.),orch/vec2(12.,12.))));
 shade=max(shade,fruit*smoothstep(-.66,.40,sin(q.x*.81)+cos(q.y*.69+q.x*.31)));
 float flecks=.5+.20*sin(q.x*3.+q.y*1.5+sin(q.y*4.1))+.17*cos(q.y*2.8-q.x*.6)+.12*cos(q.x*4.3-q.y*3.9);
 return shade*(.29+.71*smoothstep(.21,.72,flecks))*(1.-smoothstep(1.6,6.2,p.y));
}
vec3 sunPaint(vec3 c,vec3 p){float s=shadeAt(p);
 return mix(c*vec3(1.045,1.015,.975),c*vec3(.53,.61,.79)+vec3(.047,.024,.069),s*.90);}
`;