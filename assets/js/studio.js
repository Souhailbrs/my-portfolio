import { shell, paint, gradient } from './geometry.js';
import * as THREE from '../vendor/three.module.min.js';

const button = document.querySelector('.device');
const canvas = button.querySelector('canvas');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

// Keep the wallpaper in place while the foreground gives way to the live OS.
function wallpaper() {
    return paint(1920,1200, ctx => {
        ctx.fillStyle = gradient(ctx, [180,1200,1100,-100], [[0,'#631009'],[.46,'#ee3107'],[.84,'#ff7627'],[1,'#ffac58']]);
        ctx.fillRect(0,0,1920,1200);
        function fold(path, coords, stops) {
            ctx.fillStyle = gradient(ctx,coords,stops);
            ctx.fill(new Path2D(path));
        }
        fold('M-10 60 C480 820 1110 340 1610 -25 H-10Z', [480,530,750,-50],
            [[0,'#ffb35a'],[.2,'#ff802b'],[.61,'#ff470d'],[1,'#ea2407']]);
        fold('M-10 240 C300 660 860 670 1460 65 C860 800 200 760 -10 500Z', [200,340,320,625],
            [[0,'#ff672300'],[.65,'#ff4a00'],[1,'#d32004']]);
        fold('M-10 815 C720 535 785 1160 1500 205 Q1650 10 1770 -20 H1940 V1220 H-10Z', [1290,133,1620,845],
            [[0,'#9f1001'],[.3,'#ff3d0a'],[.5,'#ff7437'],[.73,'#ff3e04'],[1,'#bf1102']]);
        fold('M-10 640 C380 745 870 1400 1540 384 Q1790 24 1950 105 V1230 H-10Z',[920,750,1120,1180],
            [[0,'#8f0700'],[.24,'#df2403'],[.58,'#fe4508'],[1,'#ff8430']]);
        fold('M-20 456 C430 520 510 1440 1550 700 Q1770 515 1940 500 V1220 H-20Z',[240,550,55,1000],
            [[0,'#ffb36a'],[.2,'#ff8733'],[.57,'#ff4a0a'],[1,'#f32903']]);
        fold('M-10 620 C690 1060 540 1370 1500 840 Q1840 644 1980 715 V1230 H-10Z',[1250,995,1370,1270],
            [[0,'#ff6f24'],[.47,'#ff4710'],[1,'#f42307']]);
        // Very fine grain prevents banding in the low-contrast areas.
        const pixels = ctx.getImageData(0,0,1920,1200);
        let seed = 231;
        for (let i=0; i<pixels.data.length; i+=4) {
            seed = (1664525 * seed + 1013904223) >>> 0;
            const noise = (seed / 4294967296 - .5) * 9;
            for (let c=0; c<3; c++) pixels.data[i+c] += noise;
        }
        ctx.putImageData(pixels,0,0);

    });
}

function desktop(icons) {
    return paint(1920,1200, ctx => {
        ctx.save();
        ctx.translate(580,425);
        ctx.rotate(-.075);
        ctx.scale(1.09,1.09);
        ctx.lineCap = ctx.lineJoin = 'round';
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 26;
        ctx.stroke(new Path2D('M0 212 C80 180 168 -8 126 2 C84 12 37 222 29 283 C80 170 155 135 128 228 C98 325 219 249 250 194 C275 139 193 163 185 233 C178 317 326 262 399 66 C435 -49 354 5 313 171 C256 400 444 213 512 61 C542 -18 480 -37 432 146 C387 322 489 299 545 206 M621 187 C562 113 478 294 566 284 C633 276 644 164 606 174 C583 182 634 264 696 189'));
        ctx.restore();
        ctx.fillStyle=gradient(ctx,[0,0,1040,670],[[0,"#ffffff2b"],[.56,"#ffffff08"],[.57,"#ffffff00"]]);
        ctx.fillRect(0,0,1920,1200);

        // Local product icons form the application dock.
        const w = icons.length * 96 + 26, left = (1920-w)/2;
        ctx.beginPath();
        ctx.roundRect(left,1050,w,115,32);
        ctx.fillStyle='#fff5';
        ctx.fill();
        ctx.strokeStyle='#ffffff73';
        ctx.lineWidth=2;
        ctx.stroke();
        icons.forEach((img,i) => {
            const x = left+22+i*96;
            ctx.fillStyle = i === 1 ? '#19252f' : '#ffffff';
            ctx.beginPath();
            ctx.roundRect(x,1067,78,78,18);
            ctx.fill();
            ctx.drawImage(img,x+9,1076,60,60);
        });
    });
}

