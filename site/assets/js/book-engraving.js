// One 2K plate per volume. R = cut height, G = through-cut, B = leaf,
// A = edge scorch. Three's depth and colour shaders sample the same green channel.
const N = 2048, TAU = Math.PI*2;
export const CUT = .48;
const plans = [
  null, [160,7], [144,7], [51,36], [36,30], [10,16]
];
export function cutPlate(volume) {
  const canvas = typeof OffscreenCanvas === "function" ? new OffscreenCanvas(N,N) : document.createElement("canvas");
  canvas.width = canvas.height = N;
  const c = canvas.getContext("2d",{willReadFrequently:true});
  c.fillStyle="#80ff00";
  c.fillRect(0,0,N,N);
  const [nx,ny] = plans[volume];
  const dx = N/nx, dy = N/ny;
  // Cells never touch. A continuous margin on all four sides is the paper bridge.
  let count=0;
  for(let j=0;j<ny;j++) for(let i=0;i<nx;i++) {
    const u=(i+.5)/nx,v=(j+.5)/ny;
    const t=i*2.39996+j*3.9;
    let x=u*N,y=v*N,a=0,rx,ry;
    if(volume<3){
      const swell=.5+.5*Math.cos(u*TAU*(volume===1?28:12)+j*.85);
      rx=dx*(.195+.177*swell);
      ry=dy*(volume===1 ? .18+.14*swell : (i%4===0 ? .382 : .21+.073*swell));
      y+=14*Math.sin(u*TAU*8+j);
    } else if(volume===5){
      // A second staggered row makes an open diagonal truss instead of
      // solid horizontal bars. The narrowest remaining web is > 8 px.
      rx=dx*.454;ry=dy*.454;
      if(i && j) {
        const x0=i*dx,y0=j*dy;
        c.beginPath();
        c.moveTo(x0-rx,y0);c.lineTo(x0,y0+ry);c.lineTo(x0+rx,y0);c.lineTo(x0,y0-ry);
        c.closePath();c.fillStyle="#000";c.fill();
        count++;
      }
    } else if (volume === 4) {
      // Parametric flowing topographic contour wave-slits (sinuous, organic, zero boxy grid!).
      const waveY = Math.sin(u * 10.5 + v * 2.6) * 24 + Math.cos(u * 19.0 - v * 3.2) * 11;
      const slope = (Math.cos(u * 10.5 + v * 2.6) * 10.5 * 24 - Math.sin(u * 19.0 - v * 3.2) * 19.0 * 11) / N;
      const aWave = Math.atan2(slope, 1.0);
      const density = .36 + .64 * Math.pow(v, 0.72);
      const len = dx * (.26 + .16 * density) * (.82 + .18 * Math.sin(t));
      const wid = dy * (.085 + .075 * density);
      const cx = x + dx * .08 * Math.sin(t);
      const cy = Math.max(dy * .6, Math.min(N - dy * .6, y + waveY));
      c.save();
      c.translate(cx, cy);
      c.rotate(aWave);
      c.beginPath();
      c.moveTo(-len, 0);
      c.quadraticCurveTo(0, -wid * 1.35, len, 0);
      c.quadraticCurveTo(0, wid * 0.95, -len, 0);
      c.closePath();
      c.fillStyle = "#000000";
      c.fill();
      c.restore();
      count++;
      continue;
    } else {
      const arch=volume===3;
      const weight=arch ? .42+.58*Math.sin(Math.PI*u) : .28+.72*v;
      x+=dx*.09*Math.sin(t);
      y+=dy*.10*Math.cos(24*u+j*.7);
      rx=dx*(.065+.135*weight*(.7+.3*Math.cos(t)));
      ry=rx*(arch?1.25:.72);
      a=arch ? Math.atan2(v-.35,u-.5) : .36*Math.cos(18*u);
    }
    c.beginPath();
    if(volume===5){
      c.moveTo(x-rx,y);c.lineTo(x,y+ry);c.lineTo(x+rx,y);c.lineTo(x,y-ry);c.closePath();
    } else c.ellipse(x,y,rx,ry,a,0,TAU);
    c.fillStyle="#000000";c.fill();
    count++;
  }
  const data=c.getImageData(0,0,N,N).data;
  // Derive both bevel and gilding from the very same silhouette. No extra UV pass.
  for(let y=2;y<N-2;y++) for(let x=2;x<N-2;x++) {
    const k=(y*N+x)*4;
    if(data[k+1]<123){data[k+3]=0;continue;}
    const edge=Math.min(data[k-3],data[k+5],data[k-4*N+1],data[k+4*N+1])<123;
    const lip=edge || Math.min(data[k-7],data[k+9],data[k-8*N+1],data[k+8*N+1])<123;
    const key=volume<3 ? y%dy<2 || (volume===2 && x%128<2)
      : volume===5 ? (x+y)%128<2 || (x-y+N)%128<2
      : (x%96<2 && (y%96)<66) || (y%96<2 && (x%96)<64);
    const blind=(x%48===6 && y%48<36) || (y%48===6 && x%48<36);
    data[k]=edge?36:lip?192:key?172:blind?92:128;
    data[k+2]=key || (lip&&!edge && (x>>6)%4===1) ? 255:0;
    data[k+3]=edge?226:lip?78:0;
  }
  return {volume,count,buffer:data.buffer};
}

