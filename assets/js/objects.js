import * as THREE from '../vendor/three.module.min.js';
import {shell, paint} from './geometry.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const rows = [...document.querySelectorAll('.svc')];
const orange = 0xff5217;
const smooth = THREE.MathUtils.smoothstep;
const group = (parent,x=0,y=0,z=0) => {
    const g = new THREE.Group();
    parent.add(g);
    g.position.set(x,y,z);
    return g;
};
function make(parent,geometry,material,x=0,y=0,z=0) {
    const m = new THREE.Mesh(geometry,material);
    m.position.set(x,y,z);
    parent.add(m);
    return m;
}
const enamel = (color,shine=0x292929) => new THREE.MeshPhongMaterial({color,specular:shine,shininess:38});
const ink = color => new THREE.MeshBasicMaterial({color});
function slab(g,w,h,r,d,bevel,mat,x=0,y=0,z=0) {
    return make(g,shell(w,h,r,[[-d,bevel],[-d+bevel*.3,bevel*.2],[-d+bevel,0],
        [-bevel,0],[-bevel*.28,bevel*.24],[0,bevel],[0,bevel+.01]]),mat,x,y,z);
}
function decal(parent,w,h,map,x,y,z) {
    return make(parent,new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({
        map,transparent:true,depthWrite:false
    }),x,y,z);
}
function cutout(g,points,mat,z,r=.018) {
    const shape = new THREE.Shape(points.map(([x,y])=>new THREE.Vector2(x,y)));
    return make(g,new THREE.ExtrudeGeometry(shape,{depth:.025,bevelSize:r,bevelThickness:r,bevelSegments:5}),mat,0,0,z);
}

async function keypad(root,canvas,request) {
    root.rotation.order='ZXY';
    const keys=[], ray=new THREE.Raycaster();
    const icons = await Promise.all(rows.map(async row=>{
        const img = new Image(196,196);
        img.src=row.querySelector('img').src;
        await img.decode();
        return img;
    }));
    slab(root,4.2,4.79,.32,.55,.105,enamel(0xc5c6c6,0x777777),0,.13);
    slab(root,4.16,4.74,.31,.11,.033,enamel(0xe3e3dd),0,.13,.045);
    slab(root,3.86,3.86,.19,.08,.024,enamel(0x232326),0,-.14,.093);
    const legend=paint(1024,78,c=>{
        c.fillStyle='#313130';c.font='bold 41px Arial';
        c.fillText('SB   /   STUDIO',6,57);
        for(let i=0;i<14;i++)c.fillRect(799+i*16,22,6,34);
    });
    decal(root,3.64,.275,legend,0,2.30,.05);
    const lamp = make(root,new THREE.SphereGeometry(.056,24,16),ink(orange),.75,2.3,.05);
    const cap=shell(1.218,1.218,.14,[[-.36,.05],[-.33,.008],[-.28,0],[-.21,.003],[.075,.071],[.136,.099],[.166,.139],[.166,.18],[.145,.256],[.137,.37]]);
    let active=-1;
    function mark(index){
        if (active===index) return;
        active=index;
        rows.forEach((row,i)=>row.classList.toggle('pressed',index===i));
        lamp.material.color.set(index<0?orange:0x43e184);
        request();
    }
    for (let slot=0;slot<9;slot++) {
        const i = slot===4 ? -1 : slot>4 ? slot-1 : slot;
        const capGroup=group(root,(slot%3-1)*1.25,1.11-Math.floor(slot/3)*1.25,.43);
        const key=make(capGroup,cap,enamel(i===-1?orange:i===0?0x292c30:0xf7f6ef,0x171717));
        key.userData.index=i;
        key.userData.press=0;
        const label = paint(384,384,c=>{
            if(i===-1){
                c.fillStyle='#fff';c.font='900 150px Arial'; c.textAlign='center';
                c.fillText('SB.',192,246);
            }else{
                c.drawImage(icons[i],78,78,228,228);
            }
        });
        decal(capGroup,1,1,label,0,0,.17);
        keys.push(key);
        if(i===-1) continue;
        const row=rows[i];
        for(const name of ['pointerenter','focusin']) row.addEventListener(name,()=>mark(i));
        for(const name of ['pointerleave','focusout']) row.addEventListener(name,()=>mark(-1));
    }
    function hit(e) {
        const r=canvas.getBoundingClientRect();
        ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},root.parent.getObjectByName('lens'));
        return ray.intersectObjects(keys,false)[0]?.object.userData.index??-1;
    }
    canvas.addEventListener('pointermove',e=>{
        const i=hit(e);
        canvas.style.cursor=i>=0?'pointer':'default';
        mark(i);
    });
    canvas.addEventListener('pointerleave',()=>mark(-1));
    canvas.addEventListener('click',e=>{
        const i=hit(e);
        if(i>=0) rows[i].querySelector('button').click();
    });
    return (x,y,t)=>{
        const turn=1-smooth(t,0,.94);
        root.rotation.set(-.52+y*.13-.35*turn,-.31+x*.18+.57*turn,.22-.48*turn,'ZXY');
        root.scale.setScalar(1-.18*turn);
        let moving=false;
        keys.forEach((key,slot)=>{
            // Drop the caps into the chassis along successive diagonals.
            // Keep the press independent so a moving key remains interactive.
            const start=.19+.12*(slot%3+Math.floor(slot/3));
            const air=1-smooth(t,start,start+.33);
            const selected=key.userData.index===active && active>=0;
            const delta=(selected ? .195 : 0)-key.userData.press;
            key.userData.press+=delta*(reduced.matches?1:.32);
            key.parent.position.z=.43+air*.94-key.userData.press;
            key.parent.rotation.set(.32*air,(slot%3-1)*.28*air,-.22*air);
            if(Math.abs(delta)>.002)moving=true;
        });
        return moving;
    };
}