function keyboard() {
    return paint(2048, 924, ctx => {
        ctx.fillStyle = '#171719';
        ctx.fillRect(0,0,2048,924);
        const rows = [
            'esc ☀ ☼ ▦ ⌕ ◉ ☾ ◀ ▶ ▷ ◁ ♫ ♬ ●',
            '~ 1 2 3 4 5 6 7 8 9 0 - = delete',
            'tab Q W E R T Y U I O P [ ] \\',
            'caps A S D F G H J K L ; ’ return',
            'shift Z X C V B N M , . / shift',
            'fn control option command _ command option ◀ ▲ ▶'
        ];
        const sizes = {esc:1.45, delete:1.55,tab:1.5,caps:1.8,return:1.8,shift:2.3,command:1.35,_:5.2};
        rows.forEach((row,j) => {
            let x = 10;
            const keys = row.split(' ');
            const unit = 2028 / keys.reduce((sum, k) => sum + (sizes[k] || 1), 0);
            const y = j ? 116 + (j-1)*160 : 8, height = j ? 148 : 96;
            for (const k of keys) {
                const width = unit*(sizes[k]||1)-12;
                ctx.beginPath();
                ctx.roundRect(x,y,width,height,17);
                ctx.fillStyle = gradient(ctx,[x,y,x,y+height],[[0,'#38383b'],[1,'#252528']]);
                ctx.fill();
                ctx.lineWidth=3;
                ctx.strokeStyle='#515154';
                ctx.stroke();
                ctx.fillStyle='#efefed';
                ctx.font = (k.length > 1 || !j ? '26' : '36')+'px Arial';
                ctx.textAlign='center';
                if (k !== '_') ctx.fillText(k,x+width/2,y+height/2+10);
                x += width+12;
            }
        });
    });
}

