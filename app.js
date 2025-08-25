const screens=[...document.querySelectorAll('.screen')];
const tabs=[...document.querySelectorAll('.tab')];
function show(id){screens.forEach(s=>s.classList.toggle('active',s.id===id));tabs.forEach(t=>t.classList.toggle('active',t.dataset.screen===id));if(id==='scores')renderScores();}
tabs.forEach(t=>t.addEventListener('click',()=>show(t.dataset.screen)));
document.getElementById('startBtn').addEventListener('click',loadData);
document.getElementById('scoresBtn').addEventListener('click',()=>show('scores'));
document.getElementById('settingsBtn').addEventListener('click',()=>show('settings'));

let audioCtx;
document.getElementById('enableAudioBtn').addEventListener('click',()=>{
  try{audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();}catch{}
  const u=new SpeechSynthesisUtterance('Audio enabled');u.lang='en-US';speechSynthesis.speak(u);
});
function ping(){ if(!document.getElementById('sfxToggle').checked) return;
  try{ audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();
    const o=audioCtx.createOscillator(), g=audioCtx.createGain();
    o.connect(g); g.connect(audioCtx.destination);
    o.type='sine'; o.frequency.value=880; g.gain.value=0.0001;
    g.gain.exponentialRampToValueAtTime(0.4,audioCtx.currentTime+0.02);
    g.gain.exponentialRampToValueAtTime(0.0001,audioCtx.currentTime+0.25);
    o.start(); o.stop(audioCtx.currentTime+0.26);
  }catch{}
}
function buzz(){ if(!document.getElementById('sfxToggle').checked) return;
  try{ audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();
    const o=audioCtx.createOscillator(), g=audioCtx.createGain();
    o.connect(g); g.connect(audioCtx.destination);
    o.type='square'; o.frequency.value=110; g.gain.value=0.25; o.start();
    setTimeout(()=>o.stop(),200);
  }catch{}
}
function speakEn(text){ if(!document.getElementById('ttsToggle').checked) return;
  const u=new SpeechSynthesisUtterance(text); u.lang='en-US';
  u.rate=parseFloat(document.getElementById('rate').value); speechSynthesis.speak(u);
}
function speakJa(text){ if(!document.getElementById('ttsToggle').checked) return;
  const u=new SpeechSynthesisUtterance(text); u.lang='ja-JP'; u.rate=1; speechSynthesis.speak(u);
}

let DATA=[], order=[], qi=0, correct=0;
async function loadData(){
  try{ const res=await fetch('greetings.json?b='+Date.now()); DATA=await res.json(); }
  catch(e){ DATA=[{"english":"Hello","japanese":"こんにちは"}]; }
  startQuiz();
}
function startQuiz(){
  correct=0; qi=0; order=[...Array(DATA.length).keys()];
  for(let i=order.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [order[i],order[j]]=[order[j],order[i]]; }
  show('quiz');
  const rate=document.getElementById('rate'); const rateVal=document.getElementById('rateVal');
  rate.addEventListener('input',e=>rateVal.textContent=e.target.value);
  rateVal.textContent=rate.value;
  nextQ();
}
function nextQ(){
  if(qi>=order.length){
    const arr=JSON.parse(localStorage.getItem('koala_scores')||'[]');
    arr.push({ts:Date.now(),score:correct,total:DATA.length});
    localStorage.setItem('koala_scores',JSON.stringify(arr));
    show('scores'); renderScores(); return;
  }
  const item=DATA[order[qi]];
  document.getElementById('progress').textContent=(qi+1)+'/'+DATA.length;
  document.getElementById('correctCount').textContent=correct;
  document.getElementById('questionText').textContent=item.english;
  document.getElementById('reading').textContent='';
  speakEn(item.english);
  const all=[...DATA.map(x=>x.japanese)];
  const correctJa=item.japanese;
  const opts=new Set([correctJa]);
  while(opts.size<4){ opts.add(all[Math.floor(Math.random()*all.length)]); }
  const choices=[...opts]; for(let i=choices.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [choices[i],choices[j]]=[choices[j],choices[i]]; }
  const wrap=document.getElementById('choices'); wrap.innerHTML='';
  choices.forEach(txt=>{
    const b=document.createElement('button'); b.className='choice'; b.textContent=txt;
    b.addEventListener('click',()=>{
      [...wrap.children].forEach(c=>c.disabled=true);
      if(txt===correctJa){ b.classList.add('correct'); ping(); speakJa(correctJa); correct++; }
      else{ b.classList.add('wrong'); buzz(); }
    });
    wrap.appendChild(b);
  });
}
document.getElementById('nextBtn').addEventListener('click',()=>{ qi++; nextQ(); });
document.getElementById('quitBtn').addEventListener('click',()=>show('home'));

function renderScores(){
  const list=document.getElementById('scoreList'); list.innerHTML='';
  const arr=(JSON.parse(localStorage.getItem('koala_scores')||'[]')).reverse();
  if(arr.length===0){ list.innerHTML='<li>まだ成績はありません</li>'; return; }
  arr.slice(0,50).forEach(s=>{
    const li=document.createElement('li'); const d=new Date(s.ts);
    li.textContent=`${d.toLocaleString()} — ${s.score}/${s.total}`; list.appendChild(li);
  });
}
document.getElementById('clearScores').addEventListener('click',()=>{
  if(confirm('成績を全て削除しますか？')){ localStorage.removeItem('koala_scores'); renderScores(); }
});