import { engrave } from "./book-engraving.js";
const TAU=Math.PI*2;

// Indexed strips allow hundreds of connected wires, petals and brackets to
// share a single vertex-coloured draw and one depth submission.
function relief(T) {
  const pos=[], rgb=[], uv=[], ix=[], col=new T.Color();
  function strip(n,sample) {
    for(let i=0;i<=n;i++) for(let e=0;e<2;e++){
      const [x,y,z,tint,u=i/n,v=e]=sample(i/n,e,i);
      const k=pos.length/3;
      pos.push(x,y,z);uv.push(u,v);
      col.setHex(tint);
      rgb.push(col.r,col.g,col.b);
      if(i && e) ix.push(k-3,k-1,k,k-3,k,k-2);
    }
  }
  function tube(curve,r,tint,segments=10,sides=5){
    const frame=curve.computeFrenetFrames(segments,false);
    const points=curve.getSpacedPoints(segments);
    for(let j=0;j<sides;j++) strip(segments,(t,e,i)=>{
      const a=TAU*(j+e)/sides, radius=typeof r==="function"?r(t):r;
      const p=points[i].clone().addScaledVector(frame.normals[i],radius*Math.cos(a))
        .addScaledVector(frame.binormals[i],radius*Math.sin(a));
      return [p.x,p.y,p.z,tint];
    });
  }
  function line(p,q,r,c){
    tube(new T.LineCurve3(new T.Vector3(...p),new T.Vector3(...q)),r,c,1,5);
  }
  function mesh(name,params={}){
    const g=new T.BufferGeometry();
    for(const [key,list,size] of [["position",pos,3],["color",rgb,3],["uv",uv,2]])
      g.setAttribute(key,new T.Float32BufferAttribute(list,size));
    g.setIndex(ix);
    g.computeVertexNormals();
    const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,
      roughness:.63,metalness:.06,envMapIntensity:.56,...params}));
    m.name=name;
    m.castShadow=m.receiveShadow=true;
    return m;
  }
  return {strip,line,tube,mesh};
}

// U follows the entire perimeter. V travels from the aperture out to the rail.
// The rolled edge cross-section uses the same registration on both faces.
export function register(T,volume,i,plate,clock) {
  const frame=relief(T), floral=volume===1;
  const tint=floral ? [0xdab166,0x241c18,0xbfa06a][i] :
    [0x142436,0x2a241e,0x0d1a29,0x8f6632,0x1b2d3e][i];
  function point(t,r,z,c) {
    const a=TAU*t, x=Math.cos(a), y=Math.sin(a);
    const f=1/Math.max(.001,Math.abs(x),Math.abs(y));
    let px,py;
    if(floral){
      const oct=Math.min(f,1.414214/(Math.abs(x)+Math.abs(y)));
      const radius=(.761-i*.046+.009*Math.cos(24*a))*(1-r)*oct+(.833-i*.038)*r*f;
      px=x*radius;py=1.12+y*radius;
    }else{
      const b=.79-i*.027, w=1.25-i*.045;
      const rise=y>0?Math.min(f,1/Math.sqrt(x*x*.66+y*y*.86)):f;
      px=x*((1-r)*b*rise+r*w*f);
      py=1.12+y*((1-r)*b*rise+r*(1.11-i*.042)*rise);
    }
    return [px,py,z,c,t,r];
  }
  const profile=[[0,-.005],[0,.005],[.018,.009],[.97,.009],[1,.005],[1,-.005],[.97,-.009],[.018,-.009],[0,-.005]];
  for(let j=1;j<profile.length;j++) frame.strip(160,(t,e)=>{
    const [r,z]=profile[j-1+e];
    return point(t,r,z,j===3||j===7?tint:0xf0ca7e);
  });
  const m=frame.mesh(floral?"Astrolabe octagon":"Escapement arch",{roughness:.42,metalness:.32});
  if(!floral) m.material.onBeforeCompile=shader=>{
    shader.uniforms.escapement=clock;
    shader.fragmentShader="uniform vec3 escapement;\n"+shader.fragmentShader.replace("#include <output_fragment>",`
      float tick=fract(vUv.x*144.);
      float vernier=1.-smoothstep(.015,.105,abs(tick-.5));
      float minute=step(.84,vUv.y);
      float edge=1.-smoothstep(.002,.018,min(abs(vUv.y-.842),abs(vUv.y-.1)));
      outgoingLight*=.55+.38*minute;
      outgoingLight+=vec3(.74,.52,.20)*(minute*vernier+.87*edge);
      float channel=step(2.35,escapement.y);
      float lane=abs(vUv.y-mix(.30,.69,channel));
      float travel=fract(vUv.x*4.-escapement.x*.42);
      vec3 dye=mix(vec3(.84,.10,.04),vec3(.10,.62,.46),channel);
      outgoingLight+=dye*max(0.,1.-lane*3.)*(.04+.55*pow(travel,5.));
      #include <output_fragment>`);
  };
  return engrave(T,m,plate);
}

