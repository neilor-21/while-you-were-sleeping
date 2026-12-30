import * as T from './three.js'
import * as C from './physics.js'
const canvas=document.createElement('canvas')
const context=canvas.getContext('webgl2',{alpha:true,antialias:true})||canvas.getContext('webgl',{alpha:true,antialias:true})
const renderer=context?new T.WebGLRenderer({canvas,context,alpha:true,antialias:true}):null
const ctx=renderer?null:canvas.getContext('2d')
const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,1,5000)
camera.position.z=2500
function resize(){
 const w=innerWidth,h=innerHeight
 if(!renderer){canvas.width=w;canvas.height=h;return}
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.65))
 renderer.setSize(w,h)
 Object.assign(camera,{left:-w/2,right:w/2,top:h/2,bottom:-h/2})
 camera.updateProjectionMatrix()
}
resize();addEventListener('resize',resize)
const light=new T.DirectionalLight(0xfff6e9,2.2)
light.position.set(-4,7,5)
const rim=new T.DirectionalLight(0x90dfff,3)
rim.position.set(4,3,-3)
scene.add(light,rim,new T.HemisphereLight(0xfffaff,0xb4bcff,1.6))
const group=(parent,x=0,y=0,z=0)=>{const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
const material=(color,roughness=.42)=>new T.MeshStandardMaterial({color,roughness})
const blue=material(0x3686ed),ice=material(0x88e6ff),gold=material(0xffcc68,.25),pink=material(0xff8c9f),face=material(0xffe4cb),ink=material(0x151337),white=material(0xffffff),azure=material(0x075af5,.19)
const sphere=new T.SphereGeometry(1,32,22)
function mesh(parent,geometry,mat,x=0,y=0,z=0){
 const m=new T.Mesh(geometry,mat);m.position.set(x,y,z);parent.add(m);return m
}
function oval(parent,mat,x,y,z,w,h,d){const m=mesh(parent,sphere,mat,x,y,z);m.scale.set(w,h,d);return m}
function line(parent,points,r,mat){
 mesh(parent,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v))),16,r,8,false),mat)
}
const fairy=group(scene),head=group(fairy,0,12,10),wings3=[],eyes=[],lashes=[]
oval(fairy,blue,0,-52,-6,39,58,36)
oval(fairy,ice,0,-60,18,28,41,16)
oval(head,blue,0,0,0,87,77,67)
oval(head,face,0,-10,25,74,59,50)
for(const s of [-1,1]){
 const wing=group(fairy,s*21,-26,-27);wings3.push(wing)
 for(const upper of [true,false]){
 const lobe=group(wing,s*(upper?88:74),upper?54:-41,0)
 lobe.rotation.z=s*(upper?-.85:.97)
 const size=upper?104:73
 oval(lobe,blue,0,0,0,upper?57:48,size,17)
 oval(lobe,ice,0,0,5,upper?48:39,size-10,15)
 oval(lobe,blue,0,0,12,28,size*.68,10)
 oval(lobe,ice,0,0,16,19,size*.52,8)
 for(let i=-1;i<=1;i++)oval(lobe,white,i*15,size*.77-Math.abs(i)*7,14,4,5,3)
 }
 line(head,[[s*27,61,0],[s*40,98,0],[s*61,110,3]],3,ink)
 oval(head,gold,s*61,110,3,9,9,9)
 oval(head,pink,s*48,-23,63,11,6,4)
 const lash=group(head,s*30,-5,72);lashes.push(lash)
 line(lash,[[-13,3,0],[0,-4,1],[13,3,0]],2.5,ink)
 const eye=group(head,s*30,-5,70);eyes.push(eye)
 oval(eye,ink,0,0,0,9,13,6);oval(eye,white,-3,5,6,3,3,2)
 oval(fairy,ice,s*28,-64,42,16,17,16)
 oval(fairy,blue,s*19,-100,9,16,13,14)
}
line(head,[[-8,-24,75],[0,-29,75],[8,-24,75]],2,ink)
const shape=new T.Shape()
shape.moveTo(0,26);shape.bezierCurveTo(-39,102,-133,27,0,-64);shape.bezierCurveTo(133,27,39,102,0,26)
const heartGeo=new T.ExtrudeGeometry(shape,{depth:18,bevelSegments:10,bevelSize:10,bevelThickness:14,curveSegments:32})
heartGeo.center()
const heart=mesh(scene,heartGeo,azure)
const world=new C.World({gravity:new C.Vec3(0,-630,0)})
const drops=[]
let pointer=0
addEventListener('pointermove',e=>pointer=e.clientX/innerWidth-.5)
function burst(){
 if(reduced||drops.length>60)return
 for(let i=0;i<20;i++){
 const body=new C.Body({mass:1,shape:new C.Sphere(7)})
 const angle=i*Math.PI/10
 body.position.set(Math.cos(angle)*58,heart.position.y+Math.sin(angle)*58,120)
 body.velocity.set(220*Math.cos(angle),230+210*Math.sin(angle),0)
 body.angularVelocity.set(rand()*4,rand()*6,rand()*6-3)
 world.addBody(body)
 const m=mesh(scene,heartGeo,[gold,ice,pink,azure][i%4]);m.scale.setScalar(.08+rand()*.1)
 drops.push({body,m,life:2.1})
 }
}
const clock=new T.Clock()
function frame(){
 const dt=Math.min(clock.getDelta(),.05),t=reduced?0:clock.elapsedTime,p=state.p,w=clamp(p*5),a=clamp((p-.23)*5),b=clamp((p-.61)*4)
 const box=sky.getBoundingClientRect(),h=kiss.getBoundingClientRect()
 fairy.visible=a<1
 fairy.position.set(0,innerHeight/2-box.top-box.height/2+box.width*(-.04+.13*w),0)
 fairy.scale.setScalar(box.width/500*(1-a*a))
 fairy.rotation.set(.03,.24*pointer+.08*Math.sin(t),.19*(1-w)+.04*Math.sin(t*2))
 head.position.y=12+3*Math.sin(t*2)
 for(let i=0;i<2;i++){
 wings3[i].rotation.y=(i?1:-1)*(.79*(1-w)+.2+w*.2*Math.sin(8*t))
 eyes[i].visible=w>.56;lashes[i].visible=w<=.56
 eyes[i].scale.y=clamp((w-.56)*4)*(.98-.9*Math.pow(Math.max(0,Math.cos(t*2)),80))
 }
 heart.visible=b>0
 heart.position.y=innerHeight/2-h.top-h.height/2
 heart.scale.setScalar(Math.max(.0001,(h.width-28)/176*b))
 heart.rotation.set(.14*Math.cos(t),.32*Math.sin(t*1.5)+(1-b)*3,.045*Math.sin(t*2))
 if(ctx)ctx.clearRect(0,0,canvas.width,canvas.height)
 if(drops.length)world.step(1/60,dt,3)
 for(let i=drops.length-1;i>=0;i--){
 const d=drops[i];d.life-=dt;d.m.position.copy(d.body.position);d.m.quaternion.copy(d.body.quaternion)
 if(ctx){
 ctx.save();ctx.translate(innerWidth/2+d.m.position.x,innerHeight/2-d.m.position.y);ctx.rotate(d.m.rotation.z)
 ctx.fillStyle='#'+d.m.material.color.getHexString();ctx.font=Math.round(165*d.m.scale.x)+'px serif';ctx.fillText('♥',0,0);ctx.restore()
 }
 if(d.life<0||!b){world.removeBody(d.body);scene.remove(d.m);drops.splice(i,1)}
 }
 renderer?.render(scene,camera)
}
frame();document.querySelector('main').append(canvas);if(renderer)document.body.classList.add('depth');window.burst=burst
if(renderer)renderer.setAnimationLoop(frame);else gsap.ticker.add(frame)
canvas.addEventListener('webglcontextlost',()=>{renderer.setAnimationLoop(null);document.body.classList.remove('depth');canvas.remove();window.burst=null})
