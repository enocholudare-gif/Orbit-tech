(() => {
  const find = s => document.querySelector(s);
  const gate = find('#holiday'), song = find('#carol'), sound = find('#holiday-sound');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const colors = ['#ffcf67','#D4AF37','#ffae38','#fff7d5'];
  const random = Math.random;
  const repeat = (n, fn) => Array.from({length:n}, (_,i)=>fn(i)).join('');
  const tree = side => `<svg class="fir ${side}" aria-hidden="true" viewBox="0 0 220 340">
    <path fill="#ffdf81" style="filter:drop-shadow(0 0 7px gold)" d="M110 1l6 16 18 1-14 11 5 17-15-10-15 10 5-17-14-11 18-1z"/>
    ${repeat(10,i=>{
      const w=10+i*10,y=45+i*28;
      return `<path fill="none" stroke="#D4AF37" stroke-width="1.3" d="M${110+w} ${y+29} Q${110-w*2} ${y+14} ${110+w-10} ${y}"/>
        ${repeat(38,k=>{
          const t=k/37;
          return `<circle cx="${110+(w-10+10*t)*Math.cos(t*Math.PI*2)+(random()-.5)*12}" cy="${y+28*t+random()*8}" r="${.5+random()*2}" fill="${colors[k%4]}" opacity="${.3+random()*.7}" style="${k%8?'':'animation:glint 1.8s infinite alternate'}"/>`;
        })}`;
    })}</svg>`;
  find('.winter-scene').innerHTML = tree('')+tree('right')+repeat(95,i=>
    `<i style="top:${random()*100}%;left:${random()*100}%;font-size:${random()*12+3}px;animation-delay:-${random()*4}s">${i%7?'•':'✦'}</i>`);
  document.addEventListener('DOMContentLoaded',()=>{
    find('.hero-graphic')?.insertAdjacentHTML('beforeend',tree(''));
  });
  const gold=['#92601a','#ffe395','#d4af37','#fff0ad','#a16a17'];
  const wraps = [['#111','#373532','#171614','#080808'],gold,['#b19971','#fff4d7','#e8c990','#927342']];
  const gradient=(id,shades)=>`<linearGradient id="${id}">${shades.map((color,k)=>`<stop offset="${k/(shades.length-1)}" stop-color="${color}"/>`).join('')}</linearGradient>`;
  gate.querySelectorAll('.presents button').forEach((button,i)=>{
    const ribbon=`url(#bow${i})`;
    button.innerHTML=`<svg viewBox="0 0 160 166" aria-hidden="true">
      <defs>${gradient('wrap'+i,wraps[i])}${gradient('bow'+i,i===1?['#613407','#d59720','#fff9c7','#e6af37','#7b4309']:gold)}</defs>
      <g fill="url(#wrap${i})"><rect x="16" y="65" width="128" height="95" rx="4" stroke="#d4af37"/>
      <rect x="16" y="65" width="128" height="18" fill="#251602" opacity=".36"/>
      <rect x="8" y="46" width="144" height="30" rx="4" stroke="#ffefb5" stroke-opacity=".6"/></g>
      <g fill="${ribbon}">
      <path d="M67 46h26v114H67z"/>
      <g>${repeat(2,j=>`<g transform="${j?'translate(160 0) scale(-1 1)':''}">
        <path d="M80 46Q53 -13 30 13Q6 51 80 46Z" stroke="#ffeab1"/>
        <path d="M75 42Q28 5 29 28Q31 43 75 42" fill="#754407"/>
        <path d="M80 39Q45 27 32 58L45 54L53 65Q58 46 80 45Z" stroke="#eac471"/>
      </g>`)}
      <rect x="68" y="30" width="24" height="18" rx="7"/></g>
      ${repeat(10,k=>`<path transform="translate(${30+(k%2)*19+Math.floor(k/5)*76} ${92+k%5*14})" d="M0-5Q0 0 5 0Q0 0 0 5Q0 0-5 0Q0 0 0-5"/>`)}
      </g></svg>`;
    button.onclick=()=>{
      if(gate.dataset.opening)return;
      gate.dataset.opening='yes';
      setSound(true);
      if(reduce){enter(i);return}
      button.classList.add('unwrapped');
      setTimeout(()=>{if(gate.open)enter(i)},480);
    };
  });

  let context, enabled=false;
  song.volume=.55;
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
  function enter(index){
    gate.close();
    sound.hidden=false;
    const wishes=find('#wishes');
    wishes.hidden=false;
    wishes.innerHTML='<strong>Merry Christmas</strong>&amp; Happy New Year!<br><small>'+
      ['Wishing you joy from Orbit Tech','Here’s to a bright year ahead','With love from Orbit Tech'][index]+'</small>';
    if(!reduce)celebrate();
    setTimeout(()=>{wishes.hidden=true},4200);
  }
  sound.onclick=()=>setSound(!enabled);
  gate.addEventListener('cancel',e=>e.preventDefault());
  if(gate.showModal)gate.showModal();
  else sound.hidden=false;
})();