// Precision stepped brass & pine-ink optical vernier shutter ring for Vol 4 aperture.
export function lotus(T,index,radius) {
  const f=relief(T);
  const blades=24;
  for(let k=0;k<blades;k++){
    const a=k*TAU/blades;
    const cardinal=k%6===0;
    const innerR=radius*.915, outerR=radius*1.045;
    const bladeTint=cardinal ? 0x9e281b : (k%2 ? 0x2a2420 : 0xd5a858);
    // Angled shutter vane & stepped vernier tick
    f.strip(4,(t,e)=>{
      const w=(e-.5)*(cardinal?.042:.030)*(1-.32*t);
      const q=a+t*.085+w;
      const r=outerR-(outerR-innerR)*t;
      return [r*Math.cos(q),r*Math.sin(q),.009+.015*Math.sin(Math.PI*t)+t*.006,bladeTint];
    });
    // Fine raised brushed-brass vernier rib along vane spine
    f.strip(4,(t,e)=>{
      const q=a+t*.085+.004*e;
      const r=outerR-(outerR-innerR)*t;
      return [r*Math.cos(q),r*Math.sin(q),.026*Math.sin(Math.PI*t)+.014,0xefd088];
    });
  }
  // Outer turned brass bezel + inner pine-ink collar
  f.strip(144,(u,e)=>[(radius*1.04+.014*e)*Math.cos(TAU*u),(radius*1.04+.014*e)*Math.sin(TAU*u),.007,0xc89948]);
  f.strip(144,(u,e)=>[(radius*.995+.010*e)*Math.cos(TAU*u),(radius*.995+.010*e)*Math.sin(TAU*u),.012,0x231e1b]);
  return f.mesh("Vernier aperture ring "+index,{metalness:.46,roughness:.32});
}

// Sculpted architectural brass & obsidian drafting caliper arches framing Vol 4 flanks.
export function blossomBough(T,side) {
  const f=relief(T);
  const p=(x,y,z)=>new T.Vector3(side*x,y,z);
  const outerArc=new T.CubicBezierCurve3(p(.97,.10,.010),p(.84,.48,.055),p(.92,.96,.048),p(.54,1.34,.020));
  const innerArc=new T.CubicBezierCurve3(p(.87,.12,.008),p(.76,.50,.042),p(.83,.94,.038),p(.47,1.26,.016));
  f.tube(outerArc,t=>.014-.005*t,0xc99a48,28,6);
  f.tube(innerArc,t=>.009-.003*t,0x27211d,24,6);
  // Precision horizontal vernier cross-ties, sighting diamonds & restrained cinnabar index pins
  for(let j=0;j<9;j++){
    const t=.10+j*.102;
    const o=outerArc.getPoint(t), inn=innerArc.getPoint(t);
    f.line(o.toArray(),inn.toArray(),.0045,j%3===0?0xead086:0x8e6b36);
    const major=j===2 || j===6;
    const r=major?.026:.015;
    const col=major?0x9e281b:0xd8ae5c;
    // Stepped square registration stud at arc vertex
    for(let k=0;k<4;k++){
      const a0=k*Math.PI/2+Math.PI/4, a1=(k+1)*Math.PI/2+Math.PI/4;
      f.line([o.x+r*Math.cos(a0),o.y+r*Math.sin(a0),o.z+.006],
             [o.x+r*Math.cos(a1),o.y+r*Math.sin(a1),o.z+.006],major?.0045:.003,col);
    }
    if(major){
      f.line(o.toArray(),[o.x,o.y,o.z+.024],.005,0xeec97a);
    }
  }
  return f.mesh("Drafting caliper arch",{roughness:.36,metalness:.58});
}

export function brackets(T,w,d,h,tower) {
  const f=relief(T), n=tower?8:4;
  const point=(i,y,r=1)=>{
    const angle=(i+.5)*TAU/n;
    return [Math.sin(angle)*w*.5*r/Math.cos(Math.PI/n),y,Math.cos(angle)*d*.5*r/Math.cos(Math.PI/n)];
  };
  for(let i=0;i<n;i++){
    f.line(point(i,0),point(i,h),tower?.006:.011,tower?0x5c2618:0x3e241a);
    for(const q of tower?[.18,.38,.58,.78,.98]:[1]){
      const y=h*q;
      f.line(point(i,y-.048),point(i,y,1.45),.007,0x8a5828);
      f.line(point(i,y-.022,.96),point(i,y-.022,1.36),.005,0xdcb15c);
      f.line(point(i,y,1.32),point(i+1,y,1.32),.004,0xe8c474);
      if(tower){
        f.line(point(i,y-.085,1.11),point(i+1,y-.085,1.11),.004,0xb87832);
        f.line(point(i,y-.135),point(i+1,y-.085),.0035,0xd8a650);
        f.line(point(i+1,y-.135),point(i,y-.085),.0035,0xd8a650);
      }
    }
  }
  return f.mesh("Bronze walnut posts and dougong",{metalness:.42,roughness:.32});
}

export function furniture(T,width,height,y) {
  const f=relief(T);
  for(const sx of [-1,1]) for(const sz of [-1,1]){
    const at=(u,v,lift=0)=>[sx>0?width-u:u,y+lift,sz*(height*.5-v)];
    for(const r of [.104,.138,.186]){
      f.strip(24,(t,e)=>{
        const a=t*Math.PI/2,dist=r+e*.008;
        return [...at(.065+dist*Math.sin(a),.065+dist*Math.cos(a),.002*e),0xe2ac4c];
      });
    }
    for(let i=0;i<8;i++){
      const a=i*Math.PI/14;
      f.line(at(.065+.103*Math.sin(a),.065+.103*Math.cos(a)),at(.065+.191*Math.sin(a),.065+.191*Math.cos(a)),.003,0xd5a052);
    }
    for(const flip of [true,false]) f.line(at(.065,.065),at(flip?.28:.065,flip?.065:.28),.006,0xe4ba62);
  }
  return f.mesh("Pierced quarter fans",{metalness:.92,roughness:.19,envMapIntensity:1.55});
}