const embers=Array.from({length:620},()=>[random()*1672,random(),random(),random()*6]),flock=Array.from({length:23},()=>[random(),random(),random(),random()*6]);
function resize(){let r=Math.min(devicePixelRatio,2,2100/innerWidth);stage.width=innerWidth*r;stage.height=innerHeight*r}
onresize=resize;resize();
function glow(x,y,r,a,h=1){
 ctx.save();ctx.translate(x,y);ctx.scale(1,h);ctx.globalAlpha=Math.min(1,a);let g=ctx.createRadialGradient(0,0,0,0,0,r);
 for(let [k,c] of [[0,'#ffffdf'],[.08,'#ffbd65'],[.32,'#ff731f80'],[1,'#ed520000']])g.addColorStop(k,c);
 ctx.fillStyle=g;ctx.fillRect(-r,-r,r*2,r*2);ctx.restore()
}
function line(x,y,u,v,color,width){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()}
function bird(x,y,size,phase,bank){
 ctx.save();ctx.translate(x,y);ctx.rotate(bank);ctx.scale(size,size);ctx.fillStyle='#0c090a';ctx.strokeStyle='#bd875b88';ctx.lineWidth=.025;
 let f=sin(phase),w=.8+cos(phase)*.17;
 for(let s of [-1,1]){
 ctx.save();ctx.scale(s,1);ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(.25,-.33-f*.3,.49,-.23-f*.48);
 for(let j=0;j<6;j++){ctx.lineTo(w+.18-.03*j,-f*.96-.28+j*.089);ctx.lineTo(.64-.014*j,-f*.65-.15+j*.06)}
 ctx.lineTo(.28,.11-f*.29);ctx.lineTo(0,.14);ctx.fill();ctx.stroke();ctx.restore()}
 ctx.beginPath();ctx.moveTo(-.08,0);ctx.quadraticCurveTo(0,-.34,.09,0);ctx.lineTo(.05,.19);ctx.lineTo(.14,.37);ctx.lineTo(0,.42);ctx.lineTo(-.14,.37);ctx.lineTo(-.05,.19);ctx.fill();ctx.restore()
}
const T=THREE,V=(...a)=>new T.Vector3(...a),world=new T.Scene(),cam=new T.PerspectiveCamera(35,1672/941,.1,50);
if(location.protocol==='file:'&&!location.hash.includes('versions'))$('classic').hidden=true;
let renderer;
try{renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'})}
catch{
 say('Audio mode · Enable WebGL for the animated stage.');
 renderer={domElement:document.createElement('canvas'),getContext:()=>({getExtension:()=>null}),render(){},setSize(){}}
}
const gl=renderer.getContext(),rendererInfo=gl.getExtension("WEBGL_debug_renderer_info"),soft=rendererInfo&&/swiftshader|llvmpipe|software/i.test(gl.getParameter(rendererInfo.UNMASKED_RENDERER_WEBGL));renderer.setSize(soft?800:1672,soft?450:941);renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.04;
let env=document.createElement('canvas');env.width=1024;env.height=512;
let pen=env.getContext('2d');pen.fillStyle='#110e12';pen.fillRect(0,0,1024,512);
for(let i=0;i<100;i++){
 pen.fillStyle=i%3?'#593215':'#a1abbf';pen.fillRect((i*231.73)%1024,250+65*sin(i*3),1+i%6,4+i%35)
}
for(let [x,y,w,h,c] of [[20,68,140,220,'#fff5df'],[240,135,43,160,'#ffa646'],[310,105,12,140,'#eeeaff'],[410,50,310,72,'#f0f7ff'],[612,105,27,170,'#ffbb71'],[860,99,110,150,'#d3dffa'],[90,322,865,7,'#ff9f4d'],[0,364,1024,6,'#ff9638']]){pen.fillStyle=c;pen.fillRect(x,y,w,h)}
for(let i=0;i<27;i++){
 pen.fillStyle=i%4?'#c2ddff':'#ffba72';pen.fillRect((i*157)%1024,176+51*sin(i*7),2+i%4,63+i%57)
}
pen.fillStyle='#76859c';pen.fillRect(0,304,1024,14);
let tex=new T.CanvasTexture(env);tex.mapping=T.EquirectangularReflectionMapping;tex.colorSpace=T.SRGBColorSpace;world.environment=tex;
function mount(parent,obj,x=0,y=0,z=0){parent.add(obj);obj.position.set(x,y,z);return obj}
function group(p,...a){return mount(p,new T.Group(),...a)}
function mat(color,metalness,roughness){return new T.MeshStandardMaterial({color,metalness,roughness,envMapIntensity:1.65,side:T.DoubleSide})}
const pearl=mat(0xc2b7aa,.48,.31),silver=mat(0x96918f,.985,.135),black=mat(0x34373d,.88,.2),gold=mat(0xc88745,.92,.23),dark=mat(0x09080a,.35,.52),lit=new T.MeshBasicMaterial({color:0xffaa42,toneMapped:false}),hot=new T.MeshBasicMaterial({color:0xfff5c2,toneMapped:false});
function light(col,i,...a){return mount(world,new T.DirectionalLight(col,i),...a)}
light(0xd6e4ff,2.3,-4,7,3);light(0xffac55,4,4,3,-4);light(0xffdeaa,2,-4,0,-3);light(0xe5eeff,.55,4,1,4);
mount(world,new T.HemisphereLight(0xfff8ee,0x95684b,.55));
const sphere=new T.SphereGeometry(1,28,18),unit=new T.BoxGeometry(),axis=V(0,0,1);
function mesh(p,g,m,...a){return mount(p,new T.Mesh(g,m),...a)}
function ell(p,m,x,y,z,w,h,d,g=sphere){let o=mesh(p,g,m,x,y,z);o.scale.set(w,h,d);return o}
function ring(p,m,x,y,z,r,w){return mesh(p,new T.TorusGeometry(r,w,soft?4:6,r<.12?12:soft?22:40),m,x,y,z)}
function tube(p,m,w,...arr){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(arr.map(a=>V(...a))),Math.max(arr.length*(soft?1:2),soft?8:16),w,soft?4:7,false),m)}
function rSegments(rows){return rows[0][0]<.1?12:30}
function shell(p,m,rows,x=0,y=0,z=0){
 let g=new T.LatheGeometry(rows.map(([a,b])=>new T.Vector2(a,b)),rSegments(rows));let o=mesh(p,g,m,x,y,z);o.rotation.x=pi/2;return o
}
function grid(p,m,nu,nv,fn){
 let pos=[],idx=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
 pos.push(...fn(i/nu,j/nv));let k=j*(nu+1)+i;if(i*j)idx.push(k-nu-2,k-nu-1,k,k-nu-2,k,k-1)
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 let uv=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)uv.push(i/nu,j/nv);
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return mesh(p,g,m)
}
const torso=group(world),head=group(torso,0,2.01,0),core=group(torso,0,-.55,1.02),eyes=[];
const bell=(x,a)=>Math.exp(-(x*x)/(a*a));
let cinematic=false,genesis=true,awake=0,settle=0;
const character17=$('character17'),presence17=$('presence17'),style17={value:1},rest17={value:1};
function dormant17(){return genesis&&presence17.value==='rest'&&$('viewMode').selectedIndex===0&&$('shot14').value==='rebirth'}
function select17(){
 genesis=character17.value==='new';style17.value=+genesis;
 presence17.disabled=!genesis
}
character17.onchange=select17;
window.addEventListener('keydown',e=>{
 if(e.code!=='KeyG'||e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.target.matches('input,textarea,select,[contenteditable]'))return;
 character17.value=genesis?'old':'new';select17();say(genesis?'V17 · Genesis':'V16.1 · Living Shadows')
},true);
const quality={value:0},amberGaze={value:0};
function relief(x,y){
 const a=Math.abs(x);
 return (cinematic?
   .026*bell(a-.42,.19)*bell(y+.16,.14)-.018*bell(a-.43,.18)*bell(y+.41,.14)
   +(cinematic?.004*bell(a-.32,.24)*bell(y-.102,.064):.011*bell(a-.32,.23)*bell(y-.094,.036))-.026*bell(a,.06)*bell(y+.33,.034)
   +.036*bell(a-.088,.05)*bell(y+.25,.058)-.022*bell(a,.19)*bell(y+.68,.071):0)
 +.101*bell(a-.425,.22)*bell(y+.185,.18)-(cinematic?.036*bell(a-.32,.24)*bell(y,.153):.072*bell(a-.32,.21)*bell(y,.122))+(cinematic?.030*bell(a-.316,.30)*bell(y-.177,.135):.047*bell(a-.316,.28)*bell(y-.17,.097))
 +.15*bell(a,.088)*bell(y+.106,.226)+.135*bell(a,.105)*bell(y+.229,.094)+.086*bell(a-.118,.057)*bell(y+.296,.051)
 +.078*bell(a,.31)*bell(y+.493,.18)+.009*bell(a-.045,.044)*bell(y+.398,.091)+.14*bell(a,.24)*bell(y+.786,.167)
}
function face(a,y){
 let r=Math.sqrt(Math.max(0,1-((y-.051)/1.05)**2)),x=.803*r*(1-.055*Math.max(0,-y)+(cinematic?.125:.105)*bell(y+.74,.18))*sin(a),c=cos(a);
 return [x,y,(c>0?.846:1)*r*c+.245*Math.max(0,-y)+relief(x,y)*Math.max(0,c)**3]
}
function front(x,y,z=0){let w=face(pi/2,y)[0];return [x,y,face(Math.asin(Math.min(.999,Math.max(-.999,x/w))),y)[2]+z]}
const mask=grid(head,pearl,192,142,(u,v)=>face(Math.sinh((u-.5)*4.5)*pi/Math.sinh(2.25),-.998+2.098*v));
const lips=mat(0x9e6765,.41,.32),liner=mat(0x392524,.32,.39),iris=mat(0x986334,.68,.18);
// V1 portrait material. Coordinates in the original 300 x 330 face region at 2x.
const portrait=new Image(),surface=document.createElement('canvas');
surface.width=300;surface.height=330;
const skinMap=new T.CanvasTexture(surface);
portrait.onload=()=>{
 surface.getContext('2d').drawImage(portrait,690,15,300,330,0,0,300,330);
 skinMap.needsUpdate=true
};
portrait.src=portraitImage;
const porcelain=new T.ShaderMaterial({
 side:T.DoubleSide,uniforms:{style17,rest17,motion:{value:new T.Vector4()},edges:{value:new T.Vector3()},quality,photo:{value:skinMap},brow:{value:0},heat:{value:0}},
 vertexShader:`attribute vec3 rest;varying vec3 p,n,v;
 void main(){
 p=rest;n=normalize(normalMatrix*normal);
 vec4 pos=modelViewMatrix*vec4(position,1.);v=-pos.xyz;
 gl_Position=projectionMatrix*pos;
 }`,
 fragmentShader:`uniform float quality;uniform sampler2D photo;uniform float brow,heat,style17,rest17;uniform vec4 motion;uniform vec3 edges;varying vec3 p,n,v;
 vec3 sampleFace(float x,float y){return texture2D(photo,vec2(x/600.,1.-y/660.)).rgb;}
 float bell(float a,float w){return exp(-a*a/(w*w));}
 void main(){
 vec3 N=normalize(n),V=normalize(v);
 float a=abs(p.x),y=p.y;
 float x=304.+p.x*315.+5.*smoothstep(.0,.55,-y);
 float h=284.-y*(y>0.?209.:302.)-p.x*9.;
 h+=brow*13.*(1.-smoothstep(23.,67.,abs(h-201.)))*smoothstep(.07,.19,a);
 vec3 base=sampleFace(x,h);
 // Leave clear sockets for the articulated eyes, nose and mouth.
 float socket=bell(a-.337,.215)*(1.-smoothstep(12.,42.,abs(h-285.)));
 float eye=(1.-smoothstep(.155,.213,abs(a-.337)))*(1.-smoothstep(13.,33.,abs(h-285.)));
 base=mix(base,mix(sampleFace(x,249.),sampleFace(x,321.),smoothstep(251.,315.,h)),eye);
 // Feather the portrait crease into the articulated lids without stretching one texture row.
 float feather=(1.-smoothstep(.128,.258,abs(a-.346)))*smoothstep(209.,241.,h)*(1.-smoothstep(291.,334.,h));
 vec3 browSkin=sampleFace(x,214.+.23*(h-215.));
 vec3 cheekSkin=sampleFace(x,334.+.25*(h-334.));
 base=mix(base,mix(browSkin,cheekSkin,smoothstep(211.,328.,h)),.81*feather);
 base*=1.-.105*socket;
 // Blend the old portrait mouth into adjacent cheek metal. Vary both texture
 // coordinates across the patch so the philtrum never stretches into stripes.
 float dx=x-311.;
 float repair=(1.-smoothstep(72.,119.,abs(dx)))*smoothstep(370.,397.,h)*(1.-smoothstep(471.,524.,h));
 float wash=1.-smoothstep(.60,1.21,length(vec2((x-303.)/57.,(h-355.)/39.)));
 float chin=(1.-smoothstep(.55,1.3,length(vec2(dx/81.,(h-494.)/47.))));
 float sy=421.+(h-424.)*.63;
 vec3 sideL=sampleFace(201.+dx*.155,sy);
 vec3 sideR=sampleFace(417.+dx*.155,sy);
 vec3 bridge=mix(sideL,sideR,smoothstep(-114.,114.,dx));
 base=mix(base,bridge,max(max(repair,.74*chin),wash));
 // Rest coordinates travel with the jaw. Contact shading follows each live corner.
 float u=(p.x-motion.x)/max(.07,motion.y);
 float cornerY=mix(edges.x,edges.y,smoothstep(-.9,.9,u));
 float corners=bell(abs(u)-.99,.143)*bell(y-cornerY,.039);
 float under=bell(y-edges.z,.053)*bell(u,.67);
 float nasal=bell(a-(.074+.016*motion.w),.049+.011*motion.w)*bell(y+.252-.009*motion.w,.037);
 float noseBase=bell(a,.155)*bell(y+.279,.056);
 base*=1.-.24*corners-.19*under-.31*nasal-.17*noseBase;
 float front=smoothstep(.14,.45,p.z);
 vec3 shell=mix(vec3(.13,.11,.10),vec3(.63,.59,.55),smoothstep(-.32,.24,N.y));
 vec3 c=mix(shell,base*1.12,front);
 float facing=clamp(dot(N,V),0.,1.);
 vec3 R=reflect(-V,N);
 float key=max(dot(N,normalize(vec3(-.39,.78,.62))),0.);
 c*=.78+.33*key;
 c+=vec3(.94,.96,1.)*(.12*pow(max(0.,dot(R,normalize(vec3(-.35,.77,.54)))),24.)+.11*pow(max(0.,dot(R,normalize(vec3(.53,-.23,.83)))),55.));
 c+=pow(1.-facing,3.)*mix(vec3(1.,.51,.14),vec3(.68,.8,1.),smoothstep(-.1,.55,N.y))*.84;
 c+=vec3(.34,.13,.033)*max(-N.y,0.)*(.24+heat);
 if(quality>.5){
  c*=.94;
  vec3 grain=fract(floor(p*925.)*.1031);
  grain+=dot(grain,grain.yzx+33.33);
  float speck=fract((grain.x+grain.y)*grain.z)-.5;
  float browShade=bell(a-.345,.197)*bell(y-.028,.104);
  float cheek=bell(a-.433,.143)*bell(y+.19,.099);
  float jawShade=bell(a-.34,.24)*bell(y+.46,.27);
  c*=.99-.065*browShade-.076*jawShade+.092*cheek;
  c+=vec3(.93,.96,1.)*(.075*bell(R.y-.72,.165)*smoothstep(.12,.55,R.z)+.032*bell(R.x+.69,.12)*smoothstep(.24,.72,R.z));
  // Fade the strip reflection in face-local coordinates, independently of gaze.
  float orbit=1.-smoothstep(.74,1.32,length(vec2((a-.334)/.255,(y+.014)/.153)));
  float bridge=1.-smoothstep(.69,1.29,length(vec2(a/.245,(y+.165)/.34)));
  float strip=1.-front*max(max(orbit,bridge),max(.67*bell(a-.38,.224)*bell(y+.30,.17),.70*bell(a,.203)*bell(y+.72,.14)));
  c+=strip*vec3(1.,.45,.13)*(.039+.16*heat)*bell(R.y+.4,.095)*smoothstep(.32,.85,abs(R.x));
  c+=.021*speck;
  float underJaw=smoothstep(.54,.95,-y);
  c*=1.-style17*(.054+.23*underJaw+.14*rest17*max(0.,-N.y));
  c+=style17*vec3(.068,.048,.035)*pow(1.-facing,4.);
 }
 gl_FragColor=vec4(c,1.);
 }`
});
mask.material=porcelain;
mask.geometry.setAttribute('rest',mask.geometry.attributes.position.clone());
head.scale.set(1.13,1.095,1.095);head.position.y=1.89;

const kohl=new T.MeshBasicMaterial({color:0x190f0e,side:T.DoubleSide});
const pupilInk=new T.ShaderMaterial({
 vertexShader:`varying vec3 n;void main(){n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 n;void main(){gl_FragColor=vec4(mix(vec3(.06,.027,.019),vec3(.28,.145,.108),pow(1.-abs(normalize(n).z),1.5)),1.);}`});

const lipInk=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{quality},
 vertexShader:`varying vec3 N,P;varying vec2 lipUV;void main(){lipUV=uv;N=normalMatrix*normal;P=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform float quality;varying vec3 N,P;varying vec2 lipUV;void main(){vec3 n=normalize(N);if(n.z<0.)n=-n;
 float s=pow(max(0.,dot(n,normalize(vec3(-.18,.48,1.)))),26.);
 vec3 c=vec3(.407,.226,.216)*(.86+.4*n.y-.19*abs(n.x))+s*vec3(.27,.225,.215)+.035*sin(P.x*129.)*s;
 if(quality>.5){
  float glint=pow(max(0.,dot(n,normalize(vec3(.1,.57,1.)))),65.);
  c*=.98-.23*smoothstep(.09,.245,abs(P.x))+.035*sin(P.x*310.+P.y*12.);
  c+=vec3(.34,.28,.27)*glint*(.76+.24*cos(199.*P.x));
 }
 float edge=smoothstep(.63,1.,lipUV.y);
 float seam=1.-smoothstep(.0,.32,lipUV.y);
 c=mix(c,vec3(.51,.365,.326),edge*.49);
 c*=1.-.34*seam;
 gl_FragColor=vec4(c,(1.-smoothstep(.79,1.,lipUV.y)) * smoothstep(0.,.046,min(lipUV.x,1.-lipUV.x)));}`});

