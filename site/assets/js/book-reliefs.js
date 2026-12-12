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

// Flowing spiral-scroll calligraphic brass & pine-ink aperture ring for Vol 4 (organic, non-rigid).
export function lotus(T,index,radius) {
  const f=relief(T);
  const arcs=12;
  for(let k=0;k<arcs;k++){
    const a0=k*TAU/arcs;
    const accent=k%4===0;
    const tint=accent ? 0x9e281b : (k%2 ? 0x2b241f : 0xdcb260);
    // Sweeping calligraphic comma-crescent arc hugging the circular aperture organically
    f.strip(10,(t,e)=>{
      const taper=Math.sin(Math.PI*t)**0.72;
      const ang=a0 + t*(TAU/arcs)*.96;
      const rMid=radius*(1.015 - .078*Math.sin(Math.PI*t) + .022*Math.cos(t*TAU));
      const w=(e-.5)*(accent?.026:.019)*taper;
      const r=rMid+w;
      const z=.008 + .022*taper + (e-.5)*.004;
      return [r*Math.cos(ang),r*Math.sin(ang),z,tint];
    });
    // Fine raised gilded calligraphy crest along the outer curve
    f.strip(8,(t,e)=>{
      const taper=Math.sin(Math.PI*t)**0.8;
      const ang=a0 + t*(TAU/arcs)*.92;
      const r=radius*(1.032 - .055*Math.sin(Math.PI*t)) + .004*e;
      return [r*Math.cos(ang),r*Math.sin(ang),.014+.024*taper,0xf2d38a];
    });
  }
  // Eccentric slender golden orbital wire looping gently around the aperture
  f.strip(128,(u,e)=>{
    const ang=TAU*u;
    const rx=radius*1.055 + .007*e, ry=radius*1.015 + .007*e;
    const ox=.018*(index%2?1:-1), oy=.014;
    return [ox+rx*Math.cos(ang),oy+ry*Math.sin(ang),.009+.006*Math.sin(ang*2),0xcfa04c];
  });
  return f.mesh("Flowing scroll aperture "+index,{metalness:.48,roughness:.30});
}

// Asymmetrical frame-breaking calligraphic gilded-bronze & ink ribbons for Vol 4 flanks (non-mirror, organic).
export function blossomBough(T,side) {
  const f=relief(T);
  const p=(x,y,z)=>new T.Vector3(x,y,z);
  const ribbon=(curve,maxW,twist,tint,segs=34)=>{
    const pts=curve.getSpacedPoints(segs);
    const fr=curve.computeFrenetFrames(segs,false);
    f.strip(segs,(t,e)=>{
      const taper=Math.sin(Math.PI*t)**0.62 * (0.68 + 0.32*Math.sin(t*Math.PI*2.5));
      const w=(e-.5)*maxW*taper;
      const a=t*twist;
      const nx=fr.normals[Math.round(t*segs)], bn=fr.binormals[Math.round(t*segs)];
      const pt=pts[Math.round(t*segs)];
      const dirX=nx.x*Math.cos(a)+bn.x*Math.sin(a);
      const dirY=nx.y*Math.cos(a)+bn.y*Math.sin(a);
      const dirZ=nx.z*Math.cos(a)+bn.z*Math.sin(a);
      return [pt.x+dirX*w, pt.y+dirY*w, pt.z+dirZ*w, e?tint:0xf0cf82];
    });
  };
  if (side < 0) {
    // Left flank: low-to-mid calligraphic ribbon breaking cleanly past left paper margin + floating eccentric brass loop
    const main=new T.CubicBezierCurve3(p(-.88,.08,.012),p(-1.16,.38,.095),p(-1.02,.88,.075),p(-.58,1.16,.028));
    const inkStroke=new T.CubicBezierCurve3(p(-.95,.14,.008),p(-1.08,.52,.068),p(-.86,.82,.052),p(-.66,1.06,.022));
    ribbon(main,.052,1.65,0xcf9f4c,38);
    ribbon(inkStroke,.030,-1.1,0x27201b,30);
    // Floating eccentric bronze orbital ring breaking left margin
    const cx=-.98, cy=.62, cz=.086;
    f.strip(48,(t,e)=>{
      const a=TAU*t, rx=.135+.008*e, ry=.085+.008*e;
      const tilt=.48;
      const lx=rx*Math.cos(a), ly=ry*Math.sin(a);
      return [cx+lx*Math.cos(tilt)-ly*Math.sin(tilt), cy+lx*Math.sin(tilt)+ly*Math.cos(tilt), cz+.014*Math.sin(a), 0xe6be6c];
    });
    f.line([cx-.018,cy,cz+.010],[cx+.018,cy,cz+.010],.014,0x9e281b);
  } else {
    // Right flank: asymmetrical mid-to-skyline sweeping crest ribbon breaking boldly above the upper-right mountain ridge!
    const crest=new T.CubicBezierCurve3(p(.92,.36,.014),p(1.16,.76,.092),p(1.06,1.28,.082),p(.52,1.52,.032));
    const counter=new T.CubicBezierCurve3(p(.84,.48,.010),p(1.04,.84,.062),p(.88,1.22,.054),p(.62,1.42,.024));
    ribbon(crest,.056,-1.85,0xd8aa56,38);
    ribbon(counter,.032,1.2,0x28211c,30);
    // Elevated celestial crest ring + cinnabar focal bead
    const cx=.96, cy=1.22, cz=.084;
    f.strip(48,(t,e)=>{
      const a=TAU*t, rx=.115+.007*e, ry=.074+.007*e;
      const tilt=-.52;
      const lx=rx*Math.cos(a), ly=ry*Math.sin(a);
      return [cx+lx*Math.cos(tilt)-ly*Math.sin(tilt), cy+lx*Math.sin(tilt)+ly*Math.cos(tilt), cz+.012*Math.cos(a), 0xedd084];
    });
    f.line([cx-.014,cy,cz+.010],[cx+.014,cy,cz+.010],.012,0x9e281b);
  }
  return f.mesh("Calligraphic bronze ribbon",{roughness:.32,metalness:.62});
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