async function start() {
    const context = canvas.getContext('webgl2',{alpha:true});
    if (!context) return;
    const renderer = new THREE.WebGLRenderer({canvas,context,alpha:true});
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(28,1.2,.1,50);
    camera.position.z = 14;
    const group = (parent,x=0,y=0,z=0) => {
        const g = new THREE.Group();
        parent.add(g);
        g.position.set(x,y,z);
        return g;
    };
    const ink = color => new THREE.MeshBasicMaterial({color});
    const surface = (color, specular = 0x262626, shininess = 32) =>
        new THREE.MeshPhongMaterial({color,specular,shininess});
    const printed = map => new THREE.MeshBasicMaterial({map});
    function mesh(parent,geometry,material,x,y,z) {
        const object = new THREE.Mesh(geometry,material);
        object.position.set(x,y,z);
        parent.add(object);
        return object;
    }
    const face = (parent,w,h,r,mat,x,y,z) => mesh(parent,shell(w,h,r,[[0,0]]),mat,x,y,z);
    const light = (x,y,z,strength,color) => {
        const l = new THREE.DirectionalLight(color,strength);
        l.position.set(x,y,z);
        scene.add(l);
    };
    scene.add(new THREE.HemisphereLight(0xffffff,0xbab6b0,1.68));
    light(-4,7,3,1.82,0xfffdfa);
    light(3,1,-4,1.85,0xeaf2ff);
    light(-3,-1,-2,.8,0xffffff);

    const icons = await Promise.all(['laravel','react','angular','vue','powerapps','powerautomate','sharepoint','azure','powershell'].map(async name => {
        const img = new Image(120,120);
        img.src = 'assets/imgs/freelancer/skills/vector/'+name+'.svg';
        try { await img.decode(); return img; } catch { return null; }
    }));
    const notebook = group(scene,.41,-.91,-1.22);
    notebook.scale.setScalar(.855);
    const lid = group(notebook,0,0,0);
    lid.rotation.x=-.21;
    const metal = surface(0xb9babd,0x66666a,60);
    const silver = surface(0xe1e2e4,0xcccccc,42);
    const black = surface(0x141416,0x242424);
    const frame = shell(6,3.98,.15,[[-.09,.055],[-.08,.02],[-.065,0],[-.016,0],[0,.013],[.005,.027],[.005,.055]]);
    mesh(lid,frame,silver,0,2,0);
    face(lid,5.955,3.93,.132,ink(0x101012),0,2,.008);
    const display = face(lid,5.8,3.625,.066,printed(wallpaper()),0,2.063,.012);
    // The display occludes most of the lid during the push-in. Write depth first.
    display.renderOrder=-1;
    const welcome = printed(desktop(icons.filter(Boolean)));
    welcome.transparent = true;
    face(lid,5.8,3.625,.066,welcome,0,2.063,.013);
    face(lid,.82,.096,.032,ink(0x101012),0,3.837,.016);
    face(lid,.046,.046,.022,ink(0x22242d),0,3.828,.02);
    face(lid,.017,.017,.008,ink(0x385575),.005,3.831,.022);

    const deck = group(notebook,0,-.01,2.02);
    deck.rotation.x=-Math.PI/2;
    mesh(deck,shell(6,4.09,.18,[[-.18,.105],[-.17,.072],[-.146,.034],[-.102,.005],[-.072,0],[-.009,0],[.002,.011],[.002,.042]]),metal,0,0,0);
    const aluminum = paint(1536,1024,c => {
        c.fillStyle=gradient(c,[0,0,180,1050],[[0,'#5c5859'],[.075,'#96979b'],[.45,'#b9babe'],[1,'#dbdcdf']]);
        c.fillRect(0,0,1536,1024);
        c.fillStyle='#565658';
        for (const side of [29,1437]) {
            for (let x=0;x<11;x++) for (let y=0;y<87;y++) c.fillRect(side+x*7,90+y*6.25,3.1,3.1);
        }
    });
    face(deck,5.975,4.066,.17,printed(aluminum),0,0,.003);
    face(deck,5.12,.104,.04,black,0,1.964,.01);
    face(deck,5.07,2.234,.082,printed(keyboard()),0,.604,.014);
    face(deck,2.54,1.335,.064,ink(0x88898e),0,-1.283,.008);
    face(deck,2.514,1.312,.057,ink(0xc8c9cd),0,-1.283,.01);
    face(deck,1.04,.093,.045,ink(0x7a7b80),0,-1.996,.014);
    face(deck,.98,.081,.04,ink(0xb6b7ba),0,-2.013,.016);
    const ports = group(deck,3.002,0,-.065);
    ports.rotation.y=Math.PI/2;
    for (const [offset,w,h] of [[1.44,.21,.05],[1.09,.21,.05],[.73,.086,.086]]) {
        face(ports,h,w,.024,ink(0x303135),0,offset,0);
    }

    // The loose keys have a tapered skirt, a rounded lip and a slightly recessed top.
    function key(x,y,z,scale,rx,ry,rz,label,color) {
        const g = group(scene,x,y,z);
        g.scale.setScalar(scale);
        g.rotation.set(rx,ry,rz);
        const body = shell(1,1,.115,[[-.31,.04],[-.29,.008],[-.25,0],[-.19,.002],[.11,.064],[.157,.085],[.18,.12],[.18,.15],[.155,.22],[.145,.30]]);
        mesh(g,body,surface(color,0x282828,28),0,0,0);
        const map = paint(512,512,c => {
            c.strokeStyle=c.fillStyle=label==='esc' ? '#232324' : '#fff';
            c.textAlign='center';
            c.textBaseline='middle';
            c.lineWidth=24;
            c.lineJoin=c.lineCap='round';
            if (label==='code') {
                c.stroke(new Path2D('M173 187L99 256 173 325M338 187L412 256 338 325M289 141L223 371'));
            } else if (label==='cmd') {
                c.stroke(new Path2D('M192 192H140A52 52 0 1 1 192 140V372A52 52 0 1 1 140 320H372A52 52 0 1 1 320 372V140A52 52 0 1 1 372 192Z'));
            } else {
                c.font='500 146px Arial';
                c.fillText(label,256,244);
            }
        });
        face(g,.88,.88,.09,new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false}),0,0,.183);
        return g;
    }
    const esc = key(-2.64,1.87,.65,.79,.32,.38,.27,'esc',0xf1f0eb);
    const code = key(-2.34,-1.91,2.6,.81,.32,-.39,-.29,'code',0xff5316);
    const cmd = key(3.20,-1.57,1,.79,.35,-.52,.26,'cmd',0x29292b);
    const softShadow = paint(256,256,c=>{
        const grad=c.createRadialGradient(128,128,0,128,128,128);
        grad.addColorStop(0,'#241b16');
        grad.addColorStop(.45,'#241b1670');
        grad.addColorStop(1,'#241b1600');
        c.fillStyle=grad;
        c.fillRect(0,0,256,256);
    });
    const shadows = [];
    function shadow(x,y,w,h,opacity,angle) {
        const m = new THREE.MeshBasicMaterial({map:softShadow,transparent:true,depthWrite:false,opacity});
        const plane = mesh(scene,new THREE.PlaneGeometry(w,h),m,x,y,0);
        plane.rotation.z=angle;
        shadows.push({m,opacity});
    }
    shadow(.12,-2.53,6.9,1.21,.24,-.036);
    shadow(.35,-2.53,4.7,.49,.11,-.044);
    shadow(-2.83,-3.06,1.5,.34,.15,0);
    shadow(3.32,-2.75,1.3,.34,.11,0);

    // A flight starts from the actual rendered pose, even mid-hover. Interpolate
    // the focal point in screen space and orbit into the display's local frame.
    const viewer = document.querySelector('.cases');
    const origin = new THREE.Vector3(0,0,14);
    const center = new THREE.Vector3(), rotation = new THREE.Quaternion();
    const startDelta = new THREE.Vector3(), delta = new THREE.Vector3();
    const looseKeys = [esc,code,cmd];
    let flight = null;
    const ease = t => t*t*(3-2*t);
    const segment = (p,a,b) => ease(THREE.MathUtils.clamp((p-a)/(b-a),0,1));
    function prepare() {
        cancelAnimationFrame(raf);
        raf = 0;
        display.getWorldPosition(center);
        display.getWorldQuaternion(rotation);
        startDelta.copy(origin).sub(center);
        flight = {progress:0, rect:button.getBoundingClientRect()};
        canvas.classList.add('travel');
        document.body.append(canvas);
        sizeViewport();
    }
    function sizeViewport() {
        const w = innerWidth, h = innerHeight;
        const ratio = Math.min(devicePixelRatio, 1.45, Math.sqrt(880000/(w*h)));
        renderer.setSize(Math.round(w*ratio),Math.round(h*ratio),false);
        camera.aspect = w/h;
        flight.rect = button.getBoundingClientRect();
        seek(flight.progress);
    }
    function seek(p) {
        flight.progress = p;
        const {rect} = flight;
        const align = segment(p,0,.79);
        const push = ease(p);
        const endHeight = Math.min(3.625,5.8/camera.aspect)*.855*.912;
        const startZoom = rect.height/innerHeight;
        const endDistance = endHeight/(2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2)));
        const distance = startDelta.z * Math.pow(endDistance/startDelta.z,push);
        camera.zoom = Math.pow(startZoom,1-push);
        camera.quaternion.identity().slerp(rotation,align);
        delta.set(startDelta.x*(1-align),startDelta.y*(1-align),distance);
        camera.position.copy(center).add(delta.applyQuaternion(camera.quaternion));
        camera.updateProjectionMatrix();
        // An off-axis lens keeps the original hero framing at the start.
        camera.projectionMatrix.elements[8] = (1-(2*rect.left+rect.width)/innerWidth)*(1-align);
        camera.projectionMatrix.elements[9] = ((2*rect.top+rect.height)/innerHeight-1)*(1-align);
        const fade = 1-segment(p,.06,.52);
        looseKeys.forEach((key,i) => key.scale.setScalar([.79,.81,.79][i]*Math.max(.0001,fade)));
        shadows.forEach(({m,opacity}) => m.opacity=opacity*fade);
        welcome.opacity = 1-segment(p,.43,.82);
        welcome.visible = welcome.opacity>0;
        renderer.render(scene,camera);
    }
    function finish() {
        if (!flight) return;
        flight = null;
        button.append(canvas);
        canvas.classList.remove('travel');
        camera.position.copy(origin);
        camera.quaternion.identity();
        camera.zoom=1;
        camera.aspect=1.2;
        camera.updateProjectionMatrix();
        looseKeys.forEach((key,i)=>key.scale.setScalar([.79,.81,.79][i]));
        shadows.forEach(({m,opacity})=>m.opacity=opacity);
        welcome.visible=true;
        welcome.opacity=1;
        resize();
        renderer.render(scene,camera);
    }
    button.flight = {prepare,seek,finish};
    window.addEventListener('resize',()=>{ if (flight) sizeViewport(); });
    // Direct service links use the same desktop without replaying the flight.
    display.material.map.image.toBlob(blob=>{
        if (blob) viewer.style.setProperty('--wallpaper','url('+URL.createObjectURL(blob)+')');
    },'image/webp',.91);

    // Render on demand. Pointer movement springs back to a fixed resting pose.
    let x=0, y=0, tx=0, ty=0, raf=0, visible=true;
    // Skip the entrance if the poster has already been on screen for a while.
    const arrival = performance.now();
    function render(now) {
        raf=0;
        x += (tx-x)*.105;
        y += (ty-y)*.105;
        // Fold the lid at its hinge as the laptop leaves the page. The flight
        // reads this same pose if the visitor clicks halfway through the fold.
        const fold = reduced.matches ? 0 : segment(scrollY / hero.offsetHeight, .015, .71);
        notebook.rotation.set(.279+y*.075+.13*fold,-.415+x*.16+.38*fold,-.103+x*.037+.16*fold,'ZXY');
        esc.rotation.z=.27-.2*x-.9*fold;
        code.rotation.y=-.39-.32*x+1.1*fold;
        cmd.rotation.x=.35-.38*y-.8*fold;
        esc.position.y=1.87+y*.18-.74*fold;
        code.position.y=-1.91-y*.17+.65*fold;
        cmd.position.y=-1.57+x*.18+.54*fold;
        const t = reduced.matches || arrival > 1200 ? 1 : Math.min(1,(now-arrival)/1100);
        const close = Math.pow(1-t,3);
        lid.rotation.x = -.21 + Math.max(close*.98,fold*1.08);
        esc.rotation.y = .38 + close*.82;
        code.rotation.z = -.29 - close*.78 + fold*1.35;
        cmd.rotation.z = .26 + close*.68 - fold*1.22;
        renderer.render(scene,camera);
        if (t < 1) queue();
        if (Math.abs(tx-x)+Math.abs(ty-y)>.002) queue();
    }
    function queue() {
        if (!flight && visible && !raf) raf=requestAnimationFrame(render);
    }
    function resize() {
        if (flight) return;
        const ratio=Math.min(2, Math.max(1.75,devicePixelRatio),1800/button.offsetWidth);
        renderer.setSize(Math.round(button.offsetWidth*ratio), Math.round(button.offsetHeight*ratio), false);
        queue();
    }
    function reset() { tx=ty=0; queue(); }
    const hero = button.closest('.hero');
    window.addEventListener('scroll',()=>{ if (!reduced.matches) queue(); },{passive:true});
    hero.addEventListener('pointermove',e=>{
        if (reduced.matches || e.pointerType==='touch') return;
        const r=hero.getBoundingClientRect();
        tx=(e.clientX-r.left)/r.width*2-1;
        ty=(e.clientY-r.top)/r.height*2-1;
        queue();
    });
    hero.addEventListener('pointerleave',reset);
    reduced.addEventListener('change',reset);
    canvas.addEventListener('webglcontextlost',()=>button.classList.remove('ready'));
    canvas.addEventListener('webglcontextrestored',()=>{ queue(); button.classList.add('ready'); });
    new ResizeObserver(resize).observe(button);
    new IntersectionObserver(([entry])=>{ visible=entry.isIntersecting; queue(); }).observe(button);
    resize();
    requestAnimationFrame(()=>button.classList.add('ready'));
}

start().catch(error => console.warn('The studio is using its still preview.',error));

