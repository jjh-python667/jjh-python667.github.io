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
  const tint=floral ? [0xe6be71,0x6c301d,0xcfa461][i] :
    [0x192f43,0x915723,0x0e2132,0xbb8745,0x283a47][i];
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
    return point(t,r,z,j===3||j===7?tint:0xffcd75);
  });
  const m=frame.mesh(floral?"Ruyi octagon":"Escapement arch",{roughness:.45,metalness:.28});
  if(!floral) m.material.onBeforeCompile=shader=>{
    shader.uniforms.escapement=clock;
    shader.fragmentShader="uniform vec3 escapement;\n"+shader.fragmentShader.replace("#include <output_fragment>",`
      float tick=fract(vUv.x*144.);
      float vernier=1.-smoothstep(.015,.105,abs(tick-.5));
      float minute=step(.84,vUv.y);
      float edge=1.-smoothstep(.002,.018,min(abs(vUv.y-.842),abs(vUv.y-.1)));
      outgoingLight*=.55+.38*minute;
      outgoingLight+=vec3(.72,.436,.13)*(minute*vernier+.87*edge);
      float channel=step(2.35,escapement.y);
      float lane=abs(vUv.y-mix(.30,.69,channel));
      float travel=fract(vUv.x*4.-escapement.x*.42);
      vec3 dye=mix(vec3(.74,.037,.01),vec3(.024,.49,.28),channel);
      outgoingLight+=dye*max(0.,1.-lane*3.)*(.04+.55*pow(travel,5.));
      #include <output_fragment>`);
  };
  return engrave(T,m,plate);
}

export function lotus(T,index,radius) {
  const f=relief(T);
  for(let k=0;k<24;k++){
    const a=k*TAU/24;
    // Each tip springs from the continuous copper hoop.
    for(let half=0;half<2;half++) f.strip(10,(t,e)=>{
      const f=half+e-1,arc=Math.sin(Math.PI*t);
      const q=a+f*.103*arc+.102*t;
      const r=radius*(1.045-.215*t);
      return [r*Math.cos(q),r*Math.sin(q),(.024+.023*(1-f*f))*arc+t*.009,
        !f ? 0xffdd82 : (index%2?0xb54423:0xe79148)];
    });
    f.strip(10,(t,e)=>{
      const q=a+.102*t;
      const r=radius*(1.045-.215*t)+.004*e;
      return [r*Math.cos(q),r*Math.sin(q),.047*Math.sin(Math.PI*t)+t*.009+.001,0xffda8b];
    });
  }
  f.strip(144,(u,e)=>[(radius+.009*e)*Math.cos(TAU*u),(radius+.009*e)*Math.sin(TAU*u),.006,0xce933d]);
  return f.mesh("Lotus iris "+index,{metalness:.18,roughness:.43});
}

export function blossomBough(T,side) {
  const f=relief(T);
  const p=(x,y,z)=>new T.Vector3(side*x,y,z);
  const stem=new T.CubicBezierCurve3(p(.98,.12,.008),p(.69,.57,.08),p(1.08,.87,.065),p(.39,1.35,.024));
  f.tube(stem,t=>.027-.022*t,0x411a10,30,7);
  for(let j=0;j<11;j++){
    const base=stem.getPoint(.15+.079*j), sign=j%2?1:-1;
    const tip=base.clone().add(p(sign*(.085+.048*Math.cos(j)),.09+.046*Math.sin(j),.078));
    f.tube(new T.QuadraticBezierCurve3(base,base.clone().add(p(sign*.12,.012,.03)),tip),t=>.008-.005*t,0x542617,7);
    const radius=.058+.035*(.5+.5*Math.cos(j*2.3));
    const tint=(j+(side>0?1:0))%3===0 ? 0xfffbe8:0xbd160e;
    for(let k=0;k<5;k++){
      const a=k*TAU/5+j;
      for(let h=0;h<2;h++) f.strip(9,(t,e)=>{
        const w=(h+e-1)*.51*Math.sin(Math.PI*t), r=radius*t;
        return [tip.x+r*Math.cos(a)-radius*w*Math.sin(a),tip.y+r*Math.sin(a)+radius*w*Math.cos(a),
          tip.z+radius*(.48*t*t+w*w*.55+.15*Math.sin(Math.PI*t)),tint];
      });
      f.line(tip.toArray(),[tip.x+.015*Math.cos(a),tip.y+.015*Math.sin(a),tip.z+.031],.003,0xf7b345);
    }
  }
  return f.mesh("Prunus in relief",{roughness:.69,metalness:.01});
}

export function brackets(T,w,d,h,tower) {
  const f=relief(T), n=tower?8:4;
  const point=(i,y,r=1)=>{
    const angle=(i+.5)*TAU/n;
    return [Math.sin(angle)*w*.5*r/Math.cos(Math.PI/n),y,Math.cos(angle)*d*.5*r/Math.cos(Math.PI/n)];
  };
  for(let i=0;i<n;i++){
    f.line(point(i,0),point(i,h),tower?.006:.011,0x882612);
    for(const q of tower?[.18,.38,.58,.78,.98]:[1]){
      const y=h*q;
      f.line(point(i,y-.048),point(i,y,1.45),.007,0xad4f1b);
      f.line(point(i,y-.022,.96),point(i,y-.022,1.36),.005,0xedb054);
      f.line(point(i,y,1.32),point(i+1,y,1.32),.004,0xf3c56c);
      if(tower){
        f.line(point(i,y-.085,1.11),point(i+1,y-.085,1.11),.004,0xc5772b);
        f.line(point(i,y-.135),point(i+1,y-.085),.0035,0xdc9b42);
        f.line(point(i+1,y-.135),point(i,y-.085),.0035,0xdc9b42);
      }
    }
  }
  return f.mesh("Vermilion posts and dougong",{metalness:.33,roughness:.33});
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