function conversation(root) {
    const dots=[];
    function bubble(color,isFront) {
        const g=group(root,isFront ? .55 : -1.12,isFront ? -.28 : .42,isFront ? .48 : -.47);
        const mat=enamel(color,0x555555);
        slab(g,3.24,2.02,.49,.61,.18,mat);
        const sign=isFront?1:-1;
        cutout(g,[[.26*sign,-.85],[1.19*sign,-1.48],[1.08*sign,-.81]],mat,-.23,.065);
        for(const x of [-.72,0,.72]){
            const dot=make(g,new THREE.SphereGeometry(.22,32,22),enamel(isFront?0xfffbf4:0x353539),x,0,.028);
            dot.scale.z=.6;
            if(isFront)dots.push(dot);
        }
        return g;
    }
    const back=bubble(0xf1f0e9,false), front=bubble(orange,true);
    return (x,y,t)=>{
        const reply=smooth(t,.18,.86);
        back.scale.setScalar(.65+.35*smooth(t,0,.6));
        front.scale.setScalar(.38+.62*reply);
        back.rotation.set(.16,-.45+x*.22,-.13-(1-t)*.3);
        front.rotation.set(-.15+y*.25,.33+x*.36+.62*(1-reply),.12-(1-reply)*.46);
        front.position.y=-.26+.15*y-.42*(1-reply);
        back.position.x=-1.12-.16*x;
        dots.forEach((dot,i)=>{
            const size=smooth(t,.47+i*.12,.75+i*.12);
            dot.scale.set(size,size,.6*size);
        });
    };
}

function letter(root,canvas,request) {
    const mail=group(root,0,-.52,0);
    slab(mail,3.94,2.38,.15,.18,.06,enamel(0xd03207));
    cutout(mail,[[-1.89,1.1],[0,2.43],[1.89,1.1]],enamel(0xc63108),-.085,.05);
    const card=group(mail,0,.94,.11);
    slab(card,3.43,2.02,.12,.072,.025,enamel(0xfffdf8));
    const print=paint(820,484,c=>{
        c.fillStyle='#19191a';c.font='900 95px Arial'; c.fillText('SB',60,137);
        c.fillStyle='#ff5115'; c.beginPath(); c.arc(203,127,11,0,Math.PI*2); c.fill();
        c.fillStyle='#bab9b6';c.fillRect(65,194,523,9); c.fillRect(65,232,393,9);
        c.strokeStyle='#ff5115';c.lineWidth=6;
        c.beginPath();c.arc(697,108,61,0,Math.PI*2);c.stroke();
        c.font='bold 82px Arial';c.fillStyle='#ff5115';c.fillText('@',656,134);
    });
    decal(card,3.4,2.004,print,0,0,.004);
    const side=enamel(0xf64407);
    cutout(mail,[[-1.94,1.09],[.09,-.27],[-1.94,-1.1]],side,.18);
    cutout(mail,[[1.94,1.09],[-.09,-.27],[1.94,-1.1]],side,.18);
    cutout(mail,[[-1.94,-1.1],[-.24,.01],[.24,.01],[1.94,-1.1],[1.84,-1.18],[-1.84,-1.18]],enamel(0xff6424),.225,.032);
    const form=document.querySelector('.form-ticket');
    let target=0, lift=0;
    form.addEventListener('focusin',()=>{target=1; request();});
    form.addEventListener('focusout',()=>{target=0; request();});
    return (x,y,t)=>{
        lift+=(target-lift)*(reduced.matches?1:.15);
        const open=smooth(t,.12,1);
        mail.rotation.set(-.15+y*.17,-.31+x*.3+.92*(1-open),-.12+.055*x+.38*(1-open));
        card.rotation.z=.09+x*.07-.15*(1-open);
        card.position.y=.11+open*.94+lift*.36;
        return Math.abs(target-lift)>.001;
    };
}