// A cut crossing the outline of a preprinted cloud can isolate a small fleck.
// Check the product of the two alpha channels, in physical texture orientation.
// Only the material joined to the continuous mounting rail stays on the sheet.
export function retainStock(ctx,field,transfer = false) {
  const ink=ctx.getImageData(0,0,N,N);
  const p=ink.data, useField=field?.length===N*N*4;
  const state=new Uint8Array(N*N);
  let start=-1;
  for(let y=0;y<N;y++) {
    let src=((N-1-y)*N)*4+1;
    for(let i=y*N;i<(y+1)*N;i++,src+=4) {
      if(p[4*i+3]*(useField?field[src]:255) >= CUT*65025) {
        state[i]=1;
        if (y>N*.94 && Math.abs(i%N-N/2)<N*.06) start=i;
      }
    }
  }
  if(start<0) throw new Error("Missing mounting rail in the engraving");
  const stack=new Int32Array(N*N);
  let top=0;
  function visit(i) {
    if(state[i]===1) { state[i]=2; stack[top++]=i; }
  }
  visit(start);
  while(top) {
    const i=stack[--top];
    if(i%N>0)visit(i-1);
    if(i%N<N-1)visit(i+1);
    visit(i-N);visit(i+N);
  }
  for(let i=0;i<state.length;i++) if(state[i]===1) p[i*4+3]=0;
  if (transfer) {
    // Transfer the final pixels directly in texture row order. Avoid a
    // bitmap round trip and driver-side conversion on the animation thread.
    const row = new Uint8ClampedArray(N * 4);
    for (let y = 0; y < N / 2; ++y) {
      const top = y * row.length, bottom = (N - 1 - y) * row.length;
      row.set(p.subarray(top, top + row.length));
      p.copyWithin(top, bottom, bottom + row.length);
      p.set(row, bottom);
    }
    return p.buffer;
  }
  ctx.putImageData(ink,0,0);
}

// Transferred buffers are shared by every register. A dormant chapter holds
// just one opaque texel until the idle queue or a direct visit requests it.
export function plateLibrary(T, invalidate) {
  const cache = new Map();
  let worker;
  function install({volume,buffer,count}) {
    const tex=cache.get(volume);
    if (!tex || tex.userData.cuts) return;
    tex.dispose();
    tex.image={width:N,height:N,data:new Uint8Array(buffer)};
    tex.userData.cuts=count;
    tex.generateMipmaps=true;
    tex.minFilter=T.LinearMipMapLinearFilter;
    tex.magFilter=T.LinearFilter;
    tex.anisotropy=4;
    tex.needsUpdate=true;
    invalidate?.();
  }
  function request(volume) {
    if(cache.has(volume)) return cache.get(volume);
    const tex=new T.DataTexture(new Uint8Array([128,255,0,0]),1,1);
    tex.name="Engraving "+volume;
    tex.userData.volume=volume;
    tex.needsUpdate=true;
    cache.set(volume,tex);
    if (!worker && typeof OffscreenCanvas!=="undefined" && typeof Worker!=="undefined") {
      try{
        worker=new Worker(import.meta.url,{type:"module"});
        worker.onmessage=e=>install(e.data);
        worker.onerror=()=>{
          worker.terminate();worker=null;
          for(const [id,t] of cache) if(!t.userData.cuts) install(cutPlate(id));
        };
      }catch{worker=null}
    }
    if(worker) worker.postMessage(volume);
    else install(cutPlate(volume));
    return tex;
  }
  return {request, counts:()=>Object.fromEntries([...cache].map(([v,t])=>[v,t.userData.cuts||0])),
    dispose(){worker?.terminate();for(const tex of cache.values())tex.dispose();cache.clear();}};
}

if(typeof WorkerGlobalScope!=="undefined" && self instanceof WorkerGlobalScope &&
   self.location.href===import.meta.url) self.onmessage=({data})=>{
  const result=cutPlate(data);
  self.postMessage(result,[result.buffer]);
};

export function engrave(T, mesh, plate) {
  const mat=mesh.material, before=mat.onBeforeCompile, key=mat.customProgramCacheKey();
  const narrow = plate.userData.volume<=2;
  // The long edge unwraps to U. Bias the mip lookup for short V spans so
  // the depth silhouette and the visible front use the same engraved slot.
  const mipBias = narrow ? "-2.7" : plate.userData.volume===5 ? "-1.6" : "-.65";
  const sample = "texture2D(alphaMap,vUv," + mipBias + ")";
  mat.alphaMap=mat.bumpMap=plate;
  mat.bumpScale=.003;
  mat.alphaTest=CUT;
  mat.onBeforeCompile=function(shader,renderer){
    before.call(this,shader,renderer);
    shader.fragmentShader=shader.fragmentShader.replace("#include <alphamap_fragment>",`
      vec4 die = ${sample};
      diffuseColor.a *= die.g;
      diffuseColor.rgb*=mix(vec3(.26,.19,.12),vec3(1.),smoothstep(.49,.94,die.g));
      diffuseColor.rgb *= mix(vec3(1.),vec3(.70,.56,.40),die.a);
      diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.96,.75,.36),die.b);
    `).replace("#include <metalnessmap_fragment>",`
      #include <metalnessmap_fragment>
      metalnessFactor=mix(metalnessFactor,.94,die.b);
      roughnessFactor=mix(roughnessFactor,.185,die.b);
    `);
  };
  mat.customProgramCacheKey=()=>key+"|incised-stock-"+mipBias;
  mat.needsUpdate=true;
  const depth=mesh.customDepthMaterial || new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});
  depth.alphaMap=plate;
  depth.customProgramCacheKey=()=>"plate-depth-"+mipBias;
  depth.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace("#include <alphamap_fragment>",
      "diffuseColor.a *= "+sample+".g;");
  };
  depth.alphaTest=CUT;
  depth.needsUpdate=true;
  mesh.customDepthMaterial=depth;
  mesh.castShadow=mesh.receiveShadow=true;
  return mesh;
}