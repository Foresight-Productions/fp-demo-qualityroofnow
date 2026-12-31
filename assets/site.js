(function(){
var d=document,R=d.documentElement,$=function(s,r){return(r||d).querySelector(s)},$$=function(s,r){return[].slice.call((r||d).querySelectorAll(s))};
var n=$('#nav'),t=$('.nav-toggle');
function menu(o){n.classList.toggle('open',o);t.setAttribute('aria-expanded',o);t.setAttribute('aria-label',o?'Close menu':'Open menu');d.body.style.overflow=o?'hidden':''}
t.addEventListener('click',function(){menu(!n.classList.contains('open'))});
$$('.nav-links a').forEach(function(a){a.addEventListener('click',function(){menu(false)})});
d.addEventListener('keydown',function(e){if(e.key==='Escape'&&n.classList.contains('open')){menu(false);t.focus()}});
addEventListener('resize',function(){if(innerWidth>900&&n.classList.contains('open'))menu(false)});

/* now, soon or not yet */
var ck=$('.check'),box=$('.write textarea'),last='';
if(ck){var W=$('.word',ck),why=$('.why',ck),send=$('.tomsg',ck),A={
 now:['Now','Water is getting in, or it is about to. Put a bucket under it, stay off the roof, and call.'],
 soon:['Soon','It is wearing out, and it is still working. A good time to have it looked at is before the next season, while you can still pick the week.'],
 not:['Not yet','Nothing here says trouble. Look again after the next big wind, and keep the valleys clear of leaves.']};
 var judge=function(){var on=$$('input:checked',ck),k='not';on.forEach(function(i){if(i.value==='now')k='now';else if(k!=='now')k='soon'});
  ck.setAttribute('data-k',k);if(W.textContent!==A[k][0]){W.textContent=A[k][0];if(window.gsap&&R.classList.contains('js')&&!matchMedia('(prefers-reduced-motion:reduce)').matches)gsap.fromTo(W,{yPercent:45,opacity:0},{yPercent:0,opacity:1,duration:.5,ease:'power3.out'})}why.textContent=A[k][1];
  send.setAttribute('data-say',on.length?on.map(function(i){return i.getAttribute('data-t')}).join('. ')+'.':'I would like somebody to look at my roof.')};
 $$('input',ck).forEach(function(i){i.addEventListener('change',judge)});judge()}
$$('[data-say]').forEach(function(a){a.addEventListener('click',function(){if(box&&(!box.value.trim()||box.value===last)){box.value=a.getAttribute('data-say')+' ';last=box.value}})});
var w=$('.write');if(w)w.addEventListener('submit',function(e){e.preventDefault();$('.note').textContent='This is a preview, so the form is not connected yet. Call (509) 203-4109.'});
/* posted hours */
var now=new Date(new Date().toLocaleString('en-US',{timeZone:'America/Los_Angeles'})),hr=now.getHours()+now.getMinutes()/60,wd=now.getDay(),H=[[12,16],[7,19],[7,19],[7,19],[7,19],[7,19],[7,15]][wd];
$$('.now').forEach(function(x){x.textContent=hr>=H[0]&&hr<H[1]?'Open right now.':hr<H[0]?(wd?'Opens at 7 this morning.':'Opens at noon today.'):wd===6?'Closed now. Open tomorrow at noon.':'Closed now. Open tomorrow at 7.'});
var bar=$('.bar'),go=$('#go'),op=$('.open');
if(bar){var near=false,put=function(){bar.classList.toggle('off',near||scrollY<(op&&R.classList.contains('cine')?op.offsetHeight-innerHeight*.75:innerHeight*.4))};
 if(go&&window.IntersectionObserver)new IntersectionObserver(function(e){near=e[0].isIntersecting;put()}).observe(go);addEventListener('scroll',put,{passive:true});put()}

/* one roof, one year. The photograph never moves. Only its light does: frost on the panels, cloud shadow, glare, low evening sun */
if(!R.classList.contains('cine'))return;
var view=$('.view'),cv=$('.glass'),im=$('.roof img'),wds=$$('.wd'),lines=$$('.says p'),gl=null;
function plain(){R.classList.remove('cine');R.classList.remove('gl');cv.style.display='none';if(window.ScrollTrigger)ScrollTrigger.getAll().forEach(function(s){s.kill()})}
try{gl=cv.getContext('webgl',{alpha:false,antialias:false})}catch(e){}
if(!gl||!window.gsap||!window.ScrollTrigger)return plain();
gsap.registerPlugin(ScrollTrigger);ScrollTrigger.config({ignoreMobileResize:true});
var VS='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}',
FS='precision highp float;uniform sampler2D F,A,N,X;uniform vec2 Rz,G;uniform vec4 B;uniform float t,on,D;'+
'float w(float i){return smoothstep(.72,.28,abs(t-i));}'+
'float relief(vec2 f){return (texture2D(A,vec2(f.x,.5+f.y*.5)).r-.502)*2.;}'+
'void main(){vec2 p=vec2(gl_FragCoord.x,Rz.y-gl_FragCoord.y);'+
'float i0=w(0.),i1=w(1.),i2=w(2.),i3=t>3.?1.:w(3.),s=i0+i1+i2+i3;i0/=s;i1/=s;i2/=s;i3/=s;'+
'vec2 f=(p-B.xy)/B.zw;'+
/* heat bends what is far away the most */
'float far=smoothstep(.62,.14,f.y)*step(0.,f.y);f+=i2*far*vec2(sin(f.y*150.+t*46.),sin(f.x*62.+f.y*90.-t*38.))*vec2(.0011,.0016);'+
'vec3 sky=vec3(.745,.880,.965)*i0+vec3(.105,.375,.690)*i1+vec3(1.,.905,.540)*i2+vec3(.800,.225,.130)*i3;'+
'vec3 ink=vec3(.075,.130,.345)*i0+vec3(.880,.950,1.)*i1+vec3(.780,.150,.090)*i2+vec3(1.,.945,.850)*i3;'+
/* each word comes up from behind the ridge and goes down behind it again */
'float k=clamp(floor(t+.5),0.,3.),off=smoothstep(.24,.5,abs(t-k))*G.y;if(k>2.5&&t>k)off=0.;float ty=p.y-G.x-off;'+
'float word=ty>0.&&ty<G.y?texture2D(X,vec2(p.x/Rz.x,(k+ty/G.y)*.25)).r:0.;'+
'vec3 c=mix(sky,ink,word);'+
'if(f.y>0.){vec3 q=texture2D(F,vec2(f.x,min(f.y,.999))).rgb;float L=dot(q,vec3(.3,.59,.11));float m=texture2D(A,vec2(f.x,min(f.y,.996)*.5)).r;float h=relief(vec2(f.x,min(f.y,.996)));'+
'vec3 air=mix(vec3(1.),clamp(q/.83,0.,1.08),smoothstep(.0,.165,f.y)*(1.-.62*smoothstep(.865,.935,f.x)));c*=air;'+
'float dp=max(f.y-.085,.03);vec2 P=vec2((f.x-.4)/dp,1./dp);'+
'float side=mix(.75,-1.05,smoothstep(.2,2.7,t)),up=i0*.78+i1*1.12+i2*1.42+i3*1.25;'+
'vec3 tint=vec3(.86,.98,1.16)*i0+vec3(.90,1.,1.10)*i1+vec3(1.14,1.05,.86)*i2+vec3(1.50,.86,.52)*i3;'+
'vec3 r=mix(vec3(L),q,.55)*tint*up*(1.+side*h*.6);'+
/* low sun and noon glare lie on the flat of the panels */
'float pan=smoothstep(-.35,.12,h)*smoothstep(.10,.32,L);float sx=mix(.12,.86,smoothstep(1.3,3.,t));'+
'r+=pan*exp(-pow((f.x-sx)*1.9,2.))*smoothstep(1.05,.16,f.y)*(vec3(.40,.35,.22)*i2+vec3(.62,.27,.09)*i3);'+
/* frost: first on the flats, thin over the ribs, never the same twice */
'float nr=smoothstep(.10,.34,dp),n1=texture2D(N,P*vec2(.21,.17)+.31).r,n2=mix(.5,texture2D(N,mat2(.87,.5,-.5,.87)*P*vec2(.62,.71)).r,nr),n3=mix(.5,texture2D(N,mat2(.6,-.8,.8,.6)*P*vec2(2.3,2.9)).r,nr),gr=fract(sin(dot(floor(p/D),vec2(12.9898,78.233)))*43758.5453);'+
'float cold=i0*smoothstep(.10,.44,.80-(n1*.52+n2*.32+n3*.16)*1.02+h*.40+(gr-.5)*.13)*smoothstep(.06,.24,L);'+
'r=mix(r,vec3(.90,.965,1.)*(.90+.36*L+.08*(gr-.5))*(1.+h*.3),cold*.92);'+
/* wind: the shadows of clouds cross the panels */
'float cl=texture2D(N,P*vec2(.062,.030)+vec2(-t*.62+.16,t*.12)).r;r*=mix(1.,mix(1.42,.34,smoothstep(.46,.74,cl)),i1);'+
'r=mix(r,1.-exp(-(r-.66)/.34)*.34,step(.66,r));c=mix(c,r,m);}'+
'gl_FragColor=vec4(c,1.);}';
function sh(ty,src){var s=gl.createShader(ty);gl.shaderSource(s,src);gl.compileShader(s);return gl.getShaderParameter(s,gl.COMPILE_STATUS)?s:null}
var a=sh(gl.VERTEX_SHADER,VS),b=sh(gl.FRAGMENT_SHADER,FS);if(!a||!b)return plain();
var pr=gl.createProgram();gl.attachShader(pr,a);gl.attachShader(pr,b);gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return plain();
gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);var al=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(al);gl.vertexAttribPointer(al,2,gl.FLOAT,false,0,0);
var U={};['F','A','N','X','Rz','G','B','t','D'].forEach(function(k){U[k]=gl.getUniformLocation(pr,k)});
var tex=[0,1,2,3].map(function(i){var x=gl.createTexture(),w=i===2?gl.REPEAT:gl.CLAMP_TO_EDGE;gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,x);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);return x});
[U.F,U.A,U.N,U.X].forEach(function(u,i){gl.uniform1i(u,i)});
function load(i,src){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tex[i]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src)}
function pull(u){return new Promise(function(ok,no){var g=new Image();g.onload=function(){ok(g)};g.onerror=no;g.src=u})}
var S={t:0},ready=false,seen=true;
function draw(){if(!ready||!seen||gl.isContextLost())return;gl.uniform1f(U.t,S.t);gl.drawArrays(gl.TRIANGLES,0,3);lines.forEach(function(l,i){var o=Math.max(0,Math.min(1,(.42-Math.abs(S.t-i))/.16));if(i===3&&S.t>3)o=1;l.style.opacity=o})}
function size(){var o=view.getBoundingClientRect(),dp=Math.min(devicePixelRatio||1,o.width<700?2:1.5),q=im.getBoundingClientRect(),e=wds[0].getBoundingClientRect(),cs=getComputedStyle(wds[0]);cv.width=Math.round(o.width*dp);cv.height=Math.round(o.height*dp);gl.viewport(0,0,cv.width,cv.height);
 gl.uniform2f(U.Rz,cv.width,cv.height);gl.uniform4f(U.B,(q.left-o.left)*dp,(q.top-o.top)*dp,q.width*dp,q.height*dp);
 var c=d.createElement('canvas'),h=Math.round(e.height*dp),x;c.width=cv.width;c.height=h*4;x=c.getContext('2d');x.fillStyle='black';x.fillRect(0,0,c.width,c.height);x.fillStyle='white';x.font=cs.fontWeight+' '+parseFloat(cs.fontSize)*dp+'px '+cs.fontFamily;x.textBaseline='alphabetic';if('letterSpacing' in x)x.letterSpacing=parseFloat(cs.letterSpacing)*dp+'px';
 var m=x.measureText('H'),by=(h-(m.fontBoundingBoxAscent+m.fontBoundingBoxDescent))/2+m.fontBoundingBoxAscent;wds.forEach(function(el,i){x.fillText(el.textContent,(e.left-o.left)*dp,h*i+by)});
 load(3,c);gl.uniform2f(U.G,(e.top-o.top)*dp,h);draw()}
