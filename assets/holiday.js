(() => {
  const find = s => document.querySelector(s);
  const gate = find('#holiday'), song = find('#carol'), sound = find('#holiday-sound');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const colors = ['#ffcf67','#ff575d','#51edba','#fff7d5'];
  const random = Math.random;
  const repeat = (n, fn) => Array.from({length:n}, (_,i)=>fn(i)).join('');
  const tree = side => `<svg class="fir ${side}" aria-hidden="true" viewBox="0 0 220 340">
    <path fill="#8d582c" d="M98 280h24v60H98z"/>
    ${repeat(6,i=>{
      const w=106-i*14, y=310-i*44;
      return `<path fill="${i%2?'#086048':'#064836'}" stroke="#298667" d="M110 ${y-99}L${110-w} ${y}q${w} 23 ${2*w} 0Z"/>
      <path stroke="#ddb663" fill="none" d="M${110-w*.78} ${y-19}q${w*.78} 39 ${w*1.56} -4"/>
      ${repeat(10-i,k=>{
        const x=k/(9-i);
        return `<circle cx="${110+w*(x-.5)*1.56}" cy="${y-19+78*x*(1-x)-4*x*x}" r="4" fill="${colors[(i+k)%4]}" style="animation:glint 1.4s ${-random()*3}s infinite alternate"/>`;
      })}`;
    })}
    <path fill="#ffdc74" style="filter:drop-shadow(0 0 7px gold)" d="M110 1l6 16 18 1-14 11 5 17-15-10-15 10 5-17-14-11 18-1z"/></svg>`;
  find('.winter-scene').innerHTML = tree('')+tree('right')+repeat(95,i=>
    `<i style="top:${random()*100}%;left:${random()*100}%;font-size:${random()*14+4}px;animation-delay:-${random()*4}s">${i%7?'•':'✦'}</i>`);
  document.addEventListener('DOMContentLoaded',()=>{
    find('.hero-graphic')?.insertAdjacentHTML('beforeend',tree(''));
  });
  const wraps = [['#fa3950','#880d29'],['#ffe289','#bb6b14'],['#22b28c','#024e43']];
  gate.querySelectorAll('.presents button').forEach((button,i)=>{
    const ribbon=i===1?'#c31635':'#ffe08b';
    button.innerHTML=`<svg viewBox="0 0 160 166" aria-hidden="true">
      <defs><linearGradient id="wrap${i}" x2="1" y2="1"><stop stop-color="${wraps[i][0]}"/><stop offset="1" stop-color="${wraps[i][1]}"/></linearGradient></defs>
      <g fill="url(#wrap${i})"><rect x="16" y="65" width="128" height="95" rx="6"/>
      <rect x="16" y="65" width="128" height="17" fill="#120512" opacity=".25"/>
      <rect x="8" y="46" width="144" height="30" rx="5" stroke="#ffefb5" stroke-opacity=".6"/></g>
      <g fill="${ribbon}"><path d="M67 46h26v114H67z"/>
      <path fill="none" stroke="${ribbon}" stroke-width="11" d="M80 45C-5 48 46 -38 80 45C114 -38 165 48 80 45Z"/>
      <rect x="65" y="33" width="30" height="18" rx="8"/>
      ${repeat(10,k=>`<path transform="translate(${30+(k%2)*19+Math.floor(k/5)*76} ${92+k%5*14})" d="M0-6Q0 0 5 0Q0 0 0 6Q0 0-5 0Q0 0 0-6"/>`)}
      </g></svg>`;
    button.onclick=()=>{
      if(gate.dataset.opening)return;
      gate.dataset.opening='yes';
      setSound(true);
      if(reduce){enter(true,i);return}
      button.classList.add('unwrapped');
      setTimeout(()=>{if(gate.open)enter(true,i)},480);
    };
  });

  let context, enabled=false;
  song.volume=.24;
  function setSound(on){
    enabled=on;
    sound.textContent=on?'♫ Mute':'♫ Sound off';
    sound.setAttribute('aria-label',on?'Mute holiday sounds':'Play holiday music');
    if(!on){song.pause();return}
    song.play().catch(()=>{if(song.paused) setSound(false)});
    if(window.AudioContext){
      context ||= new AudioContext();
      context.resume().catch(()=>{});
    }
  }
  function pop(){
    if(!enabled || !context)return;
    const buffer=context.createBuffer(1,Math.floor(context.sampleRate*.45),context.sampleRate);
    const samples=buffer.getChannelData(0);
    for(let i=0;i<samples.length;i++) samples[i]=(random()*2-1)*Math.exp(-8*i/samples.length)*.18;
    const source=context.createBufferSource(), filter=context.createBiquadFilter();
    filter.frequency.value=950;
    source.buffer=buffer;
    source.connect(filter).connect(context.destination);
    source.start();
  }
  function celebrate(){
    const canvas=find('#sky'), ctx=canvas.getContext('2d');
    if(!ctx)return;
    const w=canvas.width=innerWidth,h=canvas.height=innerHeight;
    const start=performance.now(), sparks=[];
    const drops=Array.from({length:30},(_,i)=>({x:random()*w,delay:random()*2,icon:i%2?'🎁':'🎈'}));
    let next=0;
    function frame(now){
      const t=(now-start)/1000;
      ctx.clearRect(0,0,w,h);
      if(t>6){canvas.width=1;return}
      if(t>=next && t<4.4){
        pop();
        next=t+.55;
        const x=w*(.1+random()*.8),y=h*(.1+random()*.42), color=colors[Math.floor(random()*4)];
        for(let j=0;j<72;j++){
          const angle=j*Math.PI/36, speed=45+random()*165;
          sparks.push({x,y,t,color,vx:speed*Math.cos(angle),vy:speed*Math.sin(angle)});
        }
      }
      for(const p of sparks){
        const a=t-p.t;
        if(a>1.3)continue;
        ctx.globalAlpha=1-a/1.3;
        ctx.strokeStyle=p.color;
        ctx.lineWidth=2;
        ctx.beginPath();
        ctx.moveTo(p.x+p.vx*a,p.y+p.vy*a+80*a*a);
        ctx.lineTo(p.x+p.vx*(a-.06),p.y+p.vy*(a-.06)+80*(a-.06)**2);
        ctx.stroke();
      }
      ctx.globalAlpha=1;
      ctx.font='30px sans-serif';
      for(const d of drops)ctx.fillText(d.icon,d.x+18*Math.sin(t*3+d.x),(t-d.delay)*(h+100)/3.7-35);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  function enter(loud,index){
    gate.close();
    sound.hidden=false;
    if(!loud)setSound(false);
    if(!loud)return;
    const wishes=find('#wishes');
    wishes.hidden=false;
    wishes.innerHTML='<strong>Merry Christmas</strong>&amp; Happy New Year!<br><small>'+
      ['Wishing you joy from Orbit Tech','Here’s to a bright year ahead','With love from Orbit Tech'][index]+'</small>';
    if(!reduce)celebrate();
    setTimeout(()=>{wishes.hidden=true},4200);
  }
  sound.onclick=()=>setSound(!enabled);
  find('#quiet-entry').onclick=()=>enter(false);
  gate.oncancel=e=>{e.preventDefault();enter(false)};
  if(!location.hash && gate.showModal)gate.showModal();
  else sound.hidden=false;
})();