const flex=[];
function patch(m,n,k,fn){
 let o=grid(head,m,n,k,fn);
 flex.push(()=>{let g=o.geometry,p=g.attributes.position,j=0;
 for(let y=0;y<=k;y++)for(let x=0;x<=n;x++)p.setXYZ(j++,...fn(x/n,y/k));
 p.needsUpdate=true;g.computeVertexNormals()})
}
// Rule it keeps: the mouth changes shape only by easing toward a target. Nothing can set a part outright,
// so the lips cannot jump between two frames. Everything that draws the mouth reads the parts.
class MouthShape{
 #opening=.12;#roundLip=0;#wide=0;#shut=0;#lipBias=0;#lipShift=0
 get opening(){return this.#opening}    // jaw drop, 0 closed
 get roundLip(){return this.#roundLip}  // lips pushed forward, as for "oo"
 get wide(){return this.#wide}          // corners pulled apart
 get shut(){return this.#shut}          // lips pressed together, as for "m"
 get lipBias(){return this.#lipBias}    // one corner higher than the other
 get lipShift(){return this.#lipShift}  // whole mouth moved sideways
 // moves one part the fraction `rate` of the way toward `target`
 ease(part,target,rate){
  switch(part){
   case 'opening':this.#opening+=(target-this.#opening)*rate;break
   case 'roundLip':this.#roundLip+=(target-this.#roundLip)*rate;break
   case 'wide':this.#wide+=(target-this.#wide)*rate;break
   case 'shut':this.#shut+=(target-this.#shut)*rate;break
   case 'lipBias':this.#lipBias+=(target-this.#lipBias)*rate;break
   case 'lipShift':this.#lipShift+=(target-this.#lipShift)*rate;break
   default:throw new Error('MouthShape.ease: no mouth part named '+part)
  }
 }
}
const mouthShape=new MouthShape;
let flare=0,restNose=[],tilt=0,sway=0,eyeShut=[0,0],voiceAvg=.4;let smile=.13,lift=.1,lookX=0,lookY=0,blink=0;
const jaw=[];
let vert=mask.geometry.attributes.position;
for(let i=0;i<vert.count;i++){
 let y=vert.getY(i);if(y<-.48)jaw.push([i,y,Math.min(1,(-y-.48)*4)*Math.max(0,vert.getZ(i))])
}
function mouth(u,v,side){
 let h=2*u-1,x=h*((cinematic?.254:.25)+smile*.038+mouthShape.wide*.12-mouthShape.roundLip*.083-.021*mouthShape.opening)+mouthShape.lipShift*.06,w=(1-h*h)**(.88-.33*mouthShape.roundLip);
 let y=-.514-((cinematic?.073:.089)+.038*mouthShape.opening)*h*h+smile*.135*h*h+.007*bell(Math.abs(h)-.29,.19)+h*mouthShape.lipBias*.053+.019*mouthShape.opening*w;
 let gap=w*(.002+.238*mouthShape.opening+.014*mouthShape.roundLip),thick=(side===1?.115-.021*bell(h,.14)+.006*bell(Math.abs(h)-.31,.21):.099+.008*bell(h,.44))*(1-.38*mouthShape.shut+.22*mouthShape.roundLip);
 let yy=y+(side?(side===1?0:-gap)+side*thick*v*w:-gap*v);
 // Follow the jaw surface as it descends, keeping the mouth in front of the face.
 const rest=yy<-.48?-.48+(yy+.48)/(1+.69*mouthShape.opening):yy;
 const lip=front(x,rest,.012+w*(side?.053*(1-v)+.034*sin(pi*v):.042)+w*(.073*mouthShape.roundLip+.022*mouthShape.opening)*(side?1-v:1));
 lip[1]=yy;return lip
}
for(let side of [0,1,-1])patch(side?lipInk:new T.MeshBasicMaterial({color:0x190e11,side:T.DoubleSide}),46,10,(u,v)=>mouth(u,v,side));
flex.push(()=>{
 const l=mouth(0,0,1),r=mouth(1,0,1),bottom=mouth(.5,1,-1);
 const restY=y=>y<-.48?-.48+(y+.48)/(1+.69*mouthShape.opening):y;
 porcelain.uniforms.motion.value.set((l[0]+r[0])*.5,(r[0]-l[0])*.5,mouthShape.opening,flare);
 porcelain.uniforms.edges.value.set(restY(l[1]),restY(r[1]),restY(bottom[1]-.026));
});
function mouthShade(teeth){
 return new T.ShaderMaterial({side:T.DoubleSide,uniforms:{teeth:{value:teeth}},
 vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 st;uniform bool teeth;void main(){
 float a=abs(st.x*2.-1.);
 float edge=pow(abs(cos(19.*st.x)),18.);
 vec3 c=teeth?vec3(.78,.70,.64)*(.57+.43*st.y-.15*edge):vec3(.44,.17,.21)*(1.-.5*st.y);
 gl_FragColor=vec4(c*(1.-.82*a*a),1.);
 }`})
}
const ivory=mouthShade(true),tongue=mouthShade(false);
for(let lower of [0,1])patch(lower?tongue:ivory,24,3,(u,v)=>{
 let h=u*2-1,taper=1-h*h,show=Math.min(1,mouthShape.opening*3);
 let p=mouth(.5+h*(lower?.32:.384),lower?1-.245*v*taper*show:.19*v*taper*show*(1-.095*Math.pow(Math.abs(cos(u*19)),8)),0);
 p[2]+=.007;return p
});
function trace(m,r,n,f){tube(head,m,r,...Array.from({length:n},(_,i)=>f(i/(n-1))))}
for(let s of [-1,1]){
 const nostril=ell(head,pupilInk,...front(.095*s,-.327,.004),.039,.016,.017);nostril.rotation.z=-.81*s;
 flex.push(()=>{nostril.position.set(...front(s*(.074+flare*.016),-.252+.009*flare,.019));nostril.scale.set(.043+.011*flare,.023+.009*flare,.021)});
 const wink=()=>eyeShut[s<0?0:1];
 function lid(u,v,z){let x=.164+.36*u,w=sin(pi*u)**.72,y=(cinematic?.026:-.016)*(u-.52)+w*((cinematic?-.031:-.047)+.013*smile+(cinematic?.105:.095)*v*(1-wink())*(1+lift*.16-smile*.21));return front(s*x,y,z)}
 const pupil=group(head);eyes.push(pupil);
 const gaze=new T.Vector2();
 const eyeMat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{quality,amberGaze,lidLight:{value:1},gaze:{value:gaze},sideSign:{value:s}},
 vertexShader:`varying vec2 pt,st;void main(){pt=position.xy;st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 pt,st;uniform float quality,amberGaze,lidLight;uniform vec2 gaze;uniform float sideSign;
 void main(){
 vec2 d=(pt-vec2(.339*sideSign,.014)-gaze)/.068;
 float r=length(d),angle=atan(d.y,d.x);
 vec3 sclera=vec3(.49,.435,.408)*(.48+.52*sin(st.x*3.14159));
 float fiber=sin(47.*angle+sin(90.*angle)+r*2.)*.023+sin(91.*angle)*.012;
 vec3 iris=vec3(.17,.186,.177)+fiber+.054*cos(r*9.)-.075*d.y;
 iris=mix(vec3(.037,.031,.028),iris,smoothstep(.41,.53,r)*(1.-smoothstep(.78,1.,r)));
 vec3 c=mix(iris,sclera,smoothstep(.96,1.06,r));
 c*=.32+.6*smoothstep(.0,.28,st.y)*(1.-smoothstep(.53,1.,st.y));
 c+=vec3(.83,.87,.89)*exp(-65.*dot(d-vec2(-.26,.27),d-vec2(-.26,.27)));
 c+=.12*exp(-23.*pow(abs(d.y-.45),2.))*exp(-4.*d.x*d.x);
 if(quality>.5){
  c*=.87+.12*sin(st.y*3.14);
  c+=vec3(.8,.9,1.)*.18*exp(-90.*pow(abs(d.y-.41+.09*d.x),2.))*exp(-2.3*d.x*d.x);
  c+=vec3(.86,.63,.43)*.23*exp(-140.*pow(abs(st.y-.08),2.))*pow(max(0.,sin(st.x*3.14159)),3.);
 }
 float gleam=exp(-pow(abs(d.x)*.93,2.))*(.54+.46*sin(3.14159*st.y));
 c+=amberGaze*lidLight*gleam*vec3(1.34,.77,.21);
 gl_FragColor=vec4(c,1.);
 }`});
 patch(eyeMat,38,9,(u,v)=>lid(u,v,.016+.014*sin(u*pi)*sin(v*pi)*(1-wink())));
 patch(kohl,38,3,(u,v)=>{let [x,y]=lid(u,1,0);return front(x,y+(.005+.013*u)*v*sin(pi*u)**.4,.022)});
 patch(liner,38,2,(u,v)=>{let [x,y]=lid(u,0,0);return front(x,y-.007*v*sin(pi*u),.021)});
 for(let j=0;j<15;j++)patch(kohl,2,3,(u,v)=>{
  let [x,y]=lid(.42+j*.04,1,0);
  return front(x+s*(.008*(u-.5)*(1-v)+v*(.013+.002*j)),y+.009+v*v*(.026-.0006*j)*(1-wink()),.023+.018*v)
 });
 flex.push(()=>{eyeMat.uniforms.lidLight.value=T.MathUtils.smoothstep(1-wink(),.085,.38);gaze.set(lookX,lookY);const u=(.339+s*lookX-.164)/.36;
 const v=T.MathUtils.clamp((.014+lookY-lid(u,0,0)[1])/Math.max(.001,lid(u,1,0)[1]-lid(u,0,0)[1]),.34,.66);
 pupil.position.set(...lid(u,v,.016+.014*sin(u*pi)*sin(v*pi)*(1-wink())));pupil.visible=wink()<.915});
 trace(black,.006,32,u=>face(s*(1.25-.38*sin(pi*u)),.022+1.025*u));
 for(let j=0;j<5;j++)trace(j%2?black:silver,.025,24,u=>face(s*(1.17+j*.068-.18*sin(pi*u)),.07+.85*u));
 
 let ear=group(head,.745*s,-.31,-.11);ear.rotation.y=s*pi/2;
 ear.scale.set(.67,.93,.8);
 ell(ear,black,0,0,0,.265,.32,.12);ring(ear,silver,0,0,.105,.204,.027);ring(ear,gold,0,0,.13,.159,.013);ell(ear,dark,0,0,.14,.146,.146,.04);
 for(let j=0;j<6;j++)tube(head,j%2?black:gold,.028,[s*.71,.27,-.29],[s*.67,.03,-.54-j*.04],[s*.52,-.4,-.57-j*.038],[s*.28,-1.23,-.21]);
}
ell(torso,black,0,.94,0,.36,.89,.355);
for(let i=0;i<9;i++)ring(torso,i%3?silver:gold,0,.6+i*.086,0,.354,.021).rotation.x=pi/2;
ell(torso,black,0,-.36,-.16,1.51,1.34,.89);
ell(torso,black,0,-1.69,-.24,.91,1.17,.76);
for(let s of [-1,1]){
 for(let j=0;j<4;j++){
 tube(torso,[gold,silver,black,silver][j],.053,[.39*s,1.38,-.08+j*.103],[.39*s,.94,.22+j*.064],[s*(.93+j*.16),.515,.26+j*.06],[1.76*s,.18,.15]);
 tube(torso,j%2?silver:black,.083,[s*.27,-1.88+j*.17,.54],[s*.82,-1.73+j*.19,.55],[s*1.22,-1.24+j*.19,.15])
 }
 const plate=group(torso,s*.768,-.53,.33);
 // Segmented carapace with a dark inner liner. All segments travel with the armor pivot.
 const cover=(u,v,taper=0)=>{
  const angle=-1.52+u*3.08, height=-1.5+v*3.03;
  const radius=Math.cos(height),x=.754*radius*Math.sin(angle);
  return [s*x,.954*Math.sin(height),(.582+taper)*Math.pow(Math.max(.001,radius*Math.cos(angle)),.72)]
 };
 ell(plate,black,0,0,-.096,.745,.94,.622);
 grid(plate,pearl,35,29,(u,v)=>cover(u,.28+.72*v-.08*u));
 grid(plate,silver,32,7,(u,v)=>cover(u,(.268-.08*u)*v,-.014));
 for(const edge of [.288,.33]){
  tube(plate,edge===.288?black:gold,edge===.288?.014:.005,...Array.from({length:22},(_,j)=>cover(j/21,edge-.08*j/21,.004)))
 }
 const seam=Array.from({length:28},(_,i)=>cover(.366+.246*i/27,.292+.53*i/27,.005));
 tube(plate,black,.008,...seam);
 for(const j of [3,14,23])ell(plate,black,...seam[j],.017,.026,.014);
 plate.rotation.z=-s*.39;plate.rotation.y=s*.24;
 const arc=u=>[s*(.224+1.39*u),-.383+1.22*u-.082*sin(pi*2*u),.963-.79*u*u];
 const bib=grid(torso,pearl,38,18,(u,v)=>{let [x,y,z]=arc(u),a=pi*2*v,w=.045+.076*sin(pi*u*.83);return [x+s*w*cos(a),y-.72*w*cos(a),z+w*sin(a)]});
 bib.userData.bib=true;for(let j=0;j<5;j++)tube(torso,[silver,black,gold,black,silver][j],.032,[s*(.19+.066*j),1.26,.31],[s*(.16+.087*j),.66,.4],[s*(.22+.13*j),.32,.64],[s*(.22+.07*j),-.25,.89]);
 for(let j=0;j<3;j++)tube(torso,j===1?gold:silver,.035,[1.28*s,.12,.63],[1.42*s,-.4,.66-j*.042],[1.23*s,-1.13,.59-j*.048],[.6*s,-1.58,.42]);
 for(let j=0;j<2;j++)tube(torso,j?black:silver,.013,[s*(1.21+j*.04),.24,.55],[s*(.948+j*.04),-.27,.927],[s*(.742+j*.04),-.72,.93],[s*.65,-1.36,.61]);
 for(let j=0;j<3;j++)tube(torso,j===1?gold:silver,.025,[.21*s,.66-j*.104,.34],[.32*s,.463-j*.089,.542],[.39*s,.236-j*.073,.707],[.17*s,-.18,.91]);
 for(let j=0;j<3;j++)ell(torso,black,s*(1.25+j*.051),-.396+j*.046,.876-j*.031,.018,.018,.018);
}
// Layered recess connects both halves of the sternum.
 ell(torso,black,0,-.62,.693,.522,.84,.19);
 for(const s of [-1,1]){
  tube(torso,silver,.066,[s*.48,.17,.731],[s*.349,-.26,.91],[s*.458,-.54,.94],[s*.333,-.866,.891],[s*.18,-1.38,.64]);
  tube(torso,gold,.012,[s*.36,-.16,.83],[s*.45,-.57,.989],[s*.31,-.94,.85],[s*.15,-1.32,.66]);
 }
 ell(core,black,0,0,-.161,.534,.534,.27);
for(let i=0;i<7;i++)ring(core,[gold,black,lit,silver][i%4],0,0,.07-i*.018,.15+i*.055,i===2?.012:.028);
ell(core,hot,0,0,.104,.119,.119,.051);
 ring(core,black,0,0,.024,.486,.049);
 ring(core,gold,0,0,.049,.512,.012);
 for(let i=0;i<12;i++)ell(core,silver,.474*sin(i*pi/6),.474*cos(i*pi/6),.069,.021,.021,.016);
for(let i=0;i<36;i++){let a=i*pi/18;ell(core,i%3?gold:lit,.35*sin(a),.35*cos(a),.066,.017,.077,.022,unit).rotation.z=-a}
const fire=mount(torso,new T.PointLight(0xff7c1b,1,4),0,-.55,1.5);
const tips=[],arms=[];
const spine=group(world);
ell(spine,black,0,-5.4,-.38,.59,3.7,.57);
for(let k=0;k<19;k++)ring(spine,k%4===0?gold:silver,0,-1.93-k*.207,-.36,.524,.047).rotation.x=pi/2;
for(let s of [-1,1]){
 for(let i=0;i<5;i++)tube(spine,[black,silver,gold,silver,black][i],.055,[s*(.21+i*.1),-1.54,.19],[s*(.14+i*.1),-2.69,.24],[s*(.47+i*.142),-3.46,.23],[s*1.19,-7,-.4]);
 ell(spine,silver,s*.75,-3.95,-.32,.57,1.05,.63).rotation.z=s*.37;
 ell(spine,black,s*1.14,-6,-.33,.77,2.14,.66).rotation.z=s*.14
}
function limb(len,r){
 const p=group(world);
 shell(p,black,[[r*.67,0],[r*.81,.27],[r*.43,len-.12],[r*.5,len]]);
 for(let i=0;i<8;i++){
 let a=i*pi/4,x=r*cos(a),y=r*sin(a);
 tube(p,i%3?silver:gold,.041,[x*.62,y*.62,.03],[x*.87,y*.87,.32],[x*.55,y*.55,len-.32],[x*.49,y*.49,len]);
 }
 for(let j of [.13,.24,.75,.84,.89])ring(p,j===.84?gold:silver,0,0,len*j,r*(.94-.427*j),.034);
 for(let j=0;j<6;j++){
 let a=j*pi/3,x=r*cos(a),y=r*sin(a);
 shell(p,j%3?silver:gold,[[.057,.25],[.062,.31],[.062,.71],[.043,.74],[.038,1.52]],x*.73,y*.73);
 }
 for(let k=0;k<2;k++)grid(p,k?pearl:silver,26,14,(u,v)=>{
 let a=k*pi+(u-.5)*2.03+.32*v,d=r*(1.022-.25*v+.07*sin(pi*v));
 return [d*cos(a),d*sin(a),.36+.28*(2*u-1)**2+v*(1.07-.55*(2*u-1)**2)]});
 return p
}
for(let s of [-1,1]){
 const shoulder=group(torso,s*1.93,.43,0);
 ell(shoulder,black,0,0,0,.576,.581,.586);
 let cap=ell(shoulder,pearl,.055*s,.29,-.08,.72,.51,.68);cap.rotation.z=-s*.31;
 ring(shoulder,gold,0,-.03,0,.598,.036).rotation.set(pi/2,.27*s,0);
 let socket=group(shoulder,0,-.035,.46);socket.rotation.y=.29*s;
 ell(socket,black,0,0,0,.39,.39,.152);
 for(let j=0;j<5;j++)ring(socket,[silver,black,gold,black,silver][j],0,0,.08+j*.021,.343-j*.06,.024);
 for(let j=0;j<12;j++)ell(socket,j%3?silver:lit,.262*cos(j*pi/6),.262*sin(j*pi/6),.134,.018,.018,.014);
 const upper=limb(2.02,.455),lower=limb(2.05,.38),hand=group(world);
 ell(lower,black,0,0,0,.327,.327,.327);ring(lower,silver,0,0,0,.319,.028);
 ell(hand,black,0,0,0,.24,.21,.239);
 ell(hand,black,0,0,.35,.39,.168,.45);
 ell(hand,pearl,0,.087,.325,.385,.144,.38);
 ring(hand,gold,0,.018,.08,.226,.024);
 const digits=[];
 for(let j=0;j<5;j++){
 let thumb=j===4,base=group(hand,s*(thumb?-.303:(j-1.5)*.186),thumb?-.065:0,thumb?.23:.63-.04*Math.abs(j-1.5));
 base.rotation.y=s*(thumb?-1.03:(j-1.5)*.164);base.rotation.z=thumb?s*1.1:0;
 let joints=[],parent=base;
 for(let k=0;k<3;k++){
 let l=[.35,.248,.216][k]*[.94,1,.92,.77,.88][j],r=(thumb?.104:.09)-k*.011;
 let bone=group(parent);joints.push(bone);ell(bone,black,0,0,0,r,r,r);
 shell(bone,k===1?silver:pearl,[[r*.76,.045],[r,.061],[r*.87,l-.038],[r*.6,l-.017],[.001,l]]);
 ring(bone,gold,0,0,.055,r*.91,.009);
 parent=group(bone,0,0,l);
 }
 tips.push(parent);digits.push(joints);
 }
 arms.push({s,shoulder,upper,lower,hand,digits,cap,socket})
}
// Sample silent guides at 50 Hz on the transport clock. Never connect a stem to playback.
// Precompute two density fields. Move them independently so the edges billow without frame noise.
const haze15=(()=>{
 let seed=15691;
 const table=Float32Array.from({length:16384},()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296));
 function noise(x,y){
  const i=Math.floor(x),j=Math.floor(y),k=(j&127)*128,l=((j+1)&127)*128;
  let u=x-i,v=y-j;u*=u*(3-2*u);v*=v*(3-2*v);
  const a=i&127,b=(i+1)&127;
  return (table[k+a]*(1-u)+table[k+b]*u)*(1-v)+(table[l+a]*(1-u)+table[l+b]*u)*v
 }
 function field(layer){
  const c=document.createElement('canvas'),w=c.width=544,h=c.height=148;
  const k=c.getContext('2d'),im=k.createImageData(w,h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const dx=x/w-.5,v=y/h,X=x/47+layer*74,Y=y/42;
   let u=X+.84*noise(X*1.3,Y*1.4),z=Y+.79*noise(X,Y);
   let d=0;
   for(let octave=0,q=.55;octave<6;octave++,q*=.54){d+=noise(u,z)*q;u=u*2.04+14;z=z*2.08+6}
   const height=.43+.36*(.5-d)-.14*Math.abs(dx)*2;
   const fade=Math.max(0,Math.min(1,(v-height)*3.6))*Math.min(1,(1-v)*9)*Math.min(1,(.5-Math.abs(dx))*12);
   const n=(x+y*w)*4,light=25+Math.pow(d,2)*135+47*v;
   im.data[n]=light*(layer?1.26:.79);im.data[n+1]=light*(layer?.78:.63);im.data[n+2]=light*(layer?.42:.57);
   im.data[n+3]=255*fade*Math.min(1,.28+d*.95)
  }
  k.putImageData(im,0,0);return c
 }
 const banks=[field(0),field(1)];
 return ()=>{
  if(low||avatar||$('ritualMode').value==='off')return;
  ctx.save();ctx.globalCompositeOperation='source-over';
  const drift=sin(stageClock.time*.24)*94;
  ctx.globalAlpha=(.33+.31*hero)*(genesis?.57:1);
  ctx.drawImage(banks[0],-138+drift,402+19*sin(stageClock.time*.37),1940,439);
  ctx.globalAlpha=(.24+.2*hero+.11*energy)*(genesis?.38:1);
  ctx.drawImage(banks[1],-132-drift,501+14*cos(stageClock.time*.46),1960,327);
  ctx.globalCompositeOperation='screen';glow(836,786,327,(.27+.13*mid)*(genesis?.53:1),.48);
  ctx.restore()
 }
})();

const ritual=(()=>{
 const slots=['Bass','Drums','Piano','Guitar','Instruments'],tracks=new Map(),jobs=new Map();
 const fx={amount:0,grip:0,flash:0,age:100,reset};
 const mode=$('ritualMode');
 let manual=Infinity;
 controlBoard.on('click','castNow',()=>{
  if(low||inputLive||tracked&&weight>.1&&tracked.mode>=3){say('Use full effects and exit live input or dance control first.');return}
  if(music.duration-music.currentTime<7.5){say('Seek earlier for the seven-second build.');return}
  view.selectedIndex=0;mode.value='auto';manual=music.currentTime+7;openDesk(false);if(music.paused)transport.play()
 });
 function reset(){
  manual=Infinity;
  jobs.clear();tracks.clear();
  for(const name of slots)$(name+'Label').textContent='Mix';
  $('stemBank').disabled=!transport.usesTrackAnalysis
 }
 for(const name of slots){
  const label=document.createElement('label'),file=document.createElement('input'),out=document.createElement('span'),btn=document.createElement('button');
  file.type='file';file.accept='audio/*';file.hidden=true;out.id=name+'Label';out.textContent='Mix';
  label.append(name,out,btn,file);$('stemRows').append(label);
  btn.textContent='Load';btn.onclick=e=>{e.preventDefault();file.click()};
  file.onchange=async()=>{
   const f=file.files[0];file.value='';if(!f||!transport.usesTrackAnalysis)return;
   const token={};jobs.set(name,token);tracks.delete(name);out.textContent='Reading…';
   try{
    const audio=await new OfflineAudioContext(1,1,12000).decodeAudioData(await f.arrayBuffer());
    if(jobs.get(name)!==token)return;
    const a=audio.getChannelData(0),b=audio.getChannelData(audio.numberOfChannels-1);
    const env=new Float32Array(Math.ceil(a.length/240));
    for(let i=0;i<a.length;i++)env[Math.floor(i/240)]+=a[i]*a[i]+b[i]*b[i];
    const sorted=env.slice().sort(),peak=sorted.at(-1);
    if(!peak){out.textContent='Silent · Mix';return}
    const ref=Math.max(.04*peak,sorted[Math.floor(sorted.length*.97)]);
    for(let i=0;i<env.length;i++)env[i]=Math.min(1,Math.sqrt(env[i]/ref));
    tracks.set(name,env);out.title=f.name;out.textContent=Math.abs(audio.duration-music.duration)>.5?'Check length':'Ready'
   }catch{if(jobs.get(name)===token)out.textContent='Error · Mix'}
  }
 }
 controlBoard.on('click','clearStems',reset);
 function value(name,fallback){
  const data=tracks.get(name);if(!data||inputLive)return Math.min(1,fallback);
  const i=Math.floor(music.currentTime*50);return Math.max(data[i]||0,.82*(data[i-1]||0),.55*(data[i-2]||0))
 }
 const crown=group(head),snakes=[],palms=arms.map(({hand})=>group(hand,0,-.16,.38));
 for(const s of [-1,1]){
  for(let i=0;i<3;i++){
   const k=1-i*.22;
   const path=new T.CatmullRomCurve3([[.57,.2,0],[.88,.52,-.16],[1.12,.87,-.21],[.96,1.28,-.1],[.55,1.57,.16]].map(([x,y,z])=>V(x*s*(1+i*.17),y*k,z)));
   for(let j=0;j<15;j++){
    const u=j/15,r=(.17-.15*u)*k,p=path.getPoint(u),q=path.getPoint((j+1)/15);
    const o=ell(crown,j%4===0?gold:i===1?silver:pearl,0,0,0,r,r,p.distanceTo(q)*.89);
    orient(o,p,q);o.position.lerp(q,.5)
   }
  }
  tube(crown,gold,.026,[0,.34,.77],[s*.23,.62,.64],[s*.48,.79,.3],[s*.65,.83,.04]);
  const neck=group(crown),links=[];
  for(let j=0;j<34;j++)links.push(ell(neck,j%5?j%2?silver:pearl:gold,0,0,0,1,1,1));
  const skull=group(neck);
  ell(skull,pearl,0,0,0,.195,.136,.285);ell(skull,black,0,-.045,.12,.16,.053,.195);
  ell(skull,silver,0,-.093,.103,.156,.057,.18);
  for(let h of [-1,1]){
   ell(skull,lit,h*.135,.037,.153,.048,.03,.066);
   ell(skull,dark,h*.067,.019,.261,.018,.015,.024)
  }
  snakes.push({neck,links,skull,s})
 }
 for(let i=-3;i<=3;i++){
  const x=i*.13,y=.74-.027*i*i;
  const prong=group(crown,x,y,.46);prong.rotation.z=-i*.19;
  const h=.64-.075*Math.abs(i);
  ell(prong,silver,0,h*.42,0,.078,h*.55,.067);
  ell(prong,gold,0,h*.73,.045,.033,h*.46,.034);
  ell(prong,lit,0,h*1.17,.044,.024,.039,.024)
 }
 const tint=mount(world,new T.PointLight(0xa1beff,0,9),0,2,3);
 fx.update=()=>{
  const time=music.currentTime,e=glass.ease;
  let age=100;
  for(const mark of (acid18.enabled()?acid18.crowns:marks()))if(time>=mark-7&&time<mark+3)age=time-mark;
  if(time>=manual-7&&time<manual+3)age=time-manual;
  const on=!dormant17()&&mode.value!=='off'&&!low&&!inputLive&&view.selectedIndex<2&&!(tracked&&weight>.1&&tracked.mode>=3);
  const a=fx.amount=on?e((age+7)/2)*(1-e((age-1.2)/1.8)):0;
  fx.age=age;fx.grip=e((age+2.7)/2.45)*(1-e(age/.65));
  fx.bass=value('Bass',energy*1.7);fx.drums=value('Drums',pulse);fx.piano=value('Piano',mid*2);fx.guitar=value('Guitar',high*3);fx.air=value('Instruments',mid+energy);
  fx.drumTrack=on&&tracks.has('Drums');fx.flash=a*e(age/.13)*(1-e((age-.13)/1.44))*(.74+.26*fx.drums);
  tint.intensity=a*(3+fx.bass*3+fx.flash*9);crown.visible=a>.01;
  if(!crown.visible)return;
  crown.scale.setScalar(.5+.5*a);
  for(const {neck,links,skull,s} of snakes){
   const grow=e((age+4.9)/2.3);neck.visible=grow>.02;if(!neck.visible)continue;
   const p=u=>{let w=time*(1.41+s*.21)+s*1.8-u*5;
    return V(s*(.61+u*2.35+.23*u*sin(w)),.36+.52*sin(u*6)+u*(.32+fx.guitar*.18)*cos(w*1.44),-.23+u*(.97+.39*sin(w)))};
   let prev=p(0);
   for(let j=0;j<links.length;j++){
    const u=(j+1)/links.length,next=p(u*grow),r=(.155-.075*u)*grow,o=links[j];
    orient(o,prev,next);o.position.lerp(next,.5);o.scale.set(r,r,prev.distanceTo(next)*.64+r*.52);prev=next
   }
   skull.position.copy(prev);skull.scale.setScalar(1.34*grow);skull.rotation.set(.25*sin(time+s),s*.28+.38*sin(time*2+s),s*.3)
  }
 };
 // Turbulent density sprites at different depths with a backlit violet release.
 const layers=['145,195,255','255,172,83','210,116,255'].map(rgb=>{
  const c=document.createElement('canvas');c.width=c.height=256;const k=c.getContext('2d');
  for(let i=0;i<530;i++){
   let x=128+(Math.random()+Math.random()-1)*103,y=128+(Math.random()+Math.random()-1)*84+14*sin(x*.047),r=8+Math.random()*24;
   const g=k.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba('+rgb+',.16)');g.addColorStop(1,'rgba('+rgb+',0)');
   k.fillStyle=g;k.fillRect(x-r,y-r,r*2,r*2)
  }return c
 });
 function cloud(n,x,y,w,h,alpha){
  ctx.globalAlpha=Math.min(1,alpha);ctx.drawImage(layers[n],x-w/2,y-h/2,w,h)
 }
 fx.draw=()=>{
  if(avatar||low||mode.value==='off')return;
  const a=fx.amount,f=fx.flash,g=fx.grip,now=music.currentTime;
  ctx.save();ctx.globalCompositeOperation='screen';
  for(let i=0;i<10;i++){
   const s=i%2?1:-1,x=836+s*(i*88+62*sin(stageClock.time*.41+i)+f*230);
   cloud(0,x,731+38*cos(stageClock.time*.63+i),775,310+178*a,(.064+.14*fx.air+.265*a)*(1-.8*hero));
   if(hero>.01)cloud(1,x,759+27*cos(stageClock.time*.37+i),755,368,hero*.037)
  }
  for(const jet of showFX.fireLights)cloud(1,jet.x,711,420,360,jet.power*.43);
  if(a>.001){
   for(const eye of eyes)glow(...screen(eye),41,a*eyeLight(eye),.52);
   const points=palms.map(screen);
   const cx=(points[0][0]+points[1][0])/2,cy=(points[0][1]+points[1][1])/2;
   ctx.globalCompositeOperation='lighter';
   for(const [x,y] of points){
    const power=a*(.58+.42*fx.bass);
    glow(x,y,93+fx.bass*78,power);glow(x,y,38,power);
    const tx=836+(cx-836)*g,ty=765+(cy-765)*g;
    ctx.save();ctx.shadowColor='#ff982d';ctx.shadowBlur=10;
    for(let j=0;j<7;j++){
     ctx.globalAlpha=a*(.22+.68*fx.piano)*(1-f);ctx.beginPath();ctx.moveTo(x,y);
     for(let i=1;i<=42;i++){
      const u=i/42,r=sin(pi*u)*(12+j*6)*(1+fx.piano);
      ctx.lineTo(x+(tx-x)*u+r*sin(u*7+now*4+j),y+(ty-y)*u+r*cos(u*9+now*3+j*.8))
     }
     ctx.strokeStyle=j%2?'#ffae39':'#ffeda5';ctx.lineWidth=j===0?3:1.25;ctx.stroke()
    }ctx.restore()
   }
   glow(cx,cy,255,a*g*(.55+.44*fx.bass));
   if(f>0){
    for(let j=0;j<13;j++){
     const u=j*2.4,r=(70+fx.age*390)*(.63+.36*sin(j*31));
     cloud(2,cx+cos(u)*r,cy+sin(u)*r*.59,430,345,f*.29)
    }
    ctx.globalCompositeOperation="screen";cloud(2,836,700,1650,620,f*.68);glow(cx,cy,340,f)
   }
  }
  ctx.restore()
 };
 return fx
})();

const collar=group(torso);collar.add(head);
const coreSeat=group(torso,0,-.55,.971);core.scale.setScalar(.782);coreSeat.add(core);core.position.set(0,0,0);
const mantle=group(torso);
ell(mantle,black,0,.82,.076,1.17,.42,.39);
 for(const side of [-1,1]){
  for(let i=0;i<4;i++){
   const y=.53+.055*i;
   tube(mantle,i===2?gold:black,.032,[side*.32,1.2,.24],[side*.53,.91,.35],[side*.9,y+.11,.34],[side*1.36,y,.13]);
  }
  ell(mantle,black,side*.96,.67,.073,.58,.225,.27).rotation.z=-side*.21;
 }
ell(mantle,black,0,1.11,.022,.493,.49,.36);
for(const s of [-1,1]){
 for(let i=0;i<13;i++){
  let d=i/12;
  tube(mantle,i===1||i===7?gold:i%3?black:silver,.036,[s*(.16+d*.24),1.63,.23-d*.19],[s*(.32+d*.13),1.19,.23],[s*(.42+d*.34),.91,.25],[s*(.39+d*.65),.84,.25],[s*(.27+d*.13),.35,.58])
 }
}


// Genesis panels follow the same joints as the original shoulder and neck.
const neck17=group(torso),panels17=[];
grid(neck17,black,56,22,(u,v)=>{
 const angle=(u-.5)*2*pi,r=.37+.28*(1-v)**3+.09*v*v;
 return [r*sin(angle),.17+1.23*v,.09+.84*r*cos(angle)]
});
for(const {s,shoulder} of arms){
 const panel=group(shoulder);panels17.push(panel);
 // A rolled ceramic shell with a cutaway above the arm bearing.
 function shield(u,v){
  const a=-1.32+2.89*u,b=-1.34+v*(2.33-.35*Math.sin(u*pi)**2);
  return [s*(.025+.827*sin(a)*cos(b)+.24*v*(u-.5)),.025+.838*cos(a)*cos(b)-.20*u-.14*v,.805*sin(b)+.06];
 }
 grid(panel,pearl,42,24,shield);
 for(const v of [.989,1])tube(panel,v===1?black:gold,v===1?.023:.008,...Array.from({length:29},(_,k)=>shield(k/28,v)));
 const join=u=>shield(.34+.045*u,u);
 tube(panel,black,.014,...Array.from({length:23},(_,i)=>join(i/22)));
 for(const i of [.74,.84,.94])ell(panel,gold,...join(i),.018,.018,.018);
 for(let i=0;i<7;i++){
  const f=i/6;
  tube(neck17,i===2?gold:i%2?black:silver,i===2?.012:.032,
   [s*(.25+.19*f),1.29,.33-.24*f],[s*(.3+.12*f),.86,.35-.15*f],
   [s*(.37+.4*f),.54,.48-.15*f],[s*(.49+.48*f),.27,.60-.26*f],
   [s*(.44+.71*f),.05,.72-.33*f])
 }
 // Taper the shoulder into the throat, leaving gaps for the tendons.
 grid(neck17,black,22,22,(u,v)=>{
  const angle=(v-.5)*pi*1.4;
  return [s*(.24+1.66*u),.62+.29*(1-u)**5+.33*cos(angle)+.025*sin(u*pi),.46*sin(angle)-.05]
 });
 tube(neck17,silver,.034,[s*.41,.81,.25],[s*.64,.62,.23],[s*.96,.56,.17],[s*1.46,.6,.18],[s*1.9,.72,.24]);
}
for(const s of [-1,1]){
 grid(neck17,pearl,32,22,(u,v)=>{
  const a=(v-.5)*2.95;
  return [s*(.58+1.23*u),.72+.31*cos(a)+.09*(1-u)**4-.09*sin(pi*u),.55*sin(a)-.11]
 });
}

// Cache the studio lighting on spheres for software-only WebGL implementations.
if(soft){
 const studio=new T.Scene(),probe=new T.OrthographicCamera(-1,1,1,-1,.1,9);
 probe.position.z=4;studio.environment=tex;
 for(let o of world.children)if(o.isLight)studio.add(o.clone());
 const ball=mesh(studio,new T.SphereGeometry(1.025,52,40),pearl);
 renderer.setSize(160,160);const cache=new Map();
 for(let m of [pearl,silver,black,gold,dark,lips,liner,iris]){
 ball.material=m;renderer.render(studio,probe);
 let c=document.createElement('canvas');c.width=c.height=160;c.getContext('2d').drawImage(renderer.domElement,0,0);
 let map=new T.CanvasTexture(c);
 cache.set(m,new T.ShaderMaterial({side:T.DoubleSide,uniforms:{cap:{value:map}},
 vertexShader:'varying vec2 uvn; void main(){vec4 v=modelViewMatrix*vec4(position,1.); vec3 N=normalize(normalMatrix*normal);vec3 Z=normalize(-v.xyz);vec3 X=normalize(vec3(Z.z,0.,-Z.x));uvn=.5+.49*vec2(dot(N,X),dot(N,cross(Z,X)));gl_Position=projectionMatrix*v;}',
 fragmentShader:'uniform sampler2D cap; varying vec2 uvn; void main(){gl_FragColor=vec4(texture2D(cap,uvn).rgb,1.);}'}))
 }
 world.traverse(o=>{if(cache.has(o.material)){o.userData.original=o.material;o.material=cache.get(o.material)}});
 renderer.setSize(1152,648);
}

// Origin's armature drives both rendering modes.
const cinema=(()=>{
 const added=[],sliders=[],details=parent=>{const o=group(parent);added.push(o);return o};
 const harness=details(torso),jewels=details(head);
 ell(harness,black,0,-1.91,-.24,1.06,1.34,.83);
 for(const s of [-1,1]){
  for(let j=0;j<5;j++){
   const offset=j*.081;
   tube(harness,j===2?gold:j%2?black:silver,.038,
    [s*(.69+offset),-1.01,.39],[s*(.69+offset),-1.64,.31],[s*(.73+offset),-2.02,.24],[s*(1.19+offset),-2.65,.07])
  }
  ell(harness,black,s*1.16,-2.85,-.38,.67,1.08,.65).rotation.z=s*.46;
  ell(harness,pearl,s*1.39,-2.91,-.48,.58,.98,.57).rotation.z=s*.46
 }
 for(const {s,hand,shoulder,upper,lower,digits} of arms){
  const hub=details(shoulder),fore=details(lower),palm=details(hand);
  // Curved ceramic pauldrons open toward the ball joint.
  const pauldron=details(shoulder);
  function arch(u,v){
   const theta=-.68+2.35*u,phi=-1.33+v*(2.32-.39*sin(pi*u));
   return [s*(.07+.753*sin(theta)*cos(phi)),.12+.722*cos(theta)*cos(phi)-.14*u,.69*sin(phi)-.045]
  }
  grid(pauldron,pearl,32,19,arch);
  for(const v of [.954,1])tube(pauldron,v===1?black:gold,v===1?.021:.006,...Array.from({length:26},(_,i)=>arch(i/25,v)));
  for(const u of [.4,.44,.48])ell(pauldron,black,...arch(u,.9),.013,.013,.013)
  for(let j=0;j<7;j++){
   const h=j/6;
   tube(harness,j===3?gold:j%2?black:silver,.022+.006*(j%3),
     [s*(.19+h*.21),1.34,.29-h*.18],[s*(.23+h*.24),.79,.37-h*.16],
     [s*(.4+h*.49),.38,.61-h*.18],[s*(.24+h*.4),-.21,.92-h*.075]);
   tube(hub,j%3?black:gold,.021,[s*(.19+j*.05),.38,.22],[s*.56,.25-j*.052,.24],[s*.48,-.24,.23-j*.061]);
  }
  for(let i=0;i<18;i++){
   let a=i*pi/9;
   ell(hub,i%3?black:gold,.43*sin(a),.43*cos(a)-.032,.418,.031,.042,.035,unit).rotation.z=-a;
  }
  for(let side of [-1,1]){
   const anchor=group(shoulder,side*.35,-.27,.29),end=group(upper,side*.25,.24,1.35);
   const ram=details(world);
   shell(ram,black,[[.061,0],[.078,.08],[.078,.54],[.07,.59],[.055,.61]]);
   for(let z of [.12,.16,.48,.55])ring(ram,z===.48?gold:silver,0,0,z,.078,.009);
   const rod=shell(ram,silver,[[.041,0],[.041,1]],0,0,0);
   ell(ram,gold,0,0,0,.09,.09,.09);
   sliders.push({anchor,end,ram,rod});
   tube(fore,black,.034,[side*.29,0,.04],[side*.38,.09,.34],[side*.33,.09,1.1],[side*.16,.08,1.92]);
   tube(fore,gold,.012,[side*.26,.13,.06],[side*.32,.14,.39],[side*.32,.11,1.1],[side*.16,.09,1.95]);
  }
  for(let j=0;j<5;j++){
   const knuckle=details(digits[j][0]),tip=details(digits[j][2]);
   ring(knuckle,silver,0,0,0,.093,.014).rotation.y=pi/2;
   ell(knuckle,gold,.092*s,0,0,.014,.042,.042);
   ell(tip,black,0,.059,.119,.049,.015,.067);
   if(j!==4)tube(palm,j%2?gold:black,.013,[s*(j-1.5)*.07,.17,.14],[s*(j-1.5)*.126,.236,.38],[s*(j-1.5)*.181,.108,.62])
  }
  for(let i=0;i<4;i++){
   const d=.023*i;
   tube(jewels,i===1?gold:black,.012,[s*.64,.55,-.15-d],[s*.81,.14,-.07-d],[s*.792,-.27,-.034-d],[s*.63,-.62,-.2-d]);
  }
  for(let i=0;i<5;i++)ell(jewels,i===0?gold:black,...front(s*(.492+.019*i),-.243+.006*i,.005),.006,.006,.007);
 }
 const lights={style17,rest17,leftJoint:{value:V()},rightJoint:{value:V()},source:{value:V()},leftPalm:{value:V()},rightPalm:{value:V()},skull:{value:V()},power:{value:0},surge:{value:0},violet:{value:0}};
 // Studio strip reflections, GGX highlights and local light falloff in world space.
 function finish(color,metal,rough){
  return new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...lights,base:{value:new T.Color(color)},metal:{value:metal},rough:{value:rough}},
   vertexShader:`varying vec3 W,N,P;
   void main(){vec4 w=modelMatrix*vec4(position,1.);W=w.xyz;P=position;N=normalize(vec3(vec4(normalMatrix*normal,0.)*viewMatrix));gl_Position=projectionMatrix*viewMatrix*w;}`,
   fragmentShader:`varying vec3 W,N,P;uniform float style17,rest17;uniform vec3 leftJoint,rightJoint;uniform vec3 base,source,leftPalm,rightPalm,skull;uniform float metal,rough,power,surge,violet;
   float sat(float v){return clamp(v,0.,1.);}
   float sq(float a){return a*a;}
   float hash(vec3 v){v=fract(v*.1031);v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);}
   vec3 localLight(vec3 diff,vec3 n,vec3 r,vec3 delta){
    float d=dot(delta,delta);vec3 dir=normalize(delta);
    return (diff*max(0.,dot(dir,n))+.76*pow(max(0.,dot(dir,r)),15.))/(.17+d);
   }
   void main(){
    vec3 v=normalize(cameraPosition-W),n=normalize(N);if(dot(n,v)<0.)n=-n;
    vec3 r=reflect(-v,n),l=normalize(vec3(-.57,1.,.49)),h=normalize(l+v);
    float nv=sat(dot(n,v)),nl=sat(dot(n,l)),nh=sat(dot(n,h));
    float grain=hash(floor(P*880.))-.5;
    float brushed=sin(dot(P,vec3(10.7,38.,4.2))+1.9*sin(P.x*19.))*sin(12.*P.y+P.z*13.);
    float a=clamp(rough+.036*grain+.037*brushed,.075,.5),k=sq(a+1.)*.125;
    float distribution=sq(a)/(3.14159*sq(sq(nh)*(sq(a)-1.)+1.));
    vec3 f0=mix(vec3(.045),base,metal);
    vec3 fres=f0+(1.-f0)*pow(1.-nv,5.);
    float occ=.38+.62*smoothstep(.97,1.8,length(W-skull));
    occ*=.6+.4*smoothstep(.13,.39,length(W.xy-source.xy));
    vec3 indirect=vec3(.021,.018,.016)+vec3(.143,.17,.22)*smoothstep(-.36,.83,r.y);
    indirect+=vec3(3.8,4.1,4.5)*exp(-sq((r.y-.68)/(.045+a*.31)))*smoothstep(-.7,.2,r.z);
    indirect+=vec3(2.,2.12,2.25)*exp(-sq((r.x+.81)/(.027+.17*a)))*smoothstep(.1,.6,r.z);
    indirect+=vec3(1.,.4,.09)*(1.4+2.*power)*exp(-sq((r.y+.23)/(.017+.17*a)))*(.48+.52*cos(48.*r.x));
    indirect+=vec3(1.,.46,.18)*4.*smoothstep(.65,1.,abs(r.x))*smoothstep(.1,.65,-r.z);
    vec3 diff=(1.-metal)*base;
    vec3 c=diff*(vec3(.108,.088,.082)+vec3(.59,.64,.73)*nl+.075*max(n.y,0.));
    c+=fres*indirect*(.88-.33*metal)+f0*distribution*nl*.31/((nv*(1.-k)+k)*(nl*(1.-k)+k));
    float selfShade=1.-.56*exp(-sq((length(W.xy-source.xy)-.49)*5.))*smoothstep(-.55,-.08,W.z-source.z)*step(W.z,source.z);
    c*=occ*selfShade;
    vec3 toCore=source-W;
    float spill=exp(-2.58*length(toCore));
    c+=vec3(1.,.29,.047)*((.068+.26*power)*localLight(diff,n,r,toCore)+spill*(.35+.79*power)*(.27+max(0.,n.z)));
    c+=vec3(.9,.51,.19)*(.028+.03*brushed)*pow(1.-nv,2.);
    c+=mix(vec3(1.,.44,.08),vec3(.7,.2,1.),violet)*surge*(localLight(diff,n,r,leftPalm-W)+localLight(diff,n,r,rightPalm-W));
    c+=vec3(1.,.39,.115)*pow(1.-nv,5.)*.18;
    if(style17>.5){
     // Contact falloff around the live joints in world space.
     float hub=min(length(W-leftJoint),length(W-rightJoint));
     float palm=min(length(W-leftPalm),length(W-rightPalm));
     float throat=(1.-smoothstep(.4,1.25,abs(W.x-skull.x)))*smoothstep(.18,.85,W.y-source.y)*(1.-smoothstep(.9,1.6,length(W-skull)));
     float pocket=1.-smoothstep(.38,.83,hub);
     float sternum=1.-smoothstep(.4,1.65,length(toCore));
     float finger=1.-smoothstep(.18,.46,palm);
     float metalShade=mix(.72,.45,metal);
     c*=metalShade*(1.-.73*throat)*(1.-.82*pocket)*(1.-.35*sternum)*(1.-.36*finger);
     c*=1.-.32*rest17*(1.-smoothstep(.0,.88,n.y));
     c+=vec3(.056,.022,.004)*pow(1.-nv,3.)*(.45+.55*grain);
    }
    c=1.-exp(-c*1.11);
    gl_FragColor=vec4(pow(max(c,vec3(0.)),vec3(.5))+.019*grain,1.);
   }`})
 }
 const surfaces=new Map([[pearl,finish(0xe6dcd2,.21,.26)],[silver,finish(0x827a76,.975,.11)],[black,finish(0x29252a,.84,.2)],[gold,finish(0xc08441,.91,.16)]]);
 // Batch rigid trim by its parent and finish, leaving each moving joint independent.
 const trimSphere=new T.SphereGeometry(1,10,7);
 for(const parent of added){
  const batches=new Map();
  for(const o of parent.children){
   if(!o.isMesh||sliders.some(item=>item.rod===o))continue;
   if(o.geometry===sphere)o.geometry=trimSphere;
   if(!batches.has(o.material))batches.set(o.material,[]);
   batches.get(o.material).push(o)
  }
  for(const [material,list] of batches){
   if(list.length<2)continue;
   const coords=[],normals=[],indices=[];
   for(const o of list){
    o.updateMatrix();const g=o.geometry.clone().applyMatrix4(o.matrix),offset=coords.length/3;
    coords.push(...g.attributes.position.array);normals.push(...g.attributes.normal.array);
    for(const id of g.index.array)indices.push(id+offset);
    parent.remove(o);g.dispose()
   }
   const geom=new T.BufferGeometry();
   geom.setAttribute('position',new T.Float32BufferAttribute(coords,3));
   geom.setAttribute('normal',new T.Float32BufferAttribute(normals,3));geom.setIndex(indices);mesh(parent,geom,material)
  }
 }
 const smoked=finish(0x98775f,.21,.26),umber=new T.Color(0x755845);
 const pieces=[];
 world.traverse(o=>{const material=surfaces.get(o.userData.original||o.material);if(material)pieces.push([o,o.material,material])});
 const picker=$('renderMode');
 function select(){
  cinematic=picker.value==='cinematic';
  for(const [o,before,after] of pieces)o.material=cinematic?after:before;
  for(const o of added)o.visible=cinematic;
  quality.value=cinematic?1:0;
  const width=cinematic?(soft?1088:innerWidth<800?1536:1920):(soft?1152:1672);
  renderer.setSize(width,Math.round(width*9/16),false);
  head.scale.set(cinematic?1.145:1.13,cinematic?1.123:1.095,1.095);
  head.position.y=cinematic?1.875:1.89;
  for(let j=0;j<=142;j++)for(let i=0;i<=192;i++){
   let k=j*193+i;
   vert.setXYZ(k,...face(Math.sinh((i/192-.5)*4.5)*pi/Math.sinh(2.25),-.998+2.098*j/142))
  }
  vert.needsUpdate=true;mask.geometry.computeVertexNormals();
  for(const {hand,digits,cap} of arms){
   if(cinematic)cap.scale.set(.59,.4,.54);else cap.scale.set(.72,.51,.68);
   hand.scale.setScalar(cinematic?1.12:1);
   digits.forEach((bones,j)=>bones[0].scale.z=cinematic?[1.04,1.09,1.03,.96,.97][j]:1)
  }
  try{localStorage.setItem('vesper13-render',picker.value)}catch{}
 }
 try{if(localStorage.getItem('vesper13-render')==='classic')picker.value='classic'}catch{}
 picker.onchange=select;select();
 return ()=>{
  if(!cinematic)return;
  for(const {anchor,end,ram,rod} of sliders){
   const a=anchor.getWorldPosition(V()),b=end.getWorldPosition(V());
   orient(ram,a,b);rod.scale.z=a.distanceTo(b)
  }
  smoked.uniforms.base.value.copy(surfaces.get(pearl).uniforms.base.value).lerp(umber,hero);
  for(const [o,,m] of pieces)if(o.userData.bib)o.material=hero>.001?smoked:m;
  arms[0].shoulder.getWorldPosition(lights.leftJoint.value);arms[1].shoulder.getWorldPosition(lights.rightJoint.value);core.getWorldPosition(lights.source.value);head.getWorldPosition(lights.skull.value);
  arms[0].hand.getWorldPosition(lights.leftPalm.value);arms[1].hand.getWorldPosition(lights.rightPalm.value);
  lights.power.value=.12+energy+.49*pulse;lights.surge.value=ritual.amount*(.12+.36*ritual.bass)+ritual.flash;lights.violet.value=ritual.flash;
 }
})();

let orbit=0,aim=0,drag=null,dragged=false,breath=0,clock3=0,drive=0,nod=0,avg=0,prev=0,hit=0,period=.469,phase=0;
stage.style.touchAction='none';
stage.onpointerdown=e=>{drag=[e.clientX,aim];dragged=false;stage.setPointerCapture(e.pointerId)};
stage.onpointermove=e=>{if(drag){let d=e.clientX-drag[0];if(Math.abs(d)>4)dragged=true;aim=Math.max(-.68,Math.min(.68,drag[1]+d/innerWidth*1.7))}};
stage.onpointerup=stage.onpointercancel=()=>drag=null;
stage.setAttribute('aria-label','3D stage. Drag to orbit, press R to center.');stage.title='Drag to orbit · R to recenter';
window.addEventListener('keydown',e=>{if(e.key.toLowerCase()==='r')aim=0});
const clickStage=stage.onclick;stage.onclick=()=>{if(!dragged)clickStage()};
music.addEventListener('seeking',()=>{hit=phase=prev=avg=0;period=.469});
function orient(o,a,b){o.position.copy(a);o.quaternion.setFromUnitVectors(axis,b.clone().sub(a).normalize())}
let shotMix=1,hero=1;
const narrowness=()=>glass.ease((1.27-innerWidth/innerHeight)/.62);
const eyeLight=eye=>eye.visible?1-eyeShut[eye===eyes[0]?0:1]:0;
function pose(dt,active,b,m,beat){
 const wants=$('shot14').value==='rebirth'&&view.selectedIndex===0;
 shotMix+=((wants?1:0)-shotMix)*(low?1:1-Math.exp(-dt*4));
 hero=view.selectedIndex>=2?0:shotMix*(1-ritual.amount)*(1-danceZoom)*(1-weight);
 const hold17=dormant17();
 const rise17=inputLive?1:glass.ease((music.currentTime-3.2)/4.3);
 const aim17=acid18.stage&&presence17.value==="auto"?1-acid18.rest:presence17.value==='live'?1:hold17?0:Math.max(ritual.amount,rise17*glass.ease((drive+.4*b+.3*m-.09)/.65));
 awake+=(aim17-awake)*(1-Math.exp(-dt*(aim17>awake?4:1.7)));
 settle=genesis?hero*(1-awake):0;rest17.value=settle;
 const still=hero*(.68+.27*cos(clock3*.6));
 const time=music.currentTime,amount=low?.24:1;
 let step=inputLive?dt:Math.min(1,Math.max(0,time-prev));prev=time;
 avg+=(b-avg)*Math.min(1,step*4);
 if(b>avg+.066&&b>.26&&time-hit>.29){
 let interval=time-hit;
 if(interval>.34&&interval<.79)period+=.32*(interval-period);
 hit=time;nod=1;
 }
 phase+=step/period;if(time===hit)phase+=.24*(Math.round(phase)-phase);
 let beats=acid18.enabled()?acid18.beat:transport.usesTrackAnalysis||inputLive?phase:time*128/60;
 let rhythm=transport.usesTrackAnalysis||inputLive?nod:Math.pow(.5+.5*cos(2*pi*(beats-.15)),3);
 nod*=Math.exp(-step*6);
 drive+=(Math.min(1,b*.72+m*.94)-drive)*(1-Math.exp(-step*5));
 let power=amount*drive*(1-danceZoom*.92)*(1-still)*(1-.97*settle)*(1-acid18.halt);
 clock3+=dt*(.93+drive*.46);breath=sin(clock3*1.41);
 let cycle=beats*pi/8,sw=sin(cycle),lean=power*Math.pow(sw,2);
 const gd=acid18.enabled()||hold17||ritual.amount>.01?Infinity:glass.age(),smooth=glass.ease,press=smooth((gd+5.6)/3.15)*(1-smooth(gd/1.65)),surge=smooth(gd/.85)*(1-smooth((gd-1)/3))*(1-smooth(ritual.amount/.01));lean=lean*(1-press)+.98*surge;
 hero*=(1-press)*(1-surge);
 torso.position.set(.137*power*sin(cycle*.5),.057*breath-.085*rhythm*power-.11*lean,.28*lean);
 torso.rotation.set(.042+.163*lean+.018*breath,-.196*power*sw+.028*sin(clock3*.54),.064*power*cos(cycle));
 torso.scale.set(1+.012*breath,1+.013*breath,1+.033*breath);
 // Lengthen the torso below the collar while keeping the head rig at its original scale.
 const stretch=1+.345*hero;
 torso.scale.y*=stretch;torso.position.y-=1.875*(stretch-1);
 collar.scale.y=1/stretch;collar.position.y=1.875*(1-1/stretch);
 coreSeat.scale.y=1/stretch;
 neck17.visible=genesis;for(const p of panels17)p.visible=genesis;
 core.scale.setScalar(genesis?.716:.782);
 head.scale.set((cinematic?1.145:1.13)*(genesis?1.025:1),(cinematic?1.123:1.095)*(genesis?1.03:1),1.095);
 mantle.visible=!genesis&&hero>.001;mantle.scale.x=1+.17*hero;mantle.scale.z=hero;mantle.scale.y=hero;
 for(const {s,shoulder,socket,cap} of arms){
  socket.rotation.y=s*(genesis?.94:.29);socket.position.z=genesis?.32:.46;
  cap.visible=!genesis;
  shoulder.scale.set(1+.245*hero,1-.14*hero,1+.12*hero);
  shoulder.position.x=s*(1.96+(genesis?.018:.137)*hero);shoulder.position.y=.43-.038*hero
 }
 head.rotation.set(.051+.094*power*rhythm+.068*sin(cycle*2)*power-.06*breath-.145*lean,.34*sw*power+.09*sin(clock3*.46),-.13*cos(cycle)*power-.026*breath);
 head.rotation.y+=( -.46-head.rotation.y)*press;head.rotation.x+=(-.01-head.rotation.x)*press;torso.rotation.y+=.14*press;torso.position.z+=.53*surge;
 perform(dt,press);direct(dt,press);
 porcelain.uniforms.brow.value=lift;porcelain.uniforms.heat.value=energy+ritual.flash;
 const originPose=(1-weight)*(1-press)*(1-ritual.amount)*(1-Math.min(1,.77*power+lean*.26));
 head.rotation.x-=originPose*(avatar?.085:cinematic?.162:.185);
 head.rotation.y*=1-.68*originPose;
 head.rotation.x-=.085*hero;
 head.rotation.x+=settle*(.067-.4*(head.rotation.x+.24));
 head.rotation.y*=1-.78*settle;
 head.rotation.z*=1-.7*settle;head.rotation.z*=1-.68*hero;
 if(acid18.stage){
  head.rotation.z+=.174*acid18.smirk;
  head.rotation.x+=.09*acid18.smirk+.13*acid18.close;
  head.rotation.y+=.19*acid18.gesture*sin(acid18.beat*pi/4);
  head.rotation.y*=1-acid18.halt;
 }
 spine.position.x=torso.position.x*.72;spine.rotation.z=torso.rotation.z*.23;
 core.rotation.z=clock3*.27+beats*.23;fire.intensity=.19+energy*.5+beat*1.65;
 torso.updateMatrixWorld(true);
 for(let {s,hand,upper,lower,shoulder,digits} of arms){
 let reach=power*Math.max(Math.max(0,(s*sw+.26)/1.26)**1.35,Math.max(0,-cos(cycle*.5))**14*.87),side=s*sin(cycle*.5)*power;
 let a=shoulder.getWorldPosition(V()),target=V(s*(3.19-2.39*reach+.31*side),-1.24+1.32*reach+.2*power*cos(cycle*2)+.07*breath+.113*rhythm*power,1.74+2.93*reach+.22*side);
 let contact=tracked?.mode===4&&weight>.1?handSide:-1,touch=s===contact?press:0;target.lerp(V(contact*(2.46-.59*narrowness()),.19,3.54),touch);if(s===contact)target.lerp(V(1.7*contact,-.25,5.5),surge);
 
 const ra=ritual.amount,gr=ritual.grip;
 target.lerp(V(s*((cinematic?3.77:3.92)*(1-narrowness())+2.29*narrowness()),-1.87+.085*breath,1.84),originPose);
 target.lerp(V(s*4.11,-2.42+.042*breath,1.46),hero*originPose);
 target.lerp(V(s*((3.06-.84*narrowness())*(1-gr)+.76*gr),-.36+.24*gr+.095*sin(time*3+s),3.28+.42*gr),ra);
 const planted=settle*(1-ra)*(1-touch)*(1-surge);
 target.lerp(V(s*(4.09-1.17*narrowness()),-2.23,1.64),planted);
 hand.scale.setScalar(1+.16*planted);
 const [amplitude,wave,offset]=acid18.hand(s);
 const stop18=s===-1?acid18.halt:0;
 const conduct=amplitude*(1-ra)*(1-touch)*(1-settle);
 if(conduct)target.lerp(V(s*(2.86-.85*narrowness()-.68*wave),-.75+1.24*wave+offset,2.67+.67*wave),conduct);
 if(stop18)target.lerp(V(s*(2.56-.83*narrowness()),.13,3.26),stop18);
 let dir=target.sub(a),dist=Math.min(dir.length(),4.04);dir.normalize();
 let wrist=a.clone().addScaledVector(dir,dist),pole=V(s*.96,-1,-.68);pole.addScaledVector(dir,-pole.dot(dir)).normalize();
 let along=(2.02**2-2.05**2+dist**2)/(2*dist);
 let elbow=a.clone().addScaledVector(dir,along).addScaledVector(pole,Math.sqrt(2.02**2-along**2));
 let mimic=moveArm(s,a,elbow,wrist,dt);orient(upper,a,elbow);orient(lower,elbow,wrist);
 hand.position.copy(wrist);hand.rotation.set(.118-.29*reach+.088*rhythm*power,s*(-.086-.29*reach),s*(.094+.52*reach+.13*side),'YXZ');
 hand.quaternion.slerp(new T.Quaternion().setFromEuler(new T.Euler(.103,s*.28,.08*s,'YXZ')),originPose);
 if(touch)hand.quaternion.slerp(new T.Quaternion().setFromEuler(new T.Euler(-.92,.13*contact,.34*contact,"YXZ")),touch);
 hand.quaternion.slerp(new T.Quaternion().setFromEuler(new T.Euler(-1.32+.52*gr,-s*(.2+.62*gr),s*(.17+.74*gr),'YXZ')),ra);
 hand.quaternion.slerp(new T.Quaternion().setFromEuler(new T.Euler(.135,s*.26,.025*s,'YXZ')),planted);
 if(conduct||stop18)hand.quaternion.slerp(new T.Quaternion().setFromEuler(new T.Euler(-1.31+.38*wave*(1-stop18),-s*.38,s*.17,'YXZ')),Math.max(conduct,stop18));
 if(mimic){
 const dir=wrist.clone().sub(elbow).normalize(),up=V(0,1,0).lerp(V(0,0,-1),Math.abs(dir.y));
 const right=up.cross(dir).normalize();
 if(right.lengthSq()>.01)hand.quaternion.slerp(new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(right,dir.clone().cross(right),dir)),mimic)
 }
 digits.forEach((bones,j)=>bones.forEach((q,k)=>q.rotation.x=(.101+.107*k+.08*sin(cycle*2+j)+.23*power*(1-reach)+.1*rhythm*power)*(j===4?.8:1)-.116*reach));
 if(cinematic)digits.forEach((bones,j)=>{
  const curl=.055*sin(clock3*2.2+j*.84+s)+power*.16*sin(cycle*3+j*.63+s)+.12*reach*(j/4);
  bones.forEach((q,k)=>q.rotation.x+=curl*(1-.16*k)*(1-touch)*(1-ra));
  bones[0].rotation.y=s*(j===4?-.09:(j-1.5)*.033)*(1-.54*reach);
 });
 else digits.forEach(bones=>bones[0].rotation.y=0);
 if(conduct||stop18)digits.forEach((bones,j)=>bones.forEach((bone,k)=>{
  const curl=.06+(1-stop18)*(.16+.15*sin(4*wave+j+k));
  bone.rotation.x+=(curl-bone.rotation.x)*Math.max(conduct,stop18)
 }));
 if(planted)digits.forEach((bones,j)=>bones.forEach((bone,k)=>{
   if(!k)bone.rotation.y+=s*(j===4?-.13:(j-1.5)*.14)*planted;
   const curl=[.15,.42,.27][k]+.045*sin(clock3*.9+j)*Math.pow(Math.max(0,sin(clock3*.78)),6);
   bone.rotation.x+=(curl-bone.rotation.x)*planted
 }));
 if(ra)digits.forEach((bones,j)=>bones.forEach((q,k)=>q.rotation.x+=(.075+.36*gr+.08*sin(time*3+j+k)-q.rotation.x)*ra));
 if(touch)digits.forEach((bones,j)=>bones.forEach((q,k)=>q.rotation.x+=((j===0?-.03:j===4?.43:.83+k*.12)-q.rotation.x)*touch));
 }
 orbit+=(aim-orbit)*(1-Math.exp(-dt*6));let yaw=orbit+(1-danceZoom)*sin(clock3*.39)*(.025+.096*power);
 let radius=12.35-.45*lean+.23*cos(cycle)*power+(2.6*narrowness());
 yaw*=1-press;radius+=(12.35+(2.6*narrowness())-radius)*press;
 radius+=danceZoom*(5.3+6.7*narrowness());
 cam.position.set(radius*sin(yaw),-1.24+.21*power*sin(cycle)*(1-press),radius*cos(yaw));cam.lookAt(0,0,0);
 cameraShot(time,press);
 if(hero>0){
  const r=12.85+.14*sin(clock3*.23);
  cam.position.lerp(V(r*sin(orbit),-.77,r*cos(orbit)),hero);
  cam.lookAt(0,-.541*hero,0)
 }
 if(ritual.amount){cam.position.lerp(V(orbit*3,-.54,14.25+2.95*narrowness()),ritual.amount);cam.lookAt(0,.32*ritual.amount-.541*hero*(1-glass.ease(ritual.amount/.60)),0)}
 cinema();renderer.render(world,cam);if(soft)gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
}
function screen(o){let q=o.getWorldPosition(V()).project(cam);return [836*(1+q.x),470.5*(1-q.y)]}
function renderBot(beat){
 ctx.globalCompositeOperation='source-over';
 if(hero>.01){
  ctx.save();ctx.globalAlpha=hero*(genesis?.36:.96);
  const rim=ctx.createRadialGradient(836,301,211,836,301,531);
  rim.addColorStop(0,'#b6682d00');rim.addColorStop(.34,'#db702c5d');rim.addColorStop(1,'#f6852900');
  ctx.fillStyle=rim;ctx.fillRect(0,0,1672,941);ctx.restore()
 }
 if(settle>.01){
  ctx.save();ctx.globalCompositeOperation='source-over';
  for(const tip of tips){
   const [u,v]=screen(tip),y=804;
   const contact=Math.max(0,1-Math.abs(y-v)/102)*settle;
   if(!contact)continue;
   ctx.save();ctx.translate(u,y);ctx.scale(1,.24);
   const shadow=ctx.createRadialGradient(0,0,0,0,0,44);
   shadow.addColorStop(0,'rgba(12,6,4,'+.74*contact+')');shadow.addColorStop(1,'transparent');
   ctx.fillStyle=shadow;ctx.fillRect(-44,-44,88,88);ctx.restore()
  }
  ctx.restore()
 }
 ctx.drawImage(renderer.domElement,0,0,1672,941);
 if(!avatar)ctx.drawImage(frontLayer,0,0);
 ctx.globalCompositeOperation='lighter';
 for(let i=0;i<tips.length;i++){
 let [u,v]=screen(tips[i]);let a=(.18+high*.87+beat*.52)*drive;
 if(v>698||a<.01)continue;
 glow(u,v,11+high*32,a);
 for(let k=0;k<5;k++){
 let d=(k/5+stageClock.time*1.21+i*.31)%1;
 ctx.globalAlpha=Math.min(1,a*(1-d));let x=u+sin(k*3+i)*d*31,y=v+96*d*d;
 line(x,y,x+sin(i+k),y+6*d,'#ffb653',1.6)
 }
 ctx.globalAlpha=1;
 }
 let [x,y]=screen(core);const lightLevel=Math.min(1,.55*energy+.67*beat);
 glow(x,y,44+32*lightLevel,(.4+.23*lightLevel)*(genesis?.70:1));
 glow(x,y,113+64*lightLevel,(.14+.16*lightLevel)*(genesis?.58:1),.032);
 for(let eye of eyes){let [u,v]=screen(eye);if(eye.visible){const open=eyeLight(eye)*(1-.96*settle);
 glow(u,v,22+12*mid,(.025+.36*mid+ritual.amount*.38+1.22*hero)*open,.23+.23*open);
 glow(u,v,46,(.22*mid+.49*hero)*open,.06)}}
}

const frontLayer=document.createElement('canvas');frontLayer.width=1672;frontLayer.height=941;
function plate(){
 const c=frontLayer.getContext('2d');c.drawImage(art,0,0);c.globalCompositeOperation='destination-in';
 let f=c.createLinearGradient(0,697,0,805);f.addColorStop(0,'#0000');f.addColorStop(.48,'#0003');f.addColorStop(1,'#000');c.fillStyle=f;c.fillRect(0,0,1672,941)
}
if(art.complete)plate();else art.onload=plate;

// Backlit audience. Sizes below are relative to one head width.
// The DJ shares the robot's beat clock. Cue the crowd on phrase changes.
function djCue(b){
 const ramp=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
 const drop=acid18.enabled()?acid18.impacts.map(t=>(t-38.48)*4/1.7496).find(x=>x>=b-2):transport.usesTrackAnalysis?Math.max(16,16*Math.ceil((b-2)/16)):[16,32,48,80,96,112].find(x=>x>=b-2);
 if(!drop)return {raise:0,both:false,side:1,response:0};
 const t=b-drop,both=acid18.enabled()?true:transport.usesTrackAnalysis?drop%64===0:[32,80,112].includes(drop);
 const strength=(low?0:1)*(transport.usesTrackAnalysis?Math.min(1,drive*1.7):1);
 return {raise:strength*ramp((t+(both?5:3))/2)*ramp((1.6-t)/1.28),both,side:drop%32?1:-1,
 response:strength*ramp((t+1.3)/1.4)*ramp((2-t)/1.6)}
}
function drawDJ(){
 const b=acid18.enabled()?acid18.beat:transport.usesTrackAnalysis?phase:music.currentTime*128/60, cue=djCue(b);
 const m=low?.17:1,a=2*pi*b,groove=m*drive;
 const nod=(.5+.5*cos(a-.85))**2, sway=sin(a/4-.4);
 const x=(5*sway+3*sin(a/8))*groove+sin(a/16)*m*2;
 const y=-30+groove*(3.6*nod+1.15*sin(a/2))-cue.raise*4;
 ctx.save();ctx.translate(840,773);
 // Warm light from behind the booth masks the stationary performer in the plate.
 ctx.beginPath();ctx.rect(-130,-142,260,142);ctx.clip();
 let halo=ctx.createRadialGradient(0,-18,0,0,-18,95);
 halo.addColorStop(0,'#fff5c1');halo.addColorStop(.37,'#ffca66');halo.addColorStop(1,'#ff9e2200');
 ctx.fillStyle=halo;ctx.fillRect(-96,-116,192,116);
 ctx.globalCompositeOperation='lighter';glow(0,-12,106,.18+.28*energy,.73);ctx.globalCompositeOperation='source-over';
 const ink='#180f0d';
 ctx.lineCap='round';ctx.lineJoin='round';
 function stroke(x1,y1,x2,y2,w,c=ink){line(x1,y1,x2,y2,c,w)}
 function oval(x,y,w,h,c=ink){ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,2*pi);ctx.fill()}
 const hx=x+2.4*groove*sin(a/4+.34),hy=y-14+groove*nod*2.5+1.3*m*sin(a/8);
 stroke(x,y,hx,hy,8);
 ctx.fillStyle=ink;ctx.beginPath();ctx.moveTo(-14,4);ctx.lineTo(x-16,y+4);
 ctx.quadraticCurveTo(x-17,y-4,x,y-5);ctx.quadraticCurveTo(x+17,y-4,x+16,y+4);ctx.lineTo(14,4);ctx.fill();
 ctx.save();ctx.translate(hx,hy);ctx.rotate(.14*groove*sway+.1*m*sin(a/8));
 oval(0,0,7.5,9.4);oval(-.4,-4,7.7,6.6);
 ctx.beginPath();ctx.arc(0,-1,9.2,pi,pi*2);ctx.strokeStyle='#120e0c';ctx.lineWidth=1.9;ctx.stroke();
 for(let s of [-1,1]){oval(s*8.3,0,2.4,4.3);stroke(s*9.3,-1,s*9.3,1,1,'#e58939')}
 ctx.restore();
 for(let s of [-1,1]){
  let lift=cue.raise*(cue.both||s===cue.side?1:0);
  let ear=s===-1&&!low?Math.max(0,cos((b-6)*pi/8))**10*(1-lift)*drive:0;
  let sx=x+s*13,sy=y+2,deck=s*(24+10*sin(a/8+s)+5*groove*cos(a/4));
  let wx=deck+(hx+s*10-deck)*ear,wy=-3-groove*(1+sin(a+s))+(hy+3)*ear;
  wx+=(sx+s*(cue.both?21:11)+6*sin(a/4)-wx)*lift+s*20*sin(pi*lift);
  wy+=(sy-35+4*nod-wy)*lift;
  let dx=wx-sx,dy=wy-sy,d=Math.max(.1,Math.hypot(dx,dy));
  let bend=Math.sqrt(Math.max(0,20*20-d*d/4));
  let ex=sx+dx/2+s*bend*Math.sqrt((dy*dy+12)/(d*d+12)),ey=sy+dy/2-s*dx/Math.max(8,d)*bend*Math.tanh(dy/8);

  stroke(sx,sy,ex,ey,7.6);stroke(sx,sy,sx*.37+ex*.63,sy*.37+ey*.63,10);
  stroke(ex,ey,wx,wy,5.6,'#301b12');oval(wx,wy,3.8,3.6);
  if(lift>.35){stroke(wx,wy,wx+s*1.8,wy-10*lift,2.1);stroke(wx,wy,wx-s*4,wy-4*lift,1.8)}
 }
 for(let i=-1;i<=1;i++){
  ctx.fillStyle='#191111';ctx.fillRect(31*i-14,-4,28,5);
  for(let j=0;j<7;j++){ctx.fillStyle=j%2?'#47291d':'#271b16';ctx.fillRect(31*i-11+j*3.5,-6,2,3)}
  ctx.fillStyle='#ffb054';ctx.fillRect(31*i-10,-2,2+6*energy,1)
 }
 ctx.restore()
}

const audience=(()=>{
 let seed=731493;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const clamp=x=>Math.min(1,Math.max(0,x));
 const heads=[],rows=[],hands=[],arms=[];
 function sprite(w,h,size,paint){
  let c=document.createElement('canvas');c.width=w*size;c.height=h*size;
  let k=c.getContext('2d');k.scale(size,size);k.translate(w/2,0);paint(k);return c
 }
 function oval(k,x,y,w,h){k.beginPath();k.ellipse(x,y,w,h,0,0,pi*2);k.fill()}
 function path(k,str,fill,stroke,width){
  let p=new Path2D(str);if(fill){k.fillStyle=fill;k.fill(p)}
  if(stroke){k.lineWidth=width;k.strokeStyle=stroke;k.stroke(p)}
 }
 for(let i=0;i<32;i++)heads.push(sprite(4,5,36,k=>{
  const hair=i%8,coat=['#120f10','#191311','#0c0b0d','#0c090a','#201817'][i%5];
  let rim=['#9a4b25','#ffad52','#6b3720','#bd6b39'][i%4];
  k.scale(i%3?1:-1,1);k.translate(0,.8);
  let g=k.createLinearGradient(-1.6,0,1.6,0);g.addColorStop(0,'#3c2018');g.addColorStop(.2,coat);g.addColorStop(.85,'#09080a');g.addColorStop(1,'#1c1211');
  path(k,'M-1.53 4 Q-1.5 1.52 -1.14 1.37 L-.32 1.03 L-.28 .43 L.28 .4 L.35 1.04 L1.16 1.36 Q1.5 1.53 1.54 4Z',g,rim,.024);
  path(k,'M-1.36 1.7 Q-1.08 1.34 -.72 1.45 Q-.8 1.65 -1.36 1.7 M-.91 1.23 Q0 1.75 .81 1.21 Q0 1.56 -.91 1.23','#30201a');
  if(hair===4||hair===7)path(k,'M-.52 .2 L-.66 1.55 L-.04 2.1 L.65 1.69 L.53 .15Z','#0d0909',rim,.02);
  k.translate(.15*(rand()-.5),.05);k.rotate((rand()-.5)*.45);
  k.fillStyle='#512815';for(let s of [-1,1])oval(k,s*.456,.11,.077,.17);
  let shade=k.createRadialGradient(.11,.28,.1,0,.03,.68);
  shade.addColorStop(0,'#080609');shade.addColorStop(.73,hair===3?'#43211a':'#120d0b');shade.addColorStop(1,rim);
  path(k,'M-.45 .28 Q-.69 -.66 0 -.66 Q.65 -.66 .45 .28 Q.36 .75 0 .75 Q-.37 .75 -.45 .28',shade,rim,.021);
  if(hair===0||hair===1){k.fillStyle='#180e0c';for(let j=0;j<35;j++){let a=pi*j/34;oval(k,.48*cos(a),-.49*sin(a)-.09,.08+rand()*.075,.09+rand()*.06)}}
  if(hair===5){k.fillStyle=shade;oval(k,0,-.52,.287,.262)}
  if(hair===6)path(k,'M-.54 -.04 Q-.56 -.71 .05 -.69 Q.48 -.69 .56 -.22 L.79 -.1 L.58 -.04 Q.04 -.2 -.54 -.04','#1b1414',rim,.023);
  if(hair===2)path(k,'M-.47 -.03 Q.13 -.18 .48 -.03 L.47 .08 Q0 -.05 -.47 .09Z','#3e2520');
 }));
 for(let i=0;i<4;i++){
  let rim=['#934322','#e58738','#65412d','#9c532e'][i];
  arms.push(sprite(1,2,34,k=>{
   let g=k.createLinearGradient(-.26,0,.25,0);g.addColorStop(0,rim);g.addColorStop(.22,'#291612');g.addColorStop(.8,'#120b09');g.addColorStop(1,'#5d311d');
   path(k,'M-.236 .23 Q-.21 -.04 .02 .02 Q.25 0 .25 .28 L.14 1.82 Q0 2.08 -.14 1.82Z',g,rim,.016);
   if(i===1||i===2)path(k,'M-.17 1.52 L.17 1.47 L.16 1.59 L-.16 1.64Z',i===1?'#cf7c2c':'#564e46');
  }));
  hands.push(sprite(1.4,1.6,40,k=>{
   k.translate(0,1.35);k.lineCap='round';
   for(let j=0;j<4;j++){
    let x=(j-1.5)*.12,y=(i===0||i===1&&j===0||i===2&&(j===0||j===3))?-.9-.13*sin(pi*j/3):-.54;
    path(k,'M'+x+' -.3 L'+x*1.76+' '+y,null,'#bc672e',.115);path(k,'M'+x+' -.3 L'+x*1.76+' '+y,null,'#190f0d',.086)
   }
   path(k,'M-.12 0 L-.24 -.42 Q-.2 -.6 .22 -.5 L.19 -.24 L.34 -.43 Q.5 -.46 .34 -.2 L.13 0Z','#1e100c','#7c3d21',.024);
  }))
 }
 for(let j=0;j<23;j++){
  let d=j/22,spacing=5.6+59*d**2.12,row=[];
  for(let x=-spacing;x<1672+spacing;x+=spacing){
   let u=x+rand()*.67*spacing,sz=spacing*(.394+rand()*.159);
   row.push({x:u,y:809+129*d**2.32+sz*(rand()-.62)*1.36,size:sz,p:rand()*2*pi,
    sync:rand(),style:rand(),lag:rand()*.21,d,head:heads[Math.floor(rand()*heads.length)],
    limbs:[-1,1].map(s=>({s,phone:rand()<.053&&sz>3,ang:rand(),lift:rand(),skin:Math.floor(rand()*4),gesture:Math.floor(rand()*4),vertical:rand()<.65}))})
  }
  rows.push(row)
 }
 // Front rail silhouettes break the horizon on big lifts.
 const rail=[];
 for(let i=0;i<14;i++){
  const s=i%2?1:-1;
  rail.push({x:35+i*121+44*rand(),y:935+rand()*35,size:48+rand()*17,p:rand()*pi*2,
   sync:.72+rand()*.28,style:.6,lag:rand()*.17,d:1,head:heads[(i*13)%32],
   limbs:[{s,phone:i===2||i===11,ang:rand()*.75,lift:.61+rand()*.23,skin:i%4,gesture:i%4,vertical:i===2}]})
 }
 rows.push(rail);
 // Small camera feeds on phones show the current stage, including the moving robot.
 const feed=document.createElement('canvas');feed.width=96;feed.height=54;let fc=feed.getContext('2d');
 // Bake the shadow levels once. Phones keep the original live feed.
 const levels=[.045,.08,.13,.2,.29,.41,.55,.72,.88,1];
 const palettes=new Map();
 for(const src of [...heads,...arms,...hands]){
  palettes.set(src,levels.map(light=>{
   if(light===1)return src;
   const c=document.createElement('canvas');c.width=src.width;c.height=src.height;
   const k=c.getContext('2d');k.drawImage(src,0,0);
   k.globalCompositeOperation='source-atop';k.globalAlpha=1-light;k.fillStyle='#010104';
   k.fillRect(0,0,c.width,c.height);return c
  }))
 }
 let shade=9;
 const lit=src=>palettes.get(src)[shade];
 const mode=$('crowdMode'),clip=document.createElement('video'),height=$('crowdHeight');
 clip.muted=true;clip.loop=true;clip.playsInline=true;
 // Living Shadows. One light sample per four stage units, one scanline per crowd row.
 // Rows draw in depth order, so a silhouette can only shade rows farther from the DJ.
 const shadows=$('livingShadows'), mapW=419, cells=mapW*rows.length;
 const wash=new Float32Array(cells),blocked=new Float32Array(cells),
       strongest=new Float32Array(cells),sourceX=new Float32Array(cells);
 const depth=$('shadowDepth'),depthKey='vesper16.shadowIntensity';
 let strength=1.75;
 function setDepth(){
  strength=depth.valueAsNumber/100;
  $('shadowValue').value=depth.value+'%';
  depth.setAttribute('aria-valuetext',depth.value+'%');
 }
 try{
  const saved=localStorage.getItem(depthKey);
  if(saved!==null && Number.isFinite(+saved) && +saved>=0 && +saved<=300)depth.value=saved;
 }catch{}
 setDepth();
 depth.oninput=setDepth;
 depth.onchange=()=>{setDepth();try{localStorage.setItem(depthKey,depth.value)}catch{}};
 shadows.addEventListener('change',controls);
 function controls(){
  const unavailable=mode.value==='off'||mode.value==='video'||$('viewMode').selectedIndex>1;
  shadows.disabled=unavailable;depth.disabled=unavailable||!shadows.checked;
  $('shadowTip').textContent=unavailable?'Choose Concert or Director and a generated crowd to compare.':'Press S during playback to compare. Phone screens stay lit.';
 }
 mode.addEventListener('change',controls);
 $('viewMode').addEventListener('change',controls);
 $('studioBtn').addEventListener('click',controls);
 window.addEventListener('keydown',e=>{
  if(e.code!=='KeyS'||e.repeat||e.altKey||e.ctrlKey||e.metaKey||(e.target!==depth&&e.target.matches('textarea,input:not([type=checkbox]),select,[contenteditable]')))return;
  controls();if(shadows.disabled)return;
  shadows.checked=!shadows.checked;controls();say('Living Shadows · '+(shadows.checked?'On':'Off'))
 },true);
 // Deposit a soft pool of light and retain its dominant caster direction.
 function pool(row,x,radius,power,origin){
  const a=Math.max(0,Math.floor((x-radius)/4)),b=Math.min(mapW-1,Math.ceil((x+radius)/4));
  for(let n=a;n<=b;n++){
   const v=(4*n-x)/radius,k=Math.max(0,1-v*v),add=power*k*k,i=row*mapW+n;
   wash[i]+=add;
   if(add>strongest[i]){strongest[i]=add;sourceX[i]=origin}
  }
 }
 function lightMap(){
  wash.fill(0);blocked.fill(0);strongest.fill(0);
  const power=low?0:clamp(mid*1.5+pulse*.23);
  for(let j=0;j<rows.length;j++){
   const d=Math.min(1,j/22),distance=80+780*d;
   if(power>.01)for(let k=0;k<3;k++){
    // The centre ray of each laser fan, projected along the crowd floor.
    const dir=cos(fanAngle(k,4)),origin=244+203*k;
    for(let side=-1;side<=1;side+=2){
     const sx=836+side*origin;
     pool(j,sx+side*distance*dir,92+98*d+35*pulse,power*(1.18-.34*d),sx);
    }
   }
   // Broad spill from the reactor keeps the front of the centre aisle legible.
   pool(j,836,255+110*d,(.12+.34*energy+.45*ritual.flash)*(1-.42*d),836);
   for(const jet of showFX.fireLights)pool(j,jet.x,145+125*d,jet.power*(1.65-1.05*d),jet.x);
  }
 }
 function cell(j,x){return j*mapW+Math.max(0,Math.min(mapW-1,Math.round(x*.25)))}
 function cast(j,x,q,height){
  const i=cell(j,x);
  if(strongest[i]<.035||j>=rows.length-1)return;
  const slope=(x-sourceX[i])/(80+780*j/22),reach=height>1?5:3;
  for(let r=1;r<=reach&&j+r<rows.length;r++){
   const cx=x+slope*35.45*r,radius=3+q*(height>1?.57:.91)+r*1.6;
   const strength=(1-r/(reach+1))*(height>1?.94:.78)*Math.min(1,(height>1?height-1:height)*1.4);
   const start=Math.max(0,Math.floor((cx-radius)*.25)),end=Math.min(mapW-1,Math.ceil((cx+radius)*.25));
   for(let n=start;n<=end;n++){
    const u=(4*n-cx)/radius,penumbra=Math.max(0,1-u*u);
    const at=(j+r)*mapW+n;
    if(Math.abs(sourceX[at]-sourceX[i])<1)blocked[at]=Math.max(blocked[at],strength*penumbra*penumbra)
   }
  }
 }
 function received(j,x,d,style,raised){
  const i=cell(j,x),light=wash[i],occlusion=blocked[i]*(raised?.48:1);
  // Moving pools remain independent. Above unity, reduce reflected fill
  // where a caster blocks the key light or a beam fades into darkness.
  const direct=Math.min(1.6,light-strongest[i]*Math.min(1,occlusion*strength));
  const extra=Math.max(0,strength-1);
  const shadeMask=Math.max(occlusion,1-Math.min(1,light));
  const transmission=1/(1+extra*shadeMask*1.65);
  const ambient=.075+.09*(1-Math.min(1,Math.abs(x-836)/836))+.12*energy;
  if(mode.value==='classic')return clamp((.32+.62*direct+.11*energy)*transmission);
  return clamp((ambient+direct*(raised?1.27:1))*(1-.81*d)*(1.06-.2*style)*transmission)
 }
 const hasVideo=()=>mode.value==='video'||mode.value==='hybrid';
 function syncVideo(){
  $('crowdOptions').hidden=!hasVideo();
  if(!hasVideo()||(!inputLive&&music.paused))clip.pause();
  else if(clip.src&&clip.paused)clip.play().catch(e=>{if(e.name!=='AbortError')$('crowdStatus').textContent='Video blocked · '+e.name+' · Try MP4 or WebM.'})
 }
 mode.onchange=()=>{
  syncVideo();
  if(hasVideo()){
   $('crowdOptions').scrollIntoView({block:'nearest'});
   if(!clip.src){try{$('crowdFile').showPicker()}catch{}}
  }
 };
 music.addEventListener('play',syncVideo);music.addEventListener('pause',syncVideo);
 height.oninput=()=>$('heightText').textContent=height.value+'%';

 controlBoard.on('change','crowdFile',e=>{
  const file=e.target.files[0];if(!file)return;
  if(clip.src)URL.revokeObjectURL(clip.src);
  $('crowdStatus').textContent='Opening clip…';
  clip.onloadeddata=()=>{if(music.paused&&!inputLive)clip.currentTime=.04;$('crowdStatus').textContent=file.name+' · muted loop';syncVideo()};
  clip.onerror=()=>$('crowdStatus').textContent='Cannot play this clip. Try MP4 or WebM.';
  clip.src=URL.createObjectURL(file);e.target.value=''
 });
 const strip=document.createElement('canvas'),sc=strip.getContext('2d');
 const blend=$('crowdBlend');
 blend.oninput=()=>$('blendValue').textContent=blend.value+'%';
 let maskKey='',topFade,sideFade;
 function drawVideo(width,below){
  const w=Math.ceil(Math.min(width,4096)),h=Math.ceil(941*height.value/100);
  const key=w+'-'+h+'-'+blend.value;
  if(key!==maskKey){
   maskKey=key;strip.width=w;strip.height=h;
   const edge=blend.valueAsNumber/100;
   topFade=sc.createLinearGradient(0,0,0,h);
   for(let i=0;i<=16;i++){
    const u=i/16;
    topFade.addColorStop(u*edge,'rgba(0,0,0,'+(u*u*(3-2*u))+')')
   }
   sideFade=sc.createLinearGradient(0,0,w,0);
   const margin=Math.min(.105,154/w)*edge;
   sideFade.addColorStop(0,'transparent');sideFade.addColorStop(margin,'black');
   sideFade.addColorStop(1-margin,'black');sideFade.addColorStop(1,'transparent')
  }
  const scale=Math.max(w/clip.videoWidth,h/clip.videoHeight);
  const vw=clip.videoWidth*scale,vh=clip.videoHeight*scale;
  sc.globalCompositeOperation='source-over';sc.clearRect(0,0,w,h);
  sc.drawImage(clip,(w-vw)/2,h-vh,vw,vh);
  sc.globalCompositeOperation='destination-in';
  sc.fillStyle=topFade;sc.fillRect(0,0,w,h);
  sc.fillStyle=sideFade;sc.fillRect(0,0,w,h);
  // Match the bottom of the scene to the letterbox in portrait views.
  if(below>1){
   const foot=sc.createLinearGradient(0,h-Math.min(h*.32,below),0,h);
   foot.addColorStop(0,'black');foot.addColorStop(1,'transparent');
   sc.fillStyle=foot;sc.fillRect(0,0,w,h)
  }
  if(width>1672){
   ctx.save();ctx.globalCompositeOperation="source-over";
   for(const side of [-1,1]){
    const x=836+side*836;
    const wing=ctx.createLinearGradient(x,0,x-side*145,0);
    wing.addColorStop(0,"#070608");wing.addColorStop(1,"#07060800");
    ctx.fillStyle=wing;ctx.fillRect(836+side*width/2,0,-side*((width-1672)/2+145),941)
   }
   ctx.restore()
  }
  ctx.drawImage(strip,836-width/2,941-h,width,h)
 }
 function limb(x,y,angle,len,width,skin){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle+pi);
  ctx.drawImage(lit(arms[skin]),-width/2,-len*.137,width,len*1.25);ctx.restore()
 }
 function screenPhone(x,y,size,ang,vertical,lum){
  let w=size*(vertical?.63:1.04),h=size*(vertical?1.12:.61);
  ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.fillStyle='#090708';ctx.strokeStyle=mode.value==='classic'?'#b5703e':'#353339';ctx.lineWidth=.024*size;
  ctx.fillRect(-w*.58,-h*.58,w*1.16,h*1.16);ctx.strokeRect(-w*.58,-h*.58,w*1.16,h*1.16);
  if(vertical)ctx.drawImage(feed,33,0,30,54,-w/2,-h/2,w,h);
  else ctx.drawImage(feed,-w/2,-h/2,w,h);
  ctx.fillStyle='rgba(166,202,255,'+lum+')';ctx.fillRect(-w/2,-h/2,w,h);
  ctx.fillStyle='#fff';ctx.fillRect(-.36*w,-.43*h,w*.3,.045*h);
  ctx.fillStyle='#ff5534';oval(ctx,.35*w,-.37*h,.045*size,.045*size);
  ctx.restore()
 }
 function draw(z,dy,dt){
  const beat=acid18.enabled()?acid18.beat:transport.usesTrackAnalysis||inputLive?phase:music.currentTime*128/60;
  const intensity=(low?.18:1)*drive, wave=beat*pi/4,angle=beat*pi*2;
  const reply=djCue(beat).response,lift=clamp(.8*intensity+.38*mid+.46*reply);
  const W=stage.width,H=stage.height;
  if(mode.value==='off'){
   const g=ctx.createLinearGradient(0,778,0,809);
   g.addColorStop(0,'#07060800');g.addColorStop(1,'#070608');
   ctx.fillStyle=g;ctx.fillRect(0,778,1672,163);return
  }
  const night=mode.value!=='classic';
  if(hasVideo()&&clip.readyState>=2){
   if(inputLive&&clip.paused)syncVideo();
   drawVideo(W/z,(H-dy)/z-941);
   if(mode.value==='video')return
  }
  fc.drawImage(stage,W/2-836*z,dy,1672*z,941*z,0,0,96,54);
  ctx.save();ctx.beginPath();ctx.rect(0,0,1672,941);ctx.clip();
  const l=836-W/(2*z)-110,r=1672-l;
  // Sample light along the floor in 16-unit intervals, then attenuate by row.
  const moving=shadows.checked&&mode.value!=='video';
  if(moving)lightMap();
  const spill=new Float32Array(106);
  if(night&&!moving)for(let i=0;i<spill.length;i++){
   const x=i*16,dist=Math.abs(x-836);
   let light=.11+.17*(1-dist/836)+.26*energy;
   if(mid>.01)for(let k=0;k<3;k++){
    const delta=(dist-244-k*203)/(80+130*pulse);
    light+=(mid*.76+pulse*.3)*Math.exp(-delta*delta)
   }
   for(const jet of showFX.fireLights)light+=jet.power*1.4*Math.exp(-(((x-jet.x)/156)**2));
   spill[i]=light
  }
  for(let j=mode.value==='hybrid'&&clip.readyState>=2?17:0;j<rows.length;j++){
    
   for(const f of rows[j]){
    if(f.x<l||f.x>r)continue;
    const {p,size:q,style,sync,d}=f;
    let a=angle-6*f.lag+sin(p)*.31-(f.x/1672)*.37;
    let sway=sin((style>.45?.25:.125)*angle+p);
    let jump=Math.max(0,sin(a-(style>.24?0:angle*.5)))**2;
    let x=f.x+q*(.44*intensity*sway+.06*sin(p+clock3))+d*d*orbit*47;
    let y=f.y-q*(intensity*((.16+.91*sync)*jump+.19*sway)+.05*sin(p+clock3*2));
    const light=moving?received(j,x,d,style,false):night?clamp(spill[Math.max(0,Math.min(105,Math.round(x/16)))]*(1-.83*d)*(1.06-.2*style)):1;
    shade=night||moving?Math.min(9,Math.round(10*Math.sqrt(light)-1.1)):9;
    shade=Math.max(0,shade);
    const headShade=shade;
    if(moving){const rise=clamp((809+129*d**2.32-y)/q-.04);if(rise>.01)cast(j,x,q,rise)}
    let cheer=clamp(reply+.55+.53*sin(wave-4*f.x/1672+p*.41)-.32*cos(wave*.5));
    for(const arm of f.limbs){
     let {s,phone,ang,lift:base,skin,gesture,vertical}=arm;
     let extent=phone?.62+.2*ang+intensity*(.18+.1*sin(p+wave)):clamp((base-.82)*4.6+lift*(.57+1.47*cheer)+.11*sin(a)*intensity);
     if(j===23&&!phone)extent=clamp((base-.78)*3+lift*(.32+cheer*1.21));
     if(extent<.12)continue;
     let tilt=intensity*sin(angle*.25+p+s)*(.25+ang*.36);
     let u=s*(2.12-extent*1.88+.27*ang)+tilt*.45,v=s*(.66-.93*extent+.48*ang)+tilt;
     let ax=x+s*.94*q,ay=y+1.45*q;
     let ex=ax+q*1.52*sin(u),ey=ay-q*1.52*cos(u);
     let hx=ex+q*1.48*sin(v),hy=ey-q*1.48*cos(v);
     const armLight=moving?received(j,hx,d,style,extent>.67):light;
     if(moving&&extent>.68)cast(j,hx,q,1+clamp((extent-.68)*4));
     if(moving)shade=Math.max(0,Math.min(9,Math.round(10*Math.sqrt(armLight)-1.1)));
     if(q<6){
      const tint=night||moving?'rgb('+Math.round(2+50*armLight)+','+Math.round(2+23*armLight)+','+Math.round(4+10*armLight)+')':null;
      line(ax,ay,ex,ey,tint||'#34190e',q*.56);line(ex,ey,hx,hy,tint||'#261108',q*.48);
      if(phone)ctx.fillStyle='#ffd897',ctx.fillRect(hx-q*.35,hy-q*.65,q*.75,q);
      continue
     }
     limb(ax,ay,u,q*1.52,q*1.26,0);limb(ex,ey,v,q*1.48,q,skin);
     ctx.save();ctx.translate(hx,hy);ctx.rotate(v);ctx.scale(s,1);ctx.drawImage(lit(hands[phone?3:gesture]),-.7*q,-1.28*q,1.4*q,1.6*q);ctx.restore();
     if(phone)screenPhone(hx+sin(v)*q*.59,hy-cos(v)*q*.59,q,v*.44,vertical,.09+.21*ang+.16*high);
    }
    shade=headShade;ctx.drawImage(lit(f.head),x-2*q,y-.84*q,q*4,q*5)
   }
   if(!night&&(j===8||j===15||j===19)){
    ctx.globalCompositeOperation='lighter';
    for(let i=0;i<9;i++)glow(56+i*192,804+j*.84,142,.1+.105*energy+.08*sin(i*2+wave)*intensity,.47);
    ctx.globalCompositeOperation='source-over';
   }
  }
  if(stage.height>941*z){
   let fade=ctx.createLinearGradient(0,889,0,941);fade.addColorStop(0,'#07060800');fade.addColorStop(1,'#070608');ctx.fillStyle=fade;ctx.fillRect(0,889,1672,52)
  }
  ctx.restore()
 }
 return {draw,count:rows.reduce((n,r)=>n+r.length,0)}
})();

const showFX=(()=>{
 const clamp=n=>Math.max(0,Math.min(1,n)),smooth=n=>{let f=clamp(n);return f*f*(3-2*f)};
 let seed=2093;
 const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function introLength(){return Math.min(6,(music.duration||60)*.32)}
 function curtain(){if(avatar||inputLive||weight>.08)return;
  let f=smooth(music.currentTime/introLength());
  if(f>=1)return;
  ctx.save();ctx.resetTransform();ctx.fillStyle='rgba(2,1,4,'+(.87*(1-f))+')';ctx.fillRect(0,0,stage.width,stage.height);ctx.restore()
  if(!low&&music.currentTime>0){ctx.save();ctx.globalCompositeOperation="lighter";for(let eye of eyes)glow(...screen(eye),37,Math.min(1,music.currentTime)*(1-f)*eyeLight(eye),.33);ctx.restore()}
 }
 const noise=Float32Array.from({length:65536},rng);
 function field(x,y){
  let a=Math.floor(x),b=Math.floor(y),u=smooth(x-a),v=smooth(y-b);
  let i=(a+256*b)&65535;
  return (1-v)*(noise[i]*(1-u)+noise[(i+1)&65535]*u)+v*(noise[(i+256)&65535]*(1-u)+noise[(i+257)&65535]*u)
 }
 const frames=[];
 function flameFrame(n){
  if(frames[n])return frames[n];
  let c=document.createElement('canvas');c.width=80;c.height=192;
  const g=c.getContext('2d'),img=g.createImageData(80,192);
  for(let j=0,i=0;j<192;j++)for(let k=0;k<80;k++,i+=4){
   let h=1-j/192,x=k/40-1,y=h*6-n*.22;
   let wobble=field(x*2+25,y+6)-.5;
   let swirl=.54*field(x*4,y*1.8)+.29*field(x*9,y*3.2)+.17*field(18*x,y*7);
   let u=Math.abs(x+wobble*h*.76+.12*(swirl-.5))/(.093+.65*h);
   let heat=clamp((1.23-h*.99-u*.69+(swirl-.5)*1.6)*smooth((1-h)*7));
   img.data[i]=255;img.data[i+1]=255*heat**1.6;img.data[i+2]=235*heat**4;img.data[i+3]=255*smooth(heat*1.8)*smooth(5*(1-Math.abs(x)));
  }
  g.putImageData(img,0,0);frames[n]=c;return c
 }
 const sparks=Array.from({length:122},(_,i)=>{
  let a=i*2.39996,r=(.33+.67*Math.sqrt(rng()))*(i%4?1:.51);
  return [cos(a)*r,sin(a)*r,rng(),rng()]
 });
 const demo=[15,37.5,52.5];
 let drops=[],jets=[],history=[],previous=-1,lastBass=0;
 function reset(){drops=[];jets=[];history=[];previous=-1;lastBass=0}
 music.addEventListener('seeking',reset);music.addEventListener('loadstart',reset);
 function detect(b,m){
  let time=music.currentTime;
  if(!transport.usesTrackAnalysis||time<=previous||music.paused)return;
  if(time-previous>1)reset();
  previous=time;history.push([time,b,m]);
  while(history.length&&history[0][0]<time-3.5)history.shift();
  let old=0,recent=0,n=0,k=0,body=0;
  for(let [ts,x,y] of history){
   if(ts<time-.44){old+=x;body+=y;n++}else{recent+=x;k++}
  }
  old/=n||1;recent/=k||1;body/=n||1;
  if(time>5.7&&time-history[0][0]>1.8&&time-(drops.at(-1)??-9)>6&&
    b>.51&&b>old+.16&&(recent>old+.105||m>body+.12||b>old+.38))drops.push(time);
  if(time>5.7&&b>.48&&b>lastBass+.048&&time-(jets.at(-1)??-4)>1.72)jets.push(time);
  lastBass=b;
  drops=drops.filter(x=>time-x<10);jets=jets.filter(x=>time-x<3)
 }
 function burst(x,y,age,radius,index){
  if(age<0||age>2.65)return;
  let spread=t=>radius*(1-Math.exp(-2.14*t)),r=spread(age);
  glow(x,y,1.25*radius,.58*Math.exp(-3.5*age));
  for(let [dx,dy,l,p] of sparks){
   let life=1.25+l*1.33;if(age>=life)continue;
   let a=age-.14-.09*p;
   const tx=t=>x+dx*spread(t)+13*t,ty=t=>y+dy*spread(t)+49*t*t;
   let u=tx(age),v=ty(age),alpha=smooth((life-age)*1.55)*(.82+.18*sin(age*19+p*77));
   ctx.globalAlpha=alpha*.35;
   line(tx(Math.max(0,a)),ty(Math.max(0,a)),u,v,index%2?'#ff7317':'#fca247',1.6);
   ctx.globalAlpha=alpha;
   line(tx(Math.max(0,age-.042)),ty(Math.max(0,age-.042)),u,v,index%2?'#ffd78d':'#fff8db',1.35+p);
   ctx.fillStyle='#ffedce';ctx.fillRect(u-1,v-1,2.4,2.4)
  }
  ctx.globalAlpha=1
 }
 function sky(){
  if(low)return;
  ctx.save();ctx.globalCompositeOperation='lighter';
  const narrow=innerWidth<innerHeight;
  for(let moment of acid18.enabled()?acid18.impacts:transport.usesTrackAnalysis?[...glass.cues(),...drops.filter(x=>!glass.cues().some(y=>Math.abs(x-y)<2))].sort((a,b)=>a-b):demo){
   let age=music.currentTime-moment;
   if(age<0||age>4.3)continue;
   for(let s of [-1,1])for(let i=0;i<3;i++){
    let offset=(narrow?[291,360,220]:[539,690,415])[i];
    burst(836+s*offset,[225,390,128][i]+s*38,age-[0,.44,1.03][i]-(s>0?.11:0),[212,147,126][i],i)
   }
  }
  ctx.restore()
 }
 const fireLights=[];
 function stageFire(){
  fireLights.length=0;
  if(low)return;
  let time=music.currentTime,accent=Infinity,small=Infinity;
  for(let cue of acid18.enabled()?acid18.impacts:transport.usesTrackAnalysis?[...glass.cues(),...drops.filter(x=>!glass.cues().some(y=>Math.abs(x-y)<2))].sort((a,b)=>a-b):demo)if(time>=cue)accent=time-cue;
  if(acid18.enabled()){for(let cue of [52.46,80.46,122.48,157.46,229.21,286.94,300.94])if(time>=cue)small=time-cue}
  else if(transport.usesTrackAnalysis){for(let cue of jets)if(time>=cue)small=time-cue}
  else if(time>=7.5&&time<58.2&&(time<30||time>=37.5))small=time%3.75;
  if(accent>2.4&&small>1.1)return;
  ctx.save();ctx.globalCompositeOperation='lighter';
  for(let s of [-1,1])for(let j=0;j<4;j++){
   let x=836+s*[214,374,543,703][j],base=794;
   let major=accent<2.4,age=major?accent:small;
   if(!major&&j%2!==Math.floor(time/3.75)%2)continue;
   if(major&&age>1.08)age-=1.08;
   age-=j*.062;
   if(age<=0||age>.91)continue;
   let size=smooth(age/.18)*smooth((.88-age)/.51);
   let h=(1+ritual.amount*ritual.drums*.32)*(major?1:.63)*size*[156,248,283,213][j]*(1+.045*sin(38*time+j));
   if(h<2)continue;
   fireLights.push({x,power:size*(major?1:.7)});
   glow(x,base-h*.31,h*.66,.49*size,1.24);
   glow(x,base,118,.85*size,.38);
   ctx.save();ctx.translate(x,base);ctx.rotate(.055*s);
   let frame=Math.floor(age*27);
   ctx.drawImage(flameFrame(frame),-h*.23,-h,h*.46,h);
   ctx.scale(-1,1);ctx.globalAlpha=.68;ctx.drawImage(flameFrame((frame+5)%25),-h*.168,-h*.86,h*.336,h*.86);
   ctx.restore();
   for(let [vx,vy,l,p] of sparks.slice(0,21)){
    let f=(age*1.36+p)%1;
    let u=x+vx*66*f,v=base-h*(.5+l)*f;
    ctx.globalAlpha=size*(1-f);line(u,v,u+vx*2,v+7,'#ffd582',1.5)
   }
   ctx.globalAlpha=1
  }
  ctx.restore()
 }
 return {detect,sky,stageFire,fireLights,curtain,output:()=>transport.output}
})();

// Rule it keeps: one glass hit per break, started early so its loudest instant lands on the break,
// and never while the music is paused or muted. It plays beside the music, so the beat detection does not hear it.
class GlassSound{
 #clip;#lead;#level;#armed=true
 // lead: seconds from the start of the file to its loudest instant; level: 0..1 against the music volume
 constructor({source,lead,level}){this.#clip=new Audio(source);this.#clip.preload='auto';this.#lead=lead;this.#level=level}
 // sinceBreak: seconds since the glass broke, negative while the cracks still grow
 follow(sinceBreak,music){
  if(sinceBreak< -this.#lead){this.#armed=true;return}
  if(!this.#armed||music.paused)return;
  this.#armed=false;
  if(sinceBreak>=.25||music.muted)return;      // jumped in after the break, or muted: this break stays silent
  this.#clip.volume=Math.min(1,music.volume*this.#level);
  this.#clip.currentTime=Math.max(0,sinceBreak+this.#lead);
  this.#clip.play().catch(error=>transport.report('Glass sound',error))
 }
}
// Sound: 'Glass Cinematic Hit' by lordsonny (Pixabay 161212), chosen by Holger 2026-12-18.
// lead and level are measured from the file: loudest 50 ms at .40 s, sample peak at full scale.
const glassSound=new GlassSound({source:'audio/glass-hit.mp3',lead:.40,level:.5});
const glass=(()=>{
 let cue=Infinity,origin;
 const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
 const age=()=>low||avatar||inputLive?Infinity:music.currentTime-(tracked?.mode===4&&weight>.1?awakening:transport.usesTrackAnalysis?cue:15);
 async function scan(file){
  const id=transport.current;scoreMap=[];songEnergy=[];awakening=Infinity;cue=Infinity;origin=null;
  if(!file)return;if(file.size>64000000){say('Large file • using real-time analysis');return}
  try{
   let offline=new OfflineAudioContext(1,1,12000);
   let buf=await offline.decodeAudioData(await file.arrayBuffer());
   if(id!==transport.current)return;
   let a=buf.getChannelData(0),env=[],bass=0,best=.005;
   for(let i=0;i+480<a.length;i+=480){
    let sum=0;
    for(let j=i;j<i+480;j++){bass+=.062*(a[j]-bass);sum+=bass*bass}
    env.push(Math.sqrt(sum/480))
   }
   const mean=(i,n)=>env.slice(i,i+n).reduce((v,x)=>v+x,0)/n;
   for(let i=Math.max(200,Math.ceil((music.currentTime+6)*25));i<env.length-25;i++){
    let score=mean(i,4)+.7*mean(i,22)-mean(i-45,45)-.7*mean(i-5,5);
    if(score>best){best=score;cue=i/25} if(score>.018)scoreMap.push({at:i/25,score})
   }
   const peak=env.reduce((x,y)=>Math.max(x,y),.001);
   for(let i=0;i<env.length;i+=25)songEnergy.push(mean(i,25)/peak);
   const picks=[];for(let item of scoreMap.sort((a,b)=>b.score-a.score))if(item.score>=best*.32&&picks.every(q=>Math.abs(q-item.at)>10))picks.push(item.at);
   scoreMap=picks.sort((a,b)=>a-b);cue=scoreMap[0]??Infinity;
  }catch(error){if(id===transport.current){scoreMap=[];transport.report('Analysis · using live levels',error)}}
 }
 let seed=98;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const parts=[],N=31,angles=Array.from({length:N},(_,i)=>(i+.85*rand())*2*pi/N);
 let prev=angles.map(()=>[0,0]);
 function fragment(points,r,edge){
  let x=0,y=0;
  for(let p of points){x+=p[0]/points.length;y+=p[1]/points.length}
  parts.push({x,y,r,edge,points:points.map(([u,v])=>[u-x,v-y]),spin:rand()*15-7.5,tilt:rand()*16-8,depth:400+rand()*1400,dx:rand()*470-235,dy:rand()*540-410,shine:rand()})
 }
 for(let r of [7,13,22,35,53,80,111,153,211,290,405,550,764,1050,1450,2050,2850]){
  let row=angles.map((a,i)=>{a+=(rand()-.5)*.038;let d=r*(.855+.285*rand());return [d*cos(a),d*sin(a)]});
  for(let i=0;i<N;i++){
   let j=(i+1)%N;
   fragment([prev[i],row[i],row[j],prev[j]],r,rand()<(r<100?.82:180/r*.48))
  }
  prev=row
 }
 for(let i=0;i<1650;i++){
  let a=rand()*2*pi,r=rand()**2*820,x=r*cos(a),y=r*sin(a),l=1+randomLength();
  fragment([[x,y],[x+l,y-l*.34],[x-l*.27,y+l*.3]],r,false)
 }
 function randomLength(){return rand()**4*18}
 function draw(){
  let d=age();if(danceZoom<=.3)glassSound.follow(d,music);
  if(danceZoom>.3||d< -2.45||d>2.55){origin=null;return}
  if(d<0||!origin)origin=screen(tips[tracked?.mode===4&&handSide===1?5:0]);
  ctx.save();ctx.translate(...origin);
  let f=ease((d+2.45)/2.45);
  ctx.fillStyle='rgba(14,32,59,'+(.33*f*(1-ease(d*2)))+')';ctx.fillRect(-3000,-3000,6000,6000);
  for(let i=0;i<parts.length;i++){
   let p=parts[i],dust=i>=N*17;
   if(d<0&&(dust||p.r>(d+2.45)**1.44*740*(.79+.4*angles[Math.floor(i%N)]/6.28)))continue;
   let t=Math.max(0,d-.095*Math.min(1,p.r/700)),z=1-t*p.depth/1180;
   if(z<.14)continue;
   let x=(p.x*(1+t*.36)+p.dx*t)/z,y=(p.y*(1+t*.36)+p.dy*t+470*t*t)/z;
   if(Math.abs(x)>2600||Math.abs(y)>2200)continue;
   let a=t*p.spin,b=t*p.tilt,ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b);
   let glint=Math.abs(sin(a+b+p.shine*8))**14,fade=ease((z-.14)*6)*(1-ease((d-1.35)/1.2));
   ctx.beginPath();
   for(let [u,v] of p.points){
    let w=Math.max(.09,z+(u*sa-v*sb*ca)/1180);
    ctx.lineTo(x+(u*ca+v*sa*sb)/w,y+v*cb/w)
   }
   let flying=t>0;
   ctx.globalAlpha=fade*(dust?.36+.64*glint:flying?.1+.47*glint:.018*p.shine);
   ctx.fillStyle=glint>.5?(p.shine>.65?'#ffce83':'#eefaff'):p.shine>.48?'#799cb8':'#05101d';ctx.fill();
   if(dust)continue;
   if(flying)ctx.closePath();else if(p.edge){ctx.beginPath();for(let [u,v] of p.points.slice(0,3))ctx.lineTo(x+u,y+v)}
   else if(!p.edge){ctx.beginPath();ctx.moveTo(x+p.points[0][0],y+p.points[0][1]);ctx.lineTo(x+p.points[1][0],y+p.points[1][1])}
   ctx.globalAlpha=fade*(.25+.63*p.shine);ctx.strokeStyle='#051120';ctx.lineWidth=3;ctx.stroke();
   ctx.strokeStyle=glint>.54?'#fff4cd':'#d6f2ff';ctx.lineWidth=(.6+1.3*p.shine)/z;ctx.stroke()
  }
  ctx.globalAlpha=1;ctx.globalCompositeOperation='lighter';
  glow(0,0,99+sin(d*15)*15,1-ease(d*3));glow(0,0,260,1-ease(d*4),.025);
  if(d>=0)glow(0,0,1450,.8*(1-ease(d*3.6)));
  ctx.restore()
 }
 return {age,scan,draw,cues:()=>scoreMap,ease}
})();
const mist=(()=>{
 const layer=document.createElement('canvas');layer.width=384;layer.height=200;
 const c=layer.getContext('2d');
 for(let i=0;i<600;i++){
  let x=Math.random()*384,y=100+(Math.random()-.5)*105+25*sin(x*.042),r=6+Math.random()*37;
  let g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,'#aacdf61a');g.addColorStop(1,'#86b3ea00');
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
 }
 return ()=>{
  let time=music.currentTime;if(low||time<=0||time>15)return;
  ctx.save();ctx.globalCompositeOperation='screen';
  ctx.globalAlpha=(.16-.12*settle)*glass.ease(time/2)*(1-glass.ease((time-7)/8));
  ctx.drawImage(layer,-590+time*33,-190,2350,1040);
  ctx.drawImage(layer,20-time*34,150,2240,910);
  ctx.restore()
 }
})();

const vision=(()=>{
 const panel=$('panel'),live=$('liveCam'),video=document.createElement('video'),buttons=[...panel.querySelectorAll('[data-mode]')];
 video.playsInline=true;video.muted=true;
 let stream,mode=0,session=0,loaded,detector,models={},lastFrame=-1,lastRun=0,sample,seen=-Infinity;
 function menu(on){panel.hidden=!on;$('camera').setAttribute('aria-expanded',on);wake()}
 controlBoard.on('click','camera',()=>menu(panel.hidden));
 document.addEventListener('pointerdown',e=>{if(!panel.hidden&&!panel.contains(e.target)&&!$('camera').contains(e.target))menu(false)});
 function state(msg){
  live.hidden=$('stopCam').hidden=!mode;live.textContent=msg+'  ×';
  for(let b of buttons)b.setAttribute('aria-pressed',+b.dataset.mode===mode)
 }
 function stop(){
  awakening=Infinity;session++;mode=0;sample=null;detector=null;seen=-Infinity;
  if(stream)stream.getTracks().forEach(t=>t.stop());video.srcObject=stream=null;state('');menu(false)
 }
 controlBoard.on('click','liveCam',stop);controlBoard.on('click','stopCam',stop);
 window.addEventListener('pagehide',stop);
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape')menu(false);
  if((mode||!panel.hidden)&&/^[1234]$/.test(e.key)&&!e.repeat&&!e.altKey&&!e.metaKey&&!e.ctrlKey)select(+e.key)
 });
 async function unpack(name){
  const response=await fetch('tracking/'+name+'.bin');if(!response.ok)throw Error('Tracking files unavailable');let raw=await response.arrayBuffer();
  return new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
 }
 async function library(){
  async function blob(n,type='text/javascript'){return URL.createObjectURL(new Blob([await unpack(n)],{type}))}
  const api=await import(await blob('api'));
  return {api,files:{wasmLoaderPath:await blob('loader'),wasmBinaryPath:await blob('wasm','application/wasm')}}
 }
 let queue=Promise.resolve();
 async function prepare(name){
  const {api,files}=await (loaded??=library());
  let face=name==='face',options={baseOptions:{modelAssetBuffer:await unpack(name)},runningMode:'VIDEO',...(face?{outputFaceBlendshapes:true}:{})};
  return (face?api.FaceLandmarker:api.PoseLandmarker).createFromOptions(files,options)
 }
 async function select(n){
  menu(false);awakening=Infinity;
  if(!navigator.mediaDevices?.getUserMedia){say('Camera access requires a secure browser window.');return}
  let id=++session;restNose=[];mode=n;sample=detector=null;seen=-Infinity;state('Starting camera');
  try{
   if(!stream){
    let media=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640},height:{ideal:480}},audio:false});
    if(id!==session){media.getTracks().forEach(t=>t.stop());return}
    stream=media;media.getVideoTracks()[0].onended=()=>{if(stream===media)stop()};
    video.srcObject=stream;await video.play()
   }
   if(id!==session)return;
   let name=n>=3?'pose':'face';
   state('Loading '+name);
   if(!models[name]){models[name]=queue.then(()=>prepare(name));queue=models[name].catch(()=>{delete models[name]})}
   const model=await models[name];if(id!==session)return;
   detector=model;wake();state('Looking for you');
   say(n>=3?'Step back so your shoulders, elbows and hands are visible.':'Face the camera. Press 1, 2 or 3 to switch modes.')
  }catch(e){if(id===session){console.warn(e);stop();say(e.name==='NotAllowedError'?'Camera permission was denied.':'Camera unavailable. Try a recent Chrome browser with a webcam.')}}
 }
 buttons.forEach(b=>b.onclick=()=>select(+b.dataset.mode));
 function run(now){
  if(!detector||video.readyState<2||now-lastRun<(mode===3?38:33)||video.currentTime===lastFrame)return;
  lastFrame=video.currentTime;lastRun=now;
  const r=detector.detectForVideo(video,now),p=mode>=3?r.landmarks[0]:r.faceLandmarks[0];
  if(!p){if(now-seen>450)state('Looking for you');return}
  if(mode>=3){
   if(Math.min(p[11].visibility,p[12].visibility)<.48){state('Show shoulders');return}
   sample={p:r.worldLandmarks[0],points:p,aspect:video.videoHeight/video.videoWidth,x:(.5-p[0].x)*2,y:(p[0].y-.42)*2};if(mode===4)notice(p)
  }else{
   let l=p[33],h=p[263],nose=p[1],span=Math.max(.01,Math.hypot(l.x-h.x,(l.y-h.y)*video.videoHeight/video.videoWidth));
   let f=Object.fromEntries(r.faceBlendshapes[0].categories.map(c=>[c.categoryName,c.score]));
   sample={...faceDetail(p,f,video.videoWidth,video.videoHeight),yaw:((l.x+h.x)/2-nose.x)/span*1.85,pitch:((nose.y-(l.y+h.y)/2)*video.videoHeight/video.videoWidth/span-.43)*1.65,roll:Math.atan2((h.y-l.y)*video.videoHeight,(h.x-l.x)*video.videoWidth),x:(.5-(l.x+h.x)/2)*2,y:((l.y+h.y)/2-.42)*2,f}
  }
  if(now-seen>450||live.textContent.startsWith("Show"))state(["","Mirror","Follow","Dance","Awaken"][mode]+" · Stop");
  seen=now
 }
 return {mode:()=>mode,get(){
  let now=performance.now();try{run(now)}catch(e){console.warn(e);stop();say('Camera tracking stopped.')}
  return mode&&now-seen<(mode===3?760:450)?{mode,...sample}:null
 }}
})();
const limit=(v,m=1)=>Math.max(-m,Math.min(m,v));
let danceZoom=0,tracked=null,weight=0,angles=[0,0,0],armState={};
function faceDetail(p,f,w,h){
 const gap=(i,j)=>Math.hypot(p[i].x-p[j].x,(p[i].y-p[j].y)*h/w),unit=gap(33,263);
 let nose=gap(98,327)/unit;
 if(restNose.length<28&&f.jawOpen<.17&&f.mouthSmileLeft<.38)restNose.push(nose);
 const baseline=restNose.slice().sort((a,b)=>a-b)[restNose.length>>1]||nose;
 return {gap:gap(13,14)/unit,width:gap(61,291)/unit,nostril:restNose.length<8?0:Math.max(0,limit((nose/baseline-1.018)*12))}
}
const mirror15Control=(()=>{
 let relaxed=null,full=null,history=[],lastSeen=0;
 const label=()=>relaxed===null&&full===null?'Using default range.':
  'Relaxed '+(relaxed===null?'default':Math.round(relaxed*100)+'%')+' · Open '+(full===null?'default':Math.round(full*100)+'%');
 function save(open){
  const recent=history.filter(x=>performance.now()-x.t<500).map(x=>x.raw).sort((a,b)=>a-b);
  if(vision.mode()!==1||recent.length<2){$('cal15').textContent='Hold still until the camera reading appears.';return}
  const value=recent[recent.length>>1];
  if((open?value-(relaxed??0):(full??1)-value)<.055){
   $('cal15').textContent='Range too small. Relax your lips, then try a wider opening.';return
  }
  if(open)full=value;else relaxed=value;
  $('cal15').textContent=label();history=[]
 }
 controlBoard.on('click','rest15',()=>save(false));controlBoard.on('click','open15',()=>save(true));
 controlBoard.on('click','clear15',()=>{relaxed=full=null;history=[];$('cal15').textContent=label()});
 controlBoard.on('click','start15',()=>{if(vision.mode()===1)$('stopCam').click();else document.querySelector('[data-mode="1"]').click()});
 let mix=0,raw=0,round=0,width=0,seal=0;
 return function(live,dt,compress,pucker){
  const on=live?.mode===1,now=performance.now();
  if(on){
   const gap=Number.isFinite(live.gap)?live.gap:0;
   raw=Math.max(0,Math.max((gap-.009)*5.05,(live.f.jawOpen||0)*1.35-.055)-compress*.13);
   if(now-lastSeen>500)history=[];
   lastSeen=now;history.push({t:now,raw});if(history.length>9)history.shift();
   round=pucker;width=limit((live.width-.49)*1.85,.37);seal=compress
  }else history=[];
  mix+=((on?1:0)-mix)*(1-Math.exp(-dt*(on?18:10)));
  if(mix<.001)mix=0;if(mix>.999)mix=1;
  const value=Math.max(0,limit((raw-(relaxed??0))/((full??1)-(relaxed??0))));
  return {mix,value,round,width,seal,display(){
   if(desk.hidden)return;
   $('start15').textContent=vision.mode()===1?'Stop mirror':'Start mirror';
   $('rest15').disabled=$('open15').disabled=!on;
   $('read15').textContent=(on?'Camera '+Math.round(raw*100)+'%':vision.mode()===1?'Looking for face':'Mirror off')+' · Jaw '+Math.round(mouthShape.opening*100)+'%';
   $('jawLevel').style.transform='scaleX('+Math.min(1,mouthShape.opening)+')'
  }}
 }
})();
function perform(dt,press){
 let live=vision.get(),k=1-Math.exp(-dt*14),mix=1-Math.exp(-dt*6);
 if(live){
  if(live.mode!==tracked?.mode){weight=0;armState={};tilt=sway=0}
  tracked=live
 }
 weight+=((live?1:0)-weight)*mix;
 const d=tracked||{},m=d.mode,f=d.f||{},mirror=m===1,follow=m===2,dance=m===3;
 danceZoom+=((dance?weight:0)-danceZoom)*mix;
 let yaw=0,pitch=0,roll=0;
 if(mirror){yaw=d.yaw;pitch=d.pitch;roll=d.roll}
 if(follow){yaw=d.x*1.22;pitch=d.y*.79}
 if(m===4){
 yaw=d.x*.7*(1-press)+press*.39*handSide;pitch=d.y*.36*(1-press);
 torso.rotation.y*=1-weight;torso.rotation.z*=1-weight;
 torso.position.z+=.35*weight*(1-press);
 }
 if(dance){
  let p=d.points;roll=Math.atan2((p[11].y-p[12].y)*d.aspect,Math.max(.07,p[11].x-p[12].x));
  yaw=(.5-p[0].x)*.7;
  tilt+=limit(limit(roll,.49)-tilt,.28)*mix;
  sway+=(limit(.5-(p[11].x+p[12].x)/2,.27)*2-sway)*mix;
  torso.rotation.z+=(tilt-torso.rotation.z)*weight;
  torso.rotation.y*=1-weight;torso.rotation.x*=1-weight;
  torso.position.x+=(sway-torso.position.x)*weight;
  torso.position.y*=1-weight;torso.position.z*=1-weight
 }
 let target=[limit(pitch,.49),limit(yaw,.78),limit(roll,.56)];
 for(let i=0;i<3;i++)angles[i]+=(target[i]-angles[i])*(follow?1-Math.exp(-dt*4):k);
 const gaze=sin(clock3*.72)*.08+sin(clock3*.29)*.09;
 head.rotation.y+=gaze*(1-press);head.rotation.x+=.041*sin(clock3*.93);
 for(let [i,a] of ['x','y','z'].entries())head.rotation[a]+=((dance?[.04,angles[1],-tilt*.34]:angles)[i]-head.rotation[a])*weight;
 let now=clock3%10.78,autoBlink=Math.max(bell(now-2.4,.088),bell(now-5.09,.118),bell(now-9.2,.105),bell(now-9.53,.077));
 const facial=mirror?weight:0;
 let autoSmile=.035+.08*sin(clock3*.88)+.19*mid+.18*press;
 const voice=$('sing').checked&&(!music.paused||inputLive);
 const vocalLevel=band(13,52)*.64+band(52,104)*.36;
 voiceAvg+=(vocalLevel-voiceAvg)*(1-Math.exp(-dt*3.9));
 let vowel=voice?glass.ease(vocalLevel*4)*Math.max(0,limit(.27+(vocalLevel-voiceAvg)*3.1+.25*(band(16,44)-band(2,9)),.82)):0;
 const shape=(n)=>f[n]||0,avg=(n)=>(shape(n+'Left')+shape(n+'Right'))*.5;
 const fast=1-Math.exp(-dt*29),compress=Math.max(shape('mouthClose'),avg('mouthPress'));
 const camLip=mirror15Control(live,dt,compress,limit(shape('mouthPucker')+.92*shape('mouthFunnel')));
 const guided=camLip.mix===1?null:poseAtSongTime()??(acid18.enabled()&&!guide?acid18.mouth():null),strength=Number($('jawGain').value)/100;
 const blendLip=(base,cam)=>base+(cam-base)*camLip.mix;
 const baseOpen=guided?guided[0]*strength:voice?vowel*strength:.068+.057*breath+mid*.22;
 const aperture=blendLip(Math.min(1.23,baseOpen),Math.min(1.23,camLip.value*strength));
 mouthShape.ease('opening',aperture,(guided?1-Math.exp(-dt*43):fast));
 camLip.display();
 smile+=(((autoSmile+.61*acid18.smirk)*(1-facial)+facial*limit(avg('mouthSmile')*1.12-avg('mouthFrown')*.77))-smile)*k;
 
 mouthShape.ease('roundLip',blendLip(guided?guided[1]:voice?vowel*Math.max(0,limit((band(8,24)-band(45,80))*2)):0,camLip.round),fast);
 mouthShape.ease('wide',blendLip(guided?guided[2]*.39:0,camLip.width),fast);
 mouthShape.ease('lipBias',(shape('mouthSmileLeft')-shape('mouthSmileRight'))*facial,k);
 mouthShape.ease('lipShift',(shape('mouthRight')-shape('mouthLeft'))*facial,k);
 mouthShape.ease('shut',blendLip(guided?guided[3]:0,camLip.seal),fast);
 flare+=((mirror?Math.max(avg('noseSneer'),d.nostril*(1-.85*Math.abs(smile)))*facial:.06+.055*breath)-flare)*mix;
 lift+=((.1+.16*sin(clock3*1.38))*(1-facial)+facial*limit(shape('browInnerUp')*1.4-avg('browDown'))-lift)*k;
 for(let i=0;i<2;i++)eyeShut[i]=autoBlink*(1-facial)+facial*Math.max(0,limit(shape(i?'eyeBlinkRight':'eyeBlinkLeft')*1.52-.062));
 for(let i=0;i<2;i++)eyeShut[i]+=(1-eyeShut[i])*(.56*hero-.48*settle);
 amberGaze.value=(.79+.21*mid)*hero*(1-.91*settle)+.72*ritual.amount+.62*facial*(1-ritual.amount);
 if(acid18.close)for(let i=0;i<2;i++)eyeShut[i]+=(1-eyeShut[i])*acid18.close;
 blink=(eyeShut[0]+eyeShut[1])/2;
 lookX+=((follow?limit(d.x*1.8)*.054*weight:(m===4?handSide:-1)*.042*press+.014*Math.tanh(sin(clock3*1.2)*6))-lookX)*k;
 lookY+=((follow?-limit(d.y*2)*.019*weight: .001+.006*sin(clock3*.87))-lookY)*k;
 for(let [i,y,w] of jaw)vert.setY(i,y-.194*mouthShape.opening*w);
 vert.needsUpdate=true;mask.geometry.computeVertexNormals();flex.forEach(fn=>fn());
}
function moveArm(s,a,elbow,wrist,dt){
 if(tracked?.mode!==3||weight<.005)return 0;
 const j=s<0?11:12,p=tracked.points,space=tracked.p;
 const obj=armState[s]??={u:elbow.clone().sub(a).normalize(),v:wrist.clone().sub(elbow).normalize(),mix:0,last:-Infinity};
 const valid=[j,j+2,j+4].every(i=>p[i].visibility>(obj.mix>.5?.43:.64)&&p[i].x>-.08&&p[i].x<1.08&&p[i].y>-.1&&p[i].y<1.1);
 const seg=(i)=>{
  let x=p[i].x-p[i+2].x,y=(p[i].y-p[i+2].y)*tracked.aspect;
  let z=limit((space[i].z-space[i+2].z)*2.65,.91);
  return V(x,y,0).normalize().multiplyScalar(Math.sqrt(1-z*z)).add(V(0,0,z)).normalize()
 };
 if(valid){
  let u=seg(j),v=seg(j+2);
  if(u.lengthSq()>.9&&v.lengthSq()>.9){
   obj.last=performance.now();
   for(let [vec,to] of [[obj.u,u],[obj.v,v]]){
    const angle=vec.angleTo(to),rate=1-Math.exp(-dt*(6+Math.min(12,angle*17)));
    vec.applyQuaternion(new T.Quaternion().slerp(new T.Quaternion().setFromUnitVectors(vec,to),Math.min(rate,dt*7/Math.max(.001,angle)))).normalize()
   }
  }
 }
 obj.mix+=((performance.now()-obj.last<470?1:0)-obj.mix)*(1-Math.exp(-dt*6));
 const mix=obj.mix*weight;
 let up=elbow.clone().sub(a).normalize(),lo=wrist.clone().sub(elbow).normalize();
 for(let [v,t] of [[up,obj.u],[lo,obj.v]])v.applyQuaternion(new T.Quaternion().slerp(new T.Quaternion().setFromUnitVectors(v,t),mix));
 elbow.copy(a).addScaledVector(up,2.02);wrist.copy(elbow).addScaledVector(lo,2.05);
 return mix
}

let songEnergy=[],avatar=false,scoreMap=[],awakening=Infinity,handSide=-1,inputLive=null,movie=null,take=null,projector=null,midiAccess=null,caption=[],swoop=0,noticeSince=0;
let level=0,modeZoom=0;
const view=$('viewMode'),theme=$('theme');
function openDesk(show){
 const restore=!show&&!desk.hidden&&desk.contains(document.activeElement);
 desk.hidden=!show;$('studioBtn').setAttribute('aria-expanded',String(show));
 if(show)$('closeDesk').focus({preventScroll:true});else if(restore)$('studioBtn').focus({preventScroll:true});
 if(show)desk.scrollTop=0;wake();if(show){clearTimeout(timer);$('panel').hidden=true;versionsOpen(false)}}
controlBoard.on('click','studioBtn',()=>openDesk(desk.hidden));
controlBoard.on('click','closeDesk',()=>openDesk(false));
document.addEventListener('keydown',e=>{if(e.key==='Escape')openDesk(false)});
desk.addEventListener('keydown',e=>{
 if(e.key!=='Escape')e.stopPropagation();
 if(e.key==='Tab'){
  const all=[...desk.querySelectorAll('button,input,select,summary,a[href]')].filter(n=>n.offsetWidth&&!n.disabled&&n.tabIndex>=0);
  if(document.activeElement===(e.shiftKey?all[0]:all.at(-1))){e.preventDefault();(e.shiftKey?all.at(-1):all[0]).focus()}
 }
});
document.addEventListener('pointerdown',e=>{if(!desk.hidden&&!desk.contains(e.target)&&!$('studioBtn').contains(e.target))openDesk(false)});
controlBoard.on('click','lipCam',()=>{view.selectedIndex=2;openDesk(false);document.querySelector('[data-mode="1"]').click()});
controlBoard.on('click','awaken',()=>{view.selectedIndex=0;openDesk(false);document.querySelector('[data-mode="4"]').click()});
// Elapsed seconds on the delivered master. All envelopes can be scrubbed.
const acid18=(()=>{
 const impacts=[38.48,66.46,108.47,150.45,178.43,206.46,222.22,279.94,293.94];
 const crowns=[66.46,150.45,279.94];
 const bar=1.7496;
 const passages=[[0,'Boot'],[10.32,'System online'],[23,'Transmission'],[36.6,'Filter sweep'],[38.48,'Ignition'],[58.9,'Slide'],[66.46,'First surge'],[79,'Three echoes'],[87.3,'Cutoff'],[106.5,'Sequence division'],[121,'Double'],[134.7,'Remove the kick'],[150.45,'Overload'],[163.5,'Listen to the space'],[174,'Reverse'],[178.43,'Return'],[192,'Resonant fill'],[204.6,'Wait'],[206.46,'Re-entry'],[218.6,'Excuse me'],[222.22,'Counterpoint'],[233,'System halt'],[250,'Override'],[258.5,'Maximum resonance'],[265.8,'Full system release'],[278,'Execute'],[293.94,'Final surge'],[307.5,'Shutdown'],[311,'Sequence complete'],[316,'Postscript']];
 // Syllable accents. A long vowel holds the jaw through its sustain.
 const speech=[
 [10.45,11.91,'sioA'],[13.18,13.93,'eo'],[15.66,16.85,'wie'],[19.13,20.45,'ieoe'],[22.63,23.29,'ei'],[23.57,24.67,'aIi'],
 [36.62,38.04,'eoiiei'],[50.67,52.14,'eoioe'],[58.91,60.15,'oaEo'],[60.99,62,'eaO'],[62.93,63.82,'aI'],
 [79.12,80.34,'oaia'],[80.94,82.45,'eiAeO'],[83.74,85.32,'ieeii'],[87.55,88.2,'ao'],[89.28,90.17,'eoA'],[91.08,91.79,'ae'],[92.7,94.47,'iII'],
 [106.58,108.09,'ieiiO'],[113.95,115.1,'we'],[117.47,118.62,'wii'],[121.23,121.91,'au'],
 [134.71,136.06,'eOei'],[141.8,142.87,'eOei'],[145.37,146.39,'eOei'],[148.94,150.19,'eOei'],
 [163.46,165.11,'ieueA'],[174.31,176.72,'ieeaoI'],[177.12,178.38,'oIia'],[191.85,192.98,'eoii'],
 [204.61,205.01,'e'],[205.24,206.1,'aiii'],[218.62,219.23,'eui'],[219.32,219.83,'aa'],[219.96,221.26,'ueiaeoe'],
 [232.87,234.47,'ieO'],[250.07,250.78,'ae'],[251.15,251.76,'ie'],[251.92,252.48,'o'],[253.68,254.23,'o'],[255.39,255.9,'u'],[257.17,257.7,'o'],
 [258.51,260.23,'aieeoA'],[260.77,262.06,'ueoiI'],[262.51,263.89,'Oiee'],[264.25,265.96,'uieeI'],[278.09,279.98,'eIU'],[292.1,294.27,'eIU'],[311.05,312.73,'ieoI'],[316.46,318.63,'oaaoae']
 ];
 const running=()=>!inputLive&&(transport.current.key==='acid'||(transport.current.key==='local'&&$('local18').checked));
 const enabled=()=>running()&&$('score18').checked;
 const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
 let sec=0;
 const gate=(a,b,r=.32)=>ease((sec-a)/r)*ease((b-sec)/r);
 function mouth(){
  for(const [a,b,syllables] of speech){
   if(sec<a)break;
   if(sec>=b)continue;
   const f=(sec-a)/(b-a)*syllables.length,c=syllables[Math.floor(f)],v=c.toLowerCase();
   const pulse=Math.sin(Math.PI*(f%1)),hold=c!==v;
   const jaw=({a:.76,e:.5,i:.32,o:.64,u:.31,w:.22,s:.18})[v];
   return [jaw*gate(a,b,.059)*(hold?.81+.19*pulse:.26+.74*pulse), 'ouw'.includes(v)?.72:.03,'ei'.includes(v)?.81:0,0]
  }
  return [.026,0,.03,0]
 }
 const s={running,enabled,impacts,crowns,mouth,beat:0,rest:0,stage:false,gesture:0,smirk:0,close:0,dark:0,chapter:'',halt:0};
 s.update=()=>{
  sec=music.currentTime;
  s.stage=enabled()&&!low&&!dormant17()&&view.selectedIndex<2&&weight<.1;
  s.beat=(sec-38.48)*4/bar;
  s.chapter=passages.filter(x=>x[0]<=sec).at(-1)[1];
  s.rest=s.stage?Math.max(1-ease((sec-10.38)/1.6),gate(163.2,178.48,1.4),ease((sec-307.5)/4)):0;
  s.smirk=s.stage?Math.max(gate(79,80.9),gate(204.55,206.6),gate(218.3,222.4),gate(316,319)):0;
  s.close=s.stage?Math.max(gate(0,10.8,.75),gate(164,177.87,.9),gate(312.5,316.8,.78),ease((sec-318.7)/1.45)):0;
  s.halt=s.stage?Math.max(gate(204.35,206.45,.15),gate(249.85,258.55,.4),gate(218.45,222.2,.28)):0;
  s.gesture=s.stage?Math.max(gate(16,34,1.3),gate(38.5,59,1.4),gate(78.6,104,.65),gate(108.5,148,1.15),gate(178,203,.78),gate(222,248,1.1),gate(283,307.6,1.4)):0;
  s.dark=s.stage?Math.max(.76*(1-ease((sec-6.7)/4)),.43*gate(163.35,178.5,1.1),.81*gate(249.77,252.01,.18),gate(277.99,278.55,.085),.77*gate(312.8,316.63,.36),ease((sec-319.02)/2.42)):0
 };
 s.hand=side=>{
  let u=s.beat* Math.PI/4;
  const wave=.5+.5*sin(u*2+side*1.57);
  const pulse=gate(114.7,135.1)*(.5+.5*sin(s.beat*2*pi*(sec<117.6?1:sec<121.1?2:4)));
  return [s.gesture*(.68+.32*wave),wave,.29*pulse+.15*sin(u+side)]
 };
 s.paint=()=>{
  if(!s.stage)return;
  ctx.save();ctx.globalCompositeOperation='lighter';
  for(const {s:side,hand} of arms){
   const [x,y]=screen(hand),[amp,w,v]=s.hand(side);
   if(amp>.01&&!ritual.amount){
    const r=42+42*w+54*v;
    glow(x,y,r*1.4,.33*amp);
    ctx.save();ctx.translate(x,y);ctx.scale(1,.72);
    ctx.strokeStyle=side<0?'#ffb562':'#9de8ff';ctx.lineWidth=1.7;
    for(let i=0;i<3;i++){
     const a=side*(sec*1.75+i*2.09);
     ctx.globalAlpha=amp*(.6+.25*w);ctx.beginPath();ctx.arc(0,0,r,a,a+1.45);ctx.stroke()
    }
    ctx.restore()
   }
  }
  ctx.restore()
 };
 return s
})();

const marks=()=>acid18.enabled()?acid18.impacts:transport.usesTrackAnalysis?scoreMap:[15,37.5,52.5];
function notice(p){
 if(low||music.paused||music.currentTime<awakening+4&&isFinite(awakening))return;
 const side=p[15].y<p[16].y?-1:1,i=side<0?15:16;
 if(p[i].visibility<.6||p[i].y>p[i-4].y-.035){noticeSince=0;return}
 if(!noticeSince)noticeSince=performance.now();
 if(performance.now()-noticeSince<220)return;
 handSide=side;
 let now=music.currentTime;
 awakening=marks().find(t=>t>now+3.3&&t<now+10)??now+Math.max(4,period*10);
 noticeSince=0
}
music.addEventListener('seeking',()=>{awakening=Infinity;noticeSince=0});
controlBoard.on('input','lyrics',()=>{caption=$('lyrics').value.split('\n').map(l=>l.match(/^\[(\d+):(\d+(?:\.\d+)?)\]\s*(.*)$/)).filter(Boolean).map(m=>[60*m[1]+Number(m[2]),m[3]]).sort((a,b)=>a[0]-b[0])});
function stopLive(){
 if(!inputLive)return;if(movie)stopTake();let old=inputLive;inputLive=null;old.source.disconnect();old.media.getTracks().forEach(t=>t.stop());old.ctx.close();
 $('mic').textContent='Microphone';$('share').textContent='Tab audio';$('liveText').textContent='Live input stopped.';transport.live('')
}
async function listen(tab){
 if(movie)return say('Stop recording before changing live input.');
 if(inputLive){stopLive();return}
 let media,ctx;
 try{
 ctx=new AudioContext();await ctx.resume();
 media=tab?await navigator.mediaDevices.getDisplayMedia({video:true,audio:true}):await navigator.mediaDevices.getUserMedia({audio:true,video:false});
 if(!media.getAudioTracks().length)throw Error();
 const source=ctx.createMediaStreamSource(media),fft=ctx.createAnalyser();source.connect(fft);
 transport.pause();inputLive={media,source,ctx,fft};
 for(let tr of media.getTracks())tr.onended=()=>{if(inputLive?.media===media)stopLive()};
 $('mic').textContent=$('share').textContent='Stop input';transport.live(tab?'TAB AUDIO':'LIVE MIC');$('liveText').textContent='Live input active. Stop input here or press Play to return to the track.'
 }catch{media?.getTracks().forEach(t=>t.stop());ctx?.close();say(tab?'Select a tab with audio sharing enabled.':'Microphone unavailable or permission denied.')}
}
controlBoard.on('click','mic',()=>listen(false));controlBoard.on('click','share',()=>listen(true));
controlBoard.on('click','midi',async()=>{
 try{
 if(midiAccess){for(let port of midiAccess.inputs.values())port.onmidimessage=null;midiAccess=null;$('midi').textContent='MIDI';return}
 midiAccess=await navigator.requestMIDIAccess();for(let port of midiAccess.inputs.values())port.onmidimessage=e=>{
 let [type,n,v]=e.data;if((type&240)===144&&v>0&&n>=60&&n<66)theme.selectedIndex=n-60
 };$('midi').textContent='MIDI · '+midiAccess.inputs.size
 }catch{say('MIDI unavailable or permission denied.')}
});
controlBoard.on('click','project',()=>{
 projector=window.open('','vesperOutput','width=1100,height=680');
 if(!projector)return say('Allow the projector popup to continue.');
 const doc=projector.document,v=doc.createElement('video');doc.body.replaceChildren(v);doc.title='VESPER • Stage';doc.body.style='margin:0;background:black';v.style='width:100vw;height:100vh;display:block';v.autoplay=true;v.muted=true;v.srcObject=stage.captureStream(30);v.ondblclick=()=>v.requestFullscreen();say('Double-click the projector to go fullscreen.')
});
function stopTake(){if(movie?.rec.state==='recording')movie.rec.stop()}
controlBoard.on('click','recStop',stopTake);
controlBoard.on('click','recSave',()=>{if(!take)return;const a=document.createElement('a');a.href=take.url;a.download=take.name;a.click()});
controlBoard.on('click','record',async()=>{
 if(movie){stopTake();return}
 let out,stream;
 try{
 let [w,h]=[[1920,1080],[1080,1920],[1280,720],[3840,2160]][$('format').selectedIndex];
 if(pendingGuide)return say('Wait for vocal analysis to finish.');if(!inputLive&&music.paused&&(view.selectedIndex<2||$("sing").checked||guide&&$("useStem").checked))await transport.play();
 if(!inputLive&&music.paused&&view.selectedIndex<2)throw Error();
 let surface=document.createElement('canvas');surface.width=w;surface.height=h;
 stream=surface.captureStream(30);
 let source=inputLive?.source||showFX.output();if(source){out=source.context.createMediaStreamDestination();source.connect(out);
 stream.addTrack(out.stream.getAudioTracks()[0])}
 let mime=['video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/mp4','video/webm'].find(m=>MediaRecorder.isTypeSupported(m));
 let rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:w>2000?28000000:9000000}),parts=[];
 rec.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};
 rec.onerror=()=>say('Encoding error. Try 720p.');
 rec.onstop=()=>{
  if(out)source.disconnect(out);stream.getTracks().forEach(tr=>tr.stop());movie=null;$('recStop').hidden=true;$('record').textContent='Start recording';
  if(!parts.length)return say('No video captured. Try 720p.');
  if(take)URL.revokeObjectURL(take.url);
  take={url:URL.createObjectURL(new Blob(parts,{type:rec.mimeType})),name:'Vesper-'+Date.now()+(rec.mimeType.includes('mp4')?'.mp4':'.webm')};
  $('recSave').hidden=false;$('recSave').click();say('Recording ready. You can save it again from Studio.')
 };
 rec.start(1000);movie={rec,c:surface.getContext('2d'),w,h};$('record').textContent='Stop recording';$('recStop').hidden=false;openDesk(false)
 }catch{stream?.getTracks().forEach(tr=>tr.stop());say('Recording unavailable. Try 720p in Chrome.')}
});
window.addEventListener('pagehide',()=>{stopTake();stopLive();projector?.close()});
const bird3=group(torso),wingPair=[],fans=[],armor=[];
ell(bird3,black,0,0,0,.16,.19,.32).rotation.x=.55;
ell(bird3,black,0,.19,.17,.146,.139,.157);
ell(bird3,silver,0,.172,.35,.065,.047,.122);
for(let s of [-1,1]){
 ell(bird3,lit,.109*s,.218,.244,.021,.021,.021);
 let wing=group(bird3,s*.1,.07,.02);wingPair.push({s,wing});
 let fan=group(torso,s*1.45,.23,-.73);fans.push({s,fan});
 for(let i=0;i<13;i++){
  let q=group(wing,0,0,-.015*i);q.rotation.y=s*(.69+i*.076);
  ell(q,i%4?black:silver,0,0,.29,.055,.025,.41-.008*i).rotation.x=-.07;
  let plume=group(fan);plume.rotation.z=s*(-.98+i*.116);
  let len=3.36-.056*i;
  ell(plume,i%3?black:silver,0,len*.5,-i*.052,.155,len*.53,.064);
  tube(plume,i%4?gold:lit,.012,[0,.15,-i*.052+.07],[.018,len*.47,-i*.052+.073],[0,len,-i*.052+.042])
 }
}
for(let o of torso.children)if(Math.abs(Math.abs(o.position.x)-.768)<.001)armor.push([o,o.position.x]);
for(let {shoulder} of arms)for(let o of shoulder.children)if(o.position.y===.29)armor.push([o,o.position.x]);
let shift=0,stageAge=0;
function direct(dt,press){
 avatar=view.selectedIndex>=2;
 let time=music.currentTime,points=marks(),next=points.find(x=>x>=time),last=points.filter(x=>x<=time).at(-1),age=time-(last??-100);
 if(dormant17())age=100;stageAge=age;let build=dormant17()?Infinity:next-time;
 if(!low&&!inputLive&&weight<.1&&age<.44){const release=1-glass.ease(age/.44);head.rotation.x-=release*.145;head.rotation.y*=1-release;torso.position.z+=.19*release} else if(!low&&!inputLive&&weight<.1&&build<3&&build>=0){
  let rise=glass.ease((3-build)/2.5);head.rotation.x-=rise*.145;head.rotation.y*=1-rise;torso.position.z+=.19*rise
 }
 let open=!low&&!avatar&&$('raven').checked&&!inputLive;
 shift= open?glass.ease(age/.96)*(1-glass.ease((age-3.4)/2.45)):0;
 for(let [o,x] of armor){o.position.x=x+Math.sign(x)*.36*shift;o.position.z=(Math.abs(x)>.2?.33:-.08)+shift*.16}
 for(let {s,fan} of fans){const spread=shift*(1-ritual.amount);fan.visible=spread>.01;fan.scale.setScalar(spread);fan.rotation.z=s*(-.49-.95*(1-shift)+.055*sin(stageClock.time*3))}
 bird3.visible=ritual.amount<.1&&open&&build>=0&&build<8&&danceZoom<.1;
 if(bird3.visible){
  let fly=glass.ease((build-3.25)/4.75),away=1-glass.ease(build/1.18);
  bird3.position.set(1.86+fly*4-1.8*away,1.135+fly*2.3+away*1.3+.04*sin(stageClock.time*7),.22+fly*.62);
  bird3.rotation.y=-.81+.28*sin(stageClock.time*3);bird3.scale.setScalar(1-away);
  for(let {s,wing} of wingPair)wing.rotation.z=s*(fly+away>0.01?sin(stageClock.time*14)*.95:-1.32);
  if(!press&&weight<.1)head.rotation.y+=.39*(1-fly)*(1-away)
 }
 const section=music.currentTime<6?'Intro':age<3?'Drop':build<4?'Build-up':songEnergy[Math.floor(time)]<.35?'Breakdown':'Groove';
 const label=acid18.enabled()?'Acid Reactor · '+acid18.chapter:inputLive?'Live audio':section+(next!=null?'  /  Next accent '+clock(next):'');
 if($('cueText').textContent!==label)$('cueText').textContent=label;
}
function cameraShot(time,press){
 if(avatar){
  const dist=5.22+1.38*narrowness();
  cam.position.set(.05,1.89,dist);cam.lookAt(0,1.78,0)
 }else if(view.selectedIndex===1&&!low&&!danceZoom){
  const amp=(1-press)*(1-glass.ease((glass.age()+5.6)/2)*(1-glass.ease(glass.age()/1.8)));
  if(Number.isFinite(amp)){
   const close=glass.ease((sin(time*.39)-.35)/.61)*amp;
   cam.position.x+=amp*2.4*sin(time*.42);cam.position.y+=amp*(1.08+.84*sin(time*.26))+close*1.1;
   cam.position.z-=close*3.6;cam.lookAt(0,close*1.13,0)
  }
 }
}
function finishFrame(dt){
 let W=stage.width,H=stage.height,choice=theme.selectedIndex;
 ctx.save();ctx.resetTransform();ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
 if(avatar){
  ctx.fillStyle=view.selectedIndex===3?'#00ff00':'#10131c';ctx.fillRect(0,0,W,H);
  let z=Math.min(H/941,W/650);ctx.drawImage(renderer.domElement,(W-1672*z)*.5,(H-941*z)*.5,1672*z,941*z)
 }else if(choice){
  ctx.filter=['','hue-rotate(224deg) saturate(.72)','hue-rotate(164deg)','hue-rotate(-26deg) saturate(1.55)','hue-rotate(85deg)','saturate(.29) brightness(1.22)'][choice];
  ctx.drawImage(stage,0,0);ctx.filter='none';
  ctx.globalCompositeOperation='screen';
  let color=['','#ad91ff','#61ffff','#ff5b25','#b6ff89','#ffeacf'][choice];
  ctx.strokeStyle=ctx.fillStyle=color;ctx.lineWidth=Math.max(1,W/1350);
  for(let i=0;i<104;i++){
   let f=(stageClock.time*(.025+.015*sin(i))+i*.615)%1,x=W*(.5+.53*sin(i*267.1+stageClock.time*.04)),y=H*(1-f),r=H*(.001+.002*(1+sin(i)));
   ctx.globalAlpha=.18+.34*sin(pi*f)**2;ctx.beginPath();
   if(choice===2){ctx.arc(x,y,r*3,0,2*pi);ctx.stroke()}
   if(choice===3){ctx.moveTo(x,y);ctx.lineTo(x+r,y+r*4);ctx.stroke()}
   if(choice===4){ctx.ellipse(x,y,r*2,r*.61,stageClock.time+i,0,2*pi);ctx.fill()}
   if(choice===5){ctx.fillRect(x-r*2,y,r*4,1);ctx.fillRect(x,y-r*2,1,r*4)}
   if(choice===1&&i<19){ctx.globalAlpha=.16;ctx.ellipse(W*.5,H*.41,H*(.38+i*.024),H*.13,sin(stageClock.time*.29+i*.078)*.9,0,pi*2);ctx.stroke()}
  }
 }
 ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
 if(acid18.dark){
  ctx.fillStyle='#030205';ctx.globalAlpha=acid18.dark;ctx.fillRect(0,0,W,H);ctx.globalAlpha=1
 }
 const line=caption.filter(q=>q[0]<=music.currentTime).at(-1);
 if(line&&music.currentTime-line[0]<8&&!inputLive){
  ctx.font='600 '+Math.round(Math.min(H*.044,W*.05))+'px system-ui';ctx.textAlign='center';ctx.shadowColor='black';ctx.shadowBlur=8;ctx.fillStyle='#fff';ctx.fillText(line[1],W/2,H*.83,W*.91)
 }
 ctx.restore();
 if(movie){
  let {c,w,h}=movie,z=Math.max(w/W,h/H);
  c.drawImage(stage,(w-W*z)/2,(h-H*z)/2,W*z,H*z)
 }
}

let guide=null,pendingGuide=null,voiceVersion=0;
const initialVoiceText=$('voiceStatus').textContent;
function resetGuide(file){transport.guide(false);
 voiceVersion++;pendingGuide?.terminate();pendingGuide=null;guide=null;
 $('mixName').textContent=file?file.name:'Only the full song plays and records.';
 $('chooseVoice').disabled=!file;$('timing').hidden=$('pairPlay').hidden=true;
 $('voiceStatus').textContent=initialVoiceText;$('useStem').checked=true;
 $('voiceShift').value=0;updateShift();$('sing').disabled=false
}
function updateShift(){
 const value=+$('voiceShift').value;
 $('shiftValue').textContent=value?Math.abs(value)+' ms '+(value<0?'early':'late'):'0 ms'
}
controlBoard.on('input','voiceShift',updateShift);
for(let [name,delta] of [['earlier',-40],['later',40],['zeroShift',0]])controlBoard.on('click',name,()=>{
 $('voiceShift').value=delta?+$('voiceShift').value+delta:0;updateShift()
});
controlBoard.on('input','jawGain',()=>$('jawValue').textContent=$('jawGain').value+'%');
controlBoard.on('click','chooseMix',()=>$('mixFile').click());
controlBoard.on('change','mixFile',e=>{const f=e.target.files[0];if(f){transport.upload([f],false)}e.target.value=''});
controlBoard.on('click','chooseVoice',()=>$('voiceFile').click());
controlBoard.on('change','voiceFile',e=>{const f=e.target.files[0];if(f)analyzeStem(f);e.target.value=''});
controlBoard.on('click','detach',()=>resetGuide({name:$('mixName').textContent}));
controlBoard.on('change','useStem',()=>{$('sing').disabled=!!guide&&$('useStem').checked;transport.guide($('sing').disabled)});
controlBoard.on('click','pairPlay',()=>{transport.seek(0);openDesk(false);transport.play()});
async function analyzeStem(file){
 if(!transport.usesTrackAnalysis)return;
 if(movie)return say("Finish recording before loading vocals.");
 stopLive();transport.pause();resetGuide({name:$('mixName').textContent});
 const id=voiceVersion;
 $('voiceStatus').textContent='Analyzing vocals locally…';
 try{
  const off=new OfflineAudioContext(1,1,16000);
  const audio=await off.decodeAudioData(await file.arrayBuffer());
  if(id!==voiceVersion)return;
  let data=audio.getChannelData(0).slice();
  if(audio.numberOfChannels>1){
   let other=audio.getChannelData(1);
   for(let i=0;i<data.length;i++)data[i]=.5*(data[i]+other[i])
  }
  const src=URL.createObjectURL(new Blob([$('lipWorker').textContent],{type:'text/javascript'}));
  let worker;try{worker=new Worker(src)}finally{URL.revokeObjectURL(src)}
  pendingGuide=worker;
  const result=await new Promise((ok,fail)=>{
   worker.onmessage=e=>ok(e.data);worker.onerror=fail;worker.postMessage(data,[data.buffer])
  });
  if(id!==voiceVersion)return;
  if(result.peak<.00001){$('voiceStatus').textContent='This stem is silent. Choose a different vocal file.';return}
  guide={poses:result.poses,duration:audio.duration};
  const mismatch=Math.abs(audio.duration-music.duration)>.5;
  $('voiceStatus').textContent='Ready · '+file.name+(mismatch?' · Lengths differ. Check the start timing.':' · Silent guide');
  $('timing').hidden=$('pairPlay').hidden=false;
  $('sing').disabled=true;$('sing').checked=false;
  transport.guide(true)
 }catch(err){
  if(id===voiceVersion)$('voiceStatus').textContent='Could not analyze this file. Try a WAV or MP3 vocal stem.'
 }finally{if(id===voiceVersion){pendingGuide?.terminate();pendingGuide=null}}
}
function poseAtSongTime(){
 if(!guide||!$('useStem').checked||inputLive)return null;
 const time=music.currentTime-Number($('voiceShift').value)/1000;
 let pose=[0,0,0,0];
 if(time<0||time>=guide.duration||music.ended)return pose;
 const at=(time+.034)/.016,base=Math.floor(at),weight=at-base;
 for(let k=-2;k<=2;k++){
  let i=(base+k)*4,a=[.06,.24,.4,.24,.06][k+2];
  for(let j=0;j<4;j++)pose[j]+=a*((guide.poses[i+j]||0)*(1-weight)+(guide.poses[i+j+4]||0)*weight)
 }
 return pose
}

// Rule it keeps: stage time moves in one place, once per drawn frame. Everything else can only read it.
class StageClock{
 #stamp=0;#time=0;#step=0;#open=false
 get time(){return this.#time}      // seconds of animation; runs slower or faster than real time, see advance()
 get stamp(){return this.#stamp}    // the browser's timestamp of the last drawn frame, in ms; 0 = nothing drawn yet
 since(ms){return ms-this.#stamp}
 // opens a frame and returns the real seconds since the last one, never more than .16 so a stall cannot jump the show
 begin(ms){this.#step=Math.min(.16,(ms-this.#stamp)/1000);this.#stamp=ms;this.#open=true;return this.#step}
 // moves stage time by this frame's step times rate; a second call in the same frame is a programming error
 advance(rate){
  if(!this.#open)throw new Error('StageClock.advance: no frame is open (begin() missing, or advance() called twice)');
  this.#open=false;this.#time+=this.#step*rate
 }
}
const stageClock=new StageClock;
let energy=0,mid=0,high=0,pulse=0,mean=.2,cool=0;
function band(i,j){let s=0;for(let a=i;a<j;a++)s+=bins[a];return s/(j-i)/255}
function fanAngle(j,k){return 1.02+.48*sin(.83*stageClock.time+j*1.9)+k*.041+mid*.22}
function frame(ms){
 if(!renderer.isWebGLRenderer){if(art.naturalWidth){ctx.drawImage(art,0,0,stage.width,stage.height);view19.painted()}else requestAnimationFrame(frame);return}
 requestAnimationFrame(frame);if(!art.naturalWidth||stageClock.since(ms)<(low?32:15))return;
 let dt=stageClock.begin(ms);let active=!music.paused||!!inputLive;
 if(inputLive)inputLive.fft.getByteFrequencyData(bins);else transport.read(bins);
 let b=active?band(1,6):0,m=active?band(8,64):0,h=active?band(120,500):0;
 mean+=(b-mean)*dt*4;cool-=dt;
 if(b>mean+.085&&cool<0&&b>.27){pulse=b;cool=.23}
 pulse*=Math.exp(-dt*8);let power=low?.22:1;
 energy+=(b*b*power-energy)*Math.min(1,dt*19);mid+=(m*power-mid)*Math.min(1,dt*10);high+=(h*power-high)*Math.min(1,dt*12);
 let beat=pulse*power;stageClock.advance(low?.12:active?1+energy*.28:.24);
 let W=stage.width,H=stage.height,z=Math.min(Math.max(W/1672,H/941),H/922,W/760);
 let dy=(H-z*941)*.5;if(H<z*941)dy=Math.max(dy,-25*z);
 ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#070608';ctx.fillRect(0,0,W,H);
 ctx.setTransform(z,0,0,z,W/2-z*836,dy);
 ctx.drawImage(art,0,0);
 const dusk=ctx.createLinearGradient(0,300,0,790);
 dusk.addColorStop(0,cinematic?'rgba(5,4,5,.86)':'rgba(9,5,4,.6)');dusk.addColorStop(.86,'rgba(13,7,6,.43)');dusk.addColorStop(1,'rgba(12,7,6,0)');
 ctx.fillStyle=dusk;ctx.fillRect(0,0,1672,941);
 for(let side of [-1,1]){
 let edge=side===1?1672:0;
 if(W>z*1672){let g=ctx.createLinearGradient(edge,0,edge-side*220,0);g.addColorStop(0,'#070608');g.addColorStop(1,'#07060800');ctx.fillStyle=g;ctx.fillRect(edge,0,-side*220,941)}
 }
 if(H>z*941)for(let side of [-1,1]){let y=side===1?941:0,g=ctx.createLinearGradient(0,y,0,y-side*130);g.addColorStop(0,'#070608');g.addColorStop(1,'#07060800');ctx.fillStyle=g;ctx.fillRect(0,y,1672,-side*130)}
 ctx.globalCompositeOperation='lighter';
 acid18.update();ritual.update();pose(dt,active,b,m,beat);
 ctx.save();ctx.beginPath();ctx.arc(828,337,332,0,2*pi);
 ctx.shadowColor='#ff861c';ctx.shadowBlur=32;ctx.strokeStyle='#ff8819';ctx.lineWidth=7;ctx.stroke();
 ctx.shadowBlur=10;ctx.strokeStyle='#ffdd91';ctx.lineWidth=3;ctx.stroke();ctx.restore();
 for(let s of [-1,1]){
 for(let i=0;i<115;i++){
 let a=-.71+i*.019,dx=s*cos(a),dy=-sin(a),freq=bins[Math.floor(2*Math.pow(210,i/115))]/255;
 let l=(1+Math.pow(freq,2)*power*90+beat*10)*(1-.96*settle);
 line(828+dx*341,337+dy*341,828+dx*(341+l),337+dy*(341+l),'rgba(255,174,90,'+(.19+mid)+')',2)
 }
 }
 showFX.detect(ritual.drumTrack?ritual.drums:b,m);showFX.sky();mist();
 if(ritual.amount){ctx.save();ctx.globalCompositeOperation='source-over';ctx.fillStyle='rgba(3,4,16,'+ritual.amount*.87+')';ctx.fillRect(0,0,1672,941);ctx.restore()}
 renderBot(beat);acid18.paint();
 for(let s of [-1,1]){
 if(mid>.01){
 ctx.save();ctx.globalAlpha=1-.97*settle;
 for(let j=0;j<3;j++){
 let x=836+s*(244+j*203),y=820;
 glow(x,y,95+beat*140,mid*1.6,.72);
 for(let k=0;k<9;k++){
 let a=fanAngle(j,k),u=x+s*1350*cos(a),v=y-1350*sin(a);
 let g=ctx.createLinearGradient(x,y,u,v);g.addColorStop(0,'rgba(255,161,75,'+Math.min(.9,mid*1.4+beat*.3)+')');g.addColorStop(.74,'#ffb66300');
 line(x,y,u,v,g,k%4===0?2.3:.7);
 ctx.globalAlpha=.078*(1-.97*settle);line(x,y,u,v,g,18);ctx.globalAlpha=1-.97*settle
 }
 }
 ctx.restore();
 }
 }
 for(let [x,q,d,p] of embers){
 let life=(q+stageClock.time*(.04+d*.084))%1,xx=x+42*sin(stageClock.time*.8+p+life*5),y=821-life*(360+d*510);
 ctx.globalAlpha=(1-.96*settle)*Math.min(1,(.15+high*2+beat*.4)*sin(life*pi)*(.6+.4*sin(stageClock.time*4+p)));
 line(xx,y,xx+sin(p)*2,y+d*(2+high*24+beat*8),'#ffa052',.55+d*1.5);
 }
 ctx.globalAlpha=1;
 ctx.globalCompositeOperation='source-over';
 if(!low&&!avatar&&music.currentTime>6)for(let [a,b,c,d] of flock){
 let p=((stageClock.time/18+a*.28)%1);if(p>.64)continue;
 let x=836+(b>.5?1:-1)*(190+1080*p+sin(d+stageClock.time*.8)*84),y=635-1080*p-c*155+sin(stageClock.time+d)*48;
 ctx.globalAlpha=Math.min(1,p*12,(.64-p)*10);bird(x,y,(6+25*c)*(1+p),stageClock.time*(8+3*c)+d,.35*sin(stageClock.time+d));
 }
 ctx.globalAlpha=1;
 if(!avatar){showFX.stageFire();ritual.draw();haze15();drawDJ();
 audience.draw(z,dy,dt);if(ritual.flash){ctx.save();ctx.globalCompositeOperation='screen';ctx.fillStyle='rgba(161,83,227,'+ritual.flash*.21+')';ctx.fillRect(0,0,1672,941);ctx.restore()}if(!ritual.amount)glass.draw()}showFX.curtain();finishFrame(dt);view19.painted();
}

transport.mount(connectStage())
requestAnimationFrame(frame)