Promise.all([pull(im.currentSrc||im.src),pull('assets/relief.webp'),pull('assets/cloud.webp'),d.fonts?d.fonts.load('700 80px Krub'):0]).then(function(r){
 load(0,r[0]);load(1,r[1]);load(2,r[2]);ready=true;R.classList.add('gl');size();
 var tl=gsap.timeline({defaults:{ease:'none'},onUpdate:draw,scrollTrigger:{trigger:'.open',start:'top top+=60',end:'bottom bottom',scrub:.35}});
 tl.to(S,{t:1,duration:.27,ease:'power1.inOut'},.06).to(S,{t:2,duration:.27,ease:'power1.inOut'},.36).to(S,{t:3,duration:.27,ease:'power1.inOut'},.66).to({},{duration:.07},.93);
 var rt,lw=innerWidth,lh=innerHeight;addEventListener('resize',function(){if(innerWidth===lw&&Math.abs(innerHeight-lh)<140)return;lw=innerWidth;lh=innerHeight;clearTimeout(rt);rt=setTimeout(size,140)});
 if(window.IntersectionObserver)new IntersectionObserver(function(e){seen=e[0].isIntersecting;if(seen)draw()}).observe(view)}).catch(plain);
cv.addEventListener('webglcontextlost',function(e){e.preventDefault();plain()});
})();