// All section sculptures use a single offscreen WebGL context. A resting
// sculpture is a cached canvas bitmap and requires no animation loop.
async function startObjects(){
    const surface=document.createElement('canvas');
    const context=surface.getContext('webgl2',{alpha:true,antialias:true});
    if(!context)return;
    const renderer=new THREE.WebGLRenderer({canvas:surface,context,alpha:true,antialias:true});
    const scenes=new Map();
    async function setup(name,build,viewHeight){
        const canvas=document.querySelector('.'+name);
        const ctx=canvas.getContext('2d');
        const scene=new THREE.Scene();
        const root=group(scene);
        const camera=new THREE.PerspectiveCamera(30,canvas.width/canvas.height,.1,40);
        camera.name='lens';
        camera.position.z=viewHeight/(2*Math.tan(Math.PI/12));
        scene.add(camera);
        scene.add(new THREE.HemisphereLight(0xfffff9,0x99979b,1.61));
        for(const [x,y,z,power] of [[-3,5,4,2.04],[4,2,-3,2.4],[-3,-1,-1,.52]]){
            const light=new THREE.DirectionalLight(0xffffff,power);
            light.position.set(x,y,z);scene.add(light);
        }
        let x=0,y=0,tx=0,ty=0,raf=0,visible=false,progress=1;
        const request=()=>{if(!raf && visible)raf=requestAnimationFrame(render)};
        const pose=await build(root,canvas,request);
        function render(){
            raf=0;
            if(!visible)return;
            x+=(tx-x)*.14; y+=(ty-y)*.14;
            const moving=pose(x,y,progress);
            if(surface.width!==canvas.width||surface.height!==canvas.height)renderer.setSize(canvas.width,canvas.height,false);
            renderer.render(scene,camera);
            ctx.clearRect(0,0,canvas.width,canvas.height);
            ctx.drawImage(surface,0,0);
            canvas.classList.add('drawn');
            if(moving||Math.abs(tx-x)+Math.abs(ty-y)>.005)request();
        }
        // A short scroll range keeps the resting pose visible on tall screens.
        // Read only visible canvases and skip identical frames on the plateau.
        function scrollPose(){
            if(!visible || reduced.matches)return;
            const rect=canvas.getBoundingClientRect();
            const range=Math.min(innerHeight*.57,rect.height*1.04);
            const next=THREE.MathUtils.clamp((innerHeight-rect.top)/range,0,1);
            if(progress!==next){progress=next;request();}
        }
        window.addEventListener('scroll',scrollPose,{passive:true});
        window.addEventListener('resize',scrollPose);
        reduced.addEventListener('change',()=>{
            x=y=tx=ty=0;
            progress=1;
            scrollPose();
            request();
        });
        const section=canvas.closest('section');
        section.addEventListener('pointermove',e=>{
            if(reduced.matches || e.pointerType==='touch')return;
            const r=section.getBoundingClientRect();
            tx=2*(e.clientX-r.left)/r.width-1;
            ty=2*(e.clientY-r.top)/r.height-1;
            request();
        });
        section.addEventListener('pointerleave',()=>{tx=ty=0; request()});
        scenes.set(canvas,show=>{visible=show;scrollPose();request()});
        observer.observe(canvas);
    }
    const observer=new IntersectionObserver(entries=>{
        for(const entry of entries) scenes.get(entry.target)(entry.isIntersecting);
    },{rootMargin:'70px'});
    await Promise.all([setup('keypad',keypad,6.1),setup('conversation',conversation,4.35),setup('letter',letter,5.2)]);
}
startObjects().catch(e=>console.warn('Section art unavailable',e));
