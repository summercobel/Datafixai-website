// Screen-space assembly of the three machined parts. All distances are in the 710 × 520 artboard.
(() => {
  const still = document.querySelector('#still'), moving = document.querySelector('#motion');
  const base = still.getContext('2d'), live = moving.getContext('2d');
  const art = document.querySelector('#art'), holder = document.querySelector('.artboard');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const source = document.createElement('canvas');
  source.width=source.height=500;
  const scan = source.getContext('2d',{willReadFrequently:true});
  const first=art.querySelector('img');
  const images={bearing:first};
  let seed=47, requested='',running=false,visible=false,frame,last=0;
  let parts=[];
  function random(){
    seed = (Math.imul(1664525,seed)+1013904223)>>>0;
    return seed/4294967296;
  }
  function gaussian(){return (random()+random()+random()+random()-2)*1.74}
  function clamp(v){return Math.min(1,Math.max(0,v))}
  const reds=['#f63b23','#fa3b22','#f82d14','#fb573a','#da2915'];
  function drawPart(img,key){
    seed=301;
    const offset=137, top=10;
    scan.clearRect(0,0,500,500);
    scan.drawImage(img,0,0,500,500);
    const data=scan.getImageData(0,0,500,500).data;
    const pixelAt=(x,y)=> 4*(Math.floor(y)*500+Math.floor(x));
    const field = y=> 154+27*Math.sin(y*.018+1.5)+9*Math.sin(.069*y)+7*Math.sin(y*.037)+.12*(250-y);
    const particles=[],loose=[];
    base.setTransform(3,0,0,3,0,0);
    base.clearRect(0,0,710,520);
    base.drawImage(img,offset,top,500,500);
    // Open up the left side of the material on a broken raster, preserving metal on the right.
    base.globalCompositeOperation='destination-out';
    const cell=3.75;
    for(let y=0;y<500;y+=cell){
      let cut=field(y);
      for(let x=0;x<cut+88;x+=cell){
        const d=clamp((cut-x+61)/117);
        if(random()<d*.92 || d>.96){
          base.fillStyle='black';
          base.fillRect(offset+x-.22,top+y-.22,cell+.45,cell+.45);
        }
      }
    }
    base.globalCompositeOperation='source-over';
    const fleck=(x,y,s,tint,a,w=1)=>{base.fillStyle=tint;base.globalAlpha=a;base.fillRect(x,y,s*w,s)};
    function scatter(x,y,idx,scale,mix,flow,animated){
      let color=data[idx],r=random(),heat=random()<mix;
      const lum=Math.round(Math.max(20,Math.min(236,color*(.52+random()*.62)+8)));
      const shade=heat?reds[(random()*reds.length)|0]:'rgb('+lum+','+(lum+2)+','+(lum+6)+')';
      const s=scale*(.35+1.18*r*r)*(heat?1.25:1);
      const a=(.48+random()*.52)*clamp((x-4)/110)*clamp((y-6)/65)*clamp((510-y)/55);
      if(!a || x<0 || y<0)return;
      let length=flow&&random()<.16?random()*3.1+1:1;
      if(animated)particles.push({x,y,size:s,shade,a,w:length,phase:random(),travel:random()*48+15,speed:random()*.095+.06});
      else fleck(x,y,s,shade,a,length);
    }
    // Local fragments keep the silhouette of the part legible even while sparse.
    for(let y=20;y<490;y+=2.38){
      let cut=field(y);
      for(let x=4;x<cut+80;x+=2.38){
        const idx=pixelAt(x,y);
        if(data[idx+3]<100)continue;
        const dis=clamp((cut+57-x)/154);
        if(random()<.42+.56*dis){
          const z=dis*dis;
          let px=offset+x+gaussian()*(.8+z*21)-z*random()*24;
          let py=top+y+gaussian()*(.8+z*13);
          scatter(px,py,idx,2.21+dis*.66,.035+dis*.13,false,false);
        }
        if(random()<.81*dis)loose.push([x,y,idx,dis]);
      }
    }
    // A second layer of disassembled pixels streams in from further left.
    for(let k=0;k<Math.min(5400,loose.length*1.35);k++){
      let [x,y,idx,dis]=loose[(random()*loose.length)|0];
      const dist=10+Math.pow(random(),1.5)*222;
      const amp=dist/209;
      let px=offset+x-dist+gaussian()*13;
      let py=top+y+gaussian()*(6+amp*39)+Math.sin(y*.042)*amp*11;
      if(random()>.87)px=Math.round(px/5)*5;
      const scale=(random()>.972?5.4:2.23)*(1-.36*amp);
      scatter(px,py,idx,scale,.155+amp*.065,true,k%5===0);
    }
    // A few fine horizontal traces give direction to the moving particles.
    for(let k=0;k<62;k++){
      const [x,y]=loose[(random()*loose.length)|0];
      let px=Math.max(5,offset+x-random()*210-33);
      const red=random()<.35;
      let g=base.createLinearGradient(px,0,px+72,0);
      g.addColorStop(0,'transparent');g.addColorStop(1,red?'#fc4324':'#6b727a');
      base.globalAlpha=random()*.36+.12;base.fillStyle=g;base.fillRect(px,y,22+random()*60,.52);
    }
    parts=particles;
    base.globalAlpha=1;
    art.classList.add('ready');
    if(key!==requested)return;
    paint(performance.now());
    if(!reduce.matches && art.dataset.last && art.dataset.last!==key){
      art.animate([{opacity:.3,transform:'translateX(-1.5%)'},{opacity:1,transform:'none'}],{duration:430,easing:'cubic-bezier(.16,.7,.22,1)'});
    }
    art.dataset.last=key;
    schedule();
  }
  function paint(time){
    live.setTransform(2,0,0,2,0,0);live.clearRect(0,0,710,520);
    for(const p of parts){
      const t=(p.phase+time/1000*p.speed)%1;
      live.globalAlpha=p.a*Math.min(1,t*6,(1-t)*5);
      live.fillStyle=p.shade;
      live.fillRect(p.x+(t-.5)*p.travel,p.y+Math.sin(t*6.28)*1.6,p.size*p.w,p.size);
    }
    live.globalAlpha=1;
  }
  function update(time){
    if(time-last>40){paint(time);last=time}
    frame=requestAnimationFrame(update);
  }
  function schedule(){
    const should=visible&&!document.hidden&&!reduce.matches&&!!parts.length;
    if(should===running)return;
    running=should;
    if(should)frame=requestAnimationFrame(update);
    else cancelAnimationFrame(frame);
  }
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;schedule()}).observe(holder);
  document.addEventListener('visibilitychange',schedule);
  reduce.addEventListener('change',schedule);
  window.showSpecimen=async key=>{
    requested=key;
    if(!images[key]){
      const im=new Image();im.src='./assets/'+key+'.webp';images[key]=im;
    }
    const pic=images[key];
    try{
      await pic.decode();
      if(requested===key)drawPart(pic,key);
    }catch{
      if(requested===key){
        art.classList.remove('ready');
        const fallback=first.cloneNode(false);fallback.src=pic.src;
        art.querySelector('.fallback').replaceWith(fallback);
        base.clearRect(0,0,710,520);parts=[];paint(0);schedule();
      }
    }
  };

})();
