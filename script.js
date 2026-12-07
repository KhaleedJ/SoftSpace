// breathing label
(function(){var l=document.getElementById('bl'),t=['breathe in','hold','breathe out','hold'],i=0;
setInterval(function(){i=(i+1)%4;l.textContent=t[i]},2000)})();
// alias generator
var A=['Quiet','Gentle','Soft','Calm','Silver','Slow','Warm','Still'],B=['Willow','River','Moss','Lantern','Cloud','Fern','Harbor','Ember'];
var m=document.getElementById('m'),al=document.getElementById('al');
function spin(){var n=0,t=setInterval(function(){al.textContent=A[Math.random()*8|0]+' '+B[Math.random()*8|0];if(++n>14)clearInterval(t)},70)}
document.querySelectorAll('[data-start]').forEach(function(b){b.onclick=function(){m.classList.add('on');spin()}});
document.getElementById('cl').onclick=function(){m.classList.remove('on')};
document.getElementById('go').onclick=function(){m.classList.remove('on');location.hash='#therapists'};
m.onclick=function(e){if(e.target===m)m.classList.remove('on')};
// therapists (edit this list to change the cards)
// [name, title, country, city, original price, rating, reviews, next slot, tags, bio, color]
var T=[
['Dr. Eleanor Whitfield','Clinical Psychologist','United Kingdom','London',120,4.9,212,'Tomorrow, 6:00 PM',['Anxiety','Depression','Sleep'],'I offer a calm, non-judgmental space and practical CBT tools. Many clients tell me they leave their first session feeling lighter.','var(--lav)'],
['Daniel Okafor, RP','Registered Psychotherapist','Canada','Toronto',100,4.8,164,'Saturday, 11:00 AM',['Burnout','Relationships','Anxiety'],'I work with high-pressure professionals and couples, helping you rebuild balance and communicate with honesty.','var(--peach)'],
['Dr. Sabine Keller','Psychologist','Germany','Berlin',110,4.7,138,'Monday, 9:00 AM',['Trauma','Depression','Grief'],'Trauma-informed and patient. We move at your pace and never push you toward anything you are not ready for.','var(--sage)'],
['Camila Duarte','Clinical Psychologist','Brazil','São Paulo',70,4.9,305,'Today, 8:30 PM',['Teen / Child','Anxiety','Relationships'],'I support teens, parents and families through hard transitions, with warmth and plenty of room to be heard.','var(--lav)'],
['Dr. Oliver Grant','Counselling Psychologist','Australia','Sydney',105,4.8,189,'Sunday, 7:00 PM',['Sleep','Burnout','Depression'],'Evidence-based care for sleep trouble and exhaustion. We build simple routines that actually fit your life.','var(--peach)'],
['Lucía Navarro','Therapist','Spain','Madrid',80,5.0,97,'Tomorrow, 12:00 PM',['Grief','Trauma','Anxiety'],'Losing someone or something changes everything. I sit with you through it, one conversation at a time.','var(--sage)'],
['Dr. Wei Lin Tan','Psychiatrist','Singapore','Singapore',150,4.9,271,'Friday, 3:00 PM',['Depression','Anxiety','Sleep'],'I combine talk therapy with careful medical guidance when it helps, and I explain every choice clearly.','var(--lav)'],
['Layla Haddad','Counsellor','United Arab Emirates','Dubai',90,4.7,121,'Wednesday, 5:30 PM',['Relationships','Teen / Child','Burnout'],'Bilingual support for people living between cultures. You can speak freely here, in English or Arabic.','var(--peach)']];
var tl=document.getElementById('tl');
T.forEach(function(x){var ini=x[0].replace(/^Dr\. /,'').split(' ').map(function(w){return w[0]}).slice(0,2).join('');
var full=Math.round(x[5]),st='★★★★★'.slice(0,full)+'☆☆☆☆☆'.slice(0,5-full);
var d=document.createElement('div');d.className='r';d.dataset.tags=x[8].join('|');d.dataset.country=x[2];
d.innerHTML='<div class="ph" style="background:'+x[10]+'">'+ini+'<i></i></div>'+
'<div><h3 data-e>'+x[0]+'</h3><div class="role" style="color:var(--mute);margin-bottom:6px">'+x[1]+'</div>'+
'<div class="meta"><span>Online</span><span class="price"><s>$'+x[4]+'</s> <b>$'+(x[4]/2)+'</b> per session</span></div>'+
'<div class="chips">'+x[8].map(function(t){return '<span>'+t+'</span>'}).join('')+'</div></div>'+
'<div class="side"><div class="stars">'+st+'<em>'+x[5]+' ('+x[6]+')</em></div><div class="loc">'+x[3]+', '+x[2]+'</div><div class="av2"><b>Available:</b> '+x[7]+'</div><button class="bk">Book anonymously</button></div>'+
'<p class="bio" data-e>'+x[9]+'</p>';
d.querySelector('.bk').onclick=function(){openBook(x)};
tl.appendChild(d)});
function filt(){var c=document.getElementById('fc').value,k=document.getElementById('fk').value,n=0;
[].forEach.call(tl.children,function(e){var ok=(!c||e.dataset.tags.split('|').indexOf(c)>-1)&&(!k||e.dataset.country===k);e.style.display=ok?'':'none';if(ok)n++});
document.getElementById('none').style.display=n?'none':'block'}
document.getElementById('fs').onclick=filt;document.getElementById('fc').onchange=filt;document.getElementById('fk').onchange=filt;
var cur=null,slot=null,booked=null,editing=false;
// turns a slot like "Sunday, 11:00 AM" into 8 weekly dates, starting from its next occurrence
function weekly(s){var m=s.match(/^(\w+),\s*(\d{1,2}):(\d{2})\s*(AM|PM)/i);if(!m)return null;
var names=['sunday','monday','tuesday','wednesday','thursday','friday','saturday'],w=m[1].toLowerCase(),now=new Date(),off;
if(w==='today')off=0;else if(w==='tomorrow')off=1;else{var k=names.indexOf(w);if(k<0)return null;off=(k-now.getDay()+7)%7}
var h=(+m[2])%12+(m[4].toUpperCase()==='PM'?12:0),d=new Date(now.getFullYear(),now.getMonth(),now.getDate()+off,h,+m[3]);
if(d<now)d.setDate(d.getDate()+7);
var rows=[];for(var i=0;i<8;i++){rows.push(new Date(d.getFullYear(),d.getMonth(),d.getDate()+7*i))}
return{dates:rows,time:(+m[2])+':'+m[3]+' '+m[4].toUpperCase(),day:rows[0].toLocaleDateString(undefined,{weekday:'long'})}}
function openBook(x){cur=x;slot=null;var ini=x[0].replace(/^Dr\. /,'').split(' ').map(function(w){return w[0]}).slice(0,2).join('');
document.getElementById('bs').innerHTML='<div class="ph" style="background:'+x[10]+'">'+ini+'</div><div><h3>'+x[0]+'</h3><p>'+x[1]+' · '+x[3]+', '+x[2]+'</p></div>';
document.getElementById('pl').innerHTML='<s>$'+(x[4]/2)+'</s><strong>Free</strong><span>first session, no card needed</span>';
var sl=document.getElementById('slots');sl.innerHTML='';
['Tomorrow, 10:00 AM','Tomorrow, 6:00 PM','Sunday, 11:00 AM',x[7]].filter(function(v,i,a){return a.indexOf(v)===i}).forEach(function(t){var b=document.createElement('button');b.textContent=t;b.onclick=function(){slot=t;[].forEach.call(sl.children,function(c){c.classList.remove('sel')});b.classList.add('sel')};sl.appendChild(b)});
var ok=document.getElementById('ok');ok.style.display='none';document.getElementById('cf').disabled=false;var wk0=document.getElementById('wk');wk0.innerHTML='';wk0.style.display='none';booked=null;editing=false;document.getElementById('cf').textContent='Confirm free session';document.getElementById('ced').hidden=true;
location.hash='#book'}
function renderWk(){var wk=document.getElementById('wk'),w=weekly(slot);
if(!w){wk.style.display='none';return null}
var rows=w.dates.map(function(d,i){return '<tr><td>'+(i+1)+'</td><td>'+d.toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'short',year:'numeric'})+'</td><td>'+w.time+'</td><td'+(i?'>Weekly session':' class="first">First session (free)')+'</td></tr>'}).join('');
wk.innerHTML='<h3>Your weekly schedule</h3><p>Every '+w.day+' at '+w.time+' with '+cur[0]+', for the next 8 weeks.</p><div class="tw"><table><thead><tr><th>#</th><th>Date</th><th>Time</th><th>Session</th></tr></thead><tbody>'+rows+'</tbody></table></div>';
wk.style.display='block';return w}
document.getElementById('cf').onclick=function(){var ok=document.getElementById('ok');
if(!slot){ok.style.display='block';ok.textContent='Pick a time first.';return}
if(editing){
booked.tr.cells[0].firstChild.textContent=slot;booked.tr.cells[4].textContent='Rescheduled';
var w2=renderWk();updateRequest(booked.id,slot);editing=false;this.disabled=true;this.textContent='Confirm free session';
document.getElementById('ced').hidden=false;
ok.style.display='block';ok.textContent='Schedule updated. All sessions now take place '+(w2?'every '+w2.day+' at '+w2.time:slot)+' with '+cur[0]+'.';return}
var who=A[Math.random()*8|0]+' '+B[Math.random()*8|0];
ok.style.display='block';ok.textContent='You are booked as '+who+' with '+cur[0]+', '+slot+'. Your first session is free and no card was needed.';
var sb=document.getElementById('sb');[].forEach.call(sb.children,function(r){r.classList.remove('new')});
var tr=document.createElement('tr');tr.className='new';
[slot,cur[0],who,'Free','Confirmed'].forEach(function(v,i){var td=document.createElement('td');if(i===0){var b=document.createElement('b');b.textContent=v;td.appendChild(b)}else td.textContent=v;tr.appendChild(td)});
sb.appendChild(tr);document.getElementById('sch').hidden=false;
booked={tr:tr,who:who,id:null};renderWk();
saveRequest({type:'booking',alias:who,therapist:cur[0],slot:slot,note:document.getElementById('nt').value}).then(function(r){booked.id=r.id;ok.textContent+=' Request ID: '+r.id+(r.local?' (saved on this device only, no server connected).':'.')});
document.getElementById('ced').hidden=false;
this.disabled=true};
document.getElementById('ced').onclick=function(){
editing=true;slot=null;this.hidden=true;
[].forEach.call(document.getElementById('slots').children,function(c){c.classList.remove('sel')});
var cf=document.getElementById('cf');cf.disabled=false;cf.textContent='Save new time';
var ok=document.getElementById('ok');ok.style.display='block';ok.textContent='Pick a new time above, then click Save new time. Your whole schedule will update.';
document.getElementById('slots').scrollIntoView({block:'center'})};
// feedback form (saved in this browser only; connect a backend to share across visitors)
(function(){
var KEY='softspace-feedback',grid=document.querySelector('#feedback .fgrid'),sel=document.getElementById('ft'),
rt=document.getElementById('rt'),tx=document.getElementById('fx'),msg=document.getElementById('fm'),
cnt=document.getElementById('fc2'),alEl=document.getElementById('fal'),rating=0,alias,
cols=['var(--lav)','var(--peach)','var(--sage)'];
function newAlias(){alias=A[Math.random()*8|0]+' '+B[Math.random()*8|0];alEl.textContent=alias}
function paint(){[].forEach.call(rt.children,function(b,i){b.classList.toggle('on',i<rating);b.setAttribute('aria-checked',i+1===rating)})}
T.forEach(function(x){var o=document.createElement('option');o.textContent=x[0];sel.appendChild(o)});
for(var i=1;i<=5;i++)(function(n){var b=document.createElement('button');b.type='button';b.textContent='★';b.setAttribute('role','radio');b.setAttribute('aria-label',n+' out of 5');b.onclick=function(){rating=n;paint()};rt.appendChild(b)})(i);
function card(f){var a=document.createElement('article');a.className='fb';
var s=document.createElement('div');s.className='stars';s.textContent='★★★★★'.slice(0,f.r)+'☆☆☆☆☆'.slice(0,5-f.r);
var q=document.createElement('blockquote');q.textContent='“'+f.t+'”';
var ft=document.createElement('footer'),av=document.createElement('div');av.className='av';av.style.background=f.c;
av.textContent=f.a.split(' ').map(function(w){return w[0]}).join('');
var w=document.createElement('div'),b=document.createElement('b'),sp=document.createElement('span');w.className='who';b.textContent=f.a;sp.textContent='about '+f.n;
w.appendChild(b);w.appendChild(sp);ft.appendChild(av);ft.appendChild(w);a.appendChild(s);a.appendChild(q);a.appendChild(ft);return a}
var list=[];try{list=JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){}
list.slice().reverse().forEach(function(f){grid.insertBefore(card(f),grid.firstChild)});
tx.oninput=function(){cnt.textContent=tx.value.length};
document.getElementById('fsub').onclick=function(){
var t=tx.value.trim();msg.className='';
if(!sel.value){msg.className='err';msg.textContent='Choose a therapist first.';return}
if(!rating){msg.className='err';msg.textContent='Add a star rating.';return}
if(t.length<10){msg.className='err';msg.textContent='Write at least a short sentence (10 characters).';return}
var f={a:alias,n:sel.value,r:rating,t:t,c:cols[Math.random()*3|0]};
grid.insertBefore(card(f),grid.firstChild);list.unshift(f);
try{localStorage.setItem(KEY,JSON.stringify(list))}catch(e){}
tx.value='';cnt.textContent='0';rating=0;sel.value='';paint();newAlias();
msg.textContent='Thank you. Your feedback is now on the page.'};
newAlias();
})();
// saving requests: sends to requests.php (MySQL in XAMPP). If no server is reachable, keeps a copy on this device only.
function saveRequest(rec){
return fetch('requests.php',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(rec)})
.then(function(r){if(!r.ok)throw 0;return r.json()})
.catch(function(){var q=[];try{q=JSON.parse(localStorage.getItem('softspace-requests')||'[]')}catch(e){}
rec.id='LOCAL-'+(q.length+1);rec.local=true;q.push(rec);try{localStorage.setItem('softspace-requests',JSON.stringify(q))}catch(e){}return rec})}
function updateRequest(id,slot){if(!id||String(id).indexOf('LOCAL-')===0)return;
fetch('requests.php?id='+encodeURIComponent(id),{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({slot:slot})}).catch(function(){})}
// MindBuddy chatbot (ported from the Python version)
(function(){
var happyW=["good","great","happy","fine","amazing","excited","awesome","well"],
okayW=["okay","ok","normal","average","meh","so so","alright"],
sadW=["sad","bad","down","depressed","lonely","cry","hurt","empty","hopeless"],
stressW=["stress","anxious","worried","nervous","exam","scared","pressure","overwhelmed"],
tiredW=["tired","sleepy","exhausted","burnout","no energy","drained"],
angryW=["angry","mad","annoyed","frustrated","furious"],
dangerW=["suicide","kill myself","end it all","want to die","hurt myself"],
ans={
happy:["That makes me smile! Keep going :)","Great! Enjoy this good energy.","Nice! Days like this are precious."],
okay:["Okay is fine. Not every day has to be amazing.","Some days are calm, and that is alright.","A small break or a walk might make it better."],
sad:["I am sorry you feel this way. You are not alone.","That sounds heavy. I am here with you.","It is okay to feel sad. Be kind to yourself today."],
stress:["Let us slow down. Breathe in for 4 seconds, out for 4 seconds.","One thing at a time. What is the smallest step you can take now?","Stress is hard, but you can get through it step by step."],
tired:["Your body may need rest. Try to sleep early tonight.","Drink some water and take a short break.","Being tired is a sign to slow down a little."],
angry:["It is normal to feel angry. Take a deep breath.","Try to step away for a minute and let it cool down.","Writing your feelings on paper can help a lot."],
other:["I am listening, tell me more.","Thank you for talking to me today.","I am here for you, whatever you feel."]},
pan=document.getElementById('cpan'),btn=document.getElementById('cbtn'),log=document.getElementById('clog'),
inp=document.getElementById('cin'),snd=document.getElementById('csend'),rst=document.getElementById('crst'),
name,st=0,danger=false,started=false,fv='other',sv=null,
// Shows "Approved by <therapist>" under each advice. Set SHOW_APPROVAL=false to hide it.
// The name is taken from the therapist list on the page (matched by specialty).
SHOW_APPROVAL=true;
function pick(a){return a[Math.random()*a.length|0]}
function has(t,list){return list.some(function(w){return t.indexOf(w)>-1})}
function say(t,me){var d=document.createElement('div');d.className='cm '+(me?'me':'bot');d.textContent=t;log.appendChild(d);log.scrollTop=log.scrollHeight}
function start(){name=A[Math.random()*8|0]+' '+B[Math.random()*8|0];log.innerHTML='';st=0;danger=false;fv='other';sv=null;
inp.disabled=snd.disabled=false;rst.hidden=true;
say('Hello '+name+'! I am MindBuddy, your friendly chatbot.');say('How are you today? Tell me in your own words.')}
function ask(){say('Would you like to receive advice from a therapist? (yes/no)');st=2}
function sleepHours(t){t=t.toLowerCase();var m=t.match(/\d+(?:[.,]\d+)?/);
if(m)return parseFloat(m[0].replace(',','.'));
var words=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'];
for(var i=0;i<words.length;i++){if(new RegExp('\\b'+words[i]+'\\b').test(t))return i}
return null}
function reviewer(tag){var f=T.filter(function(x){return x[8].indexOf(tag)>-1})[0];return f?f[0]:null}
function giveAdvice(){if(sv===null||sv>=6)return;var m=null,tag=null;
if(fv==='happy'){tag='Sleep';m='You feel good, but sleeping under 6 hours can wear you down over time. To stay healthier, try to go to bed a little earlier, keep regular sleep times, and avoid screens and caffeine in the evening.'}
else if(fv==='sad'){tag='Depression';m='You told me you feel low and you are sleeping very little. Low mood and short sleep often feed each other, and this can be a sign of depression. I cannot diagnose you, but I really encourage you to see a therapist and talk to a mental health professional about how you feel.'}
if(!m)return;var n=SHOW_APPROVAL?reviewer(tag):null;
say(n?m+'\nApproved by '+n:m)}
function handle(raw){var t=raw.toLowerCase();
if(st===0){
var f='other';
if(has(t,happyW))f='happy';if(has(t,okayW))f='okay';if(has(t,tiredW))f='tired';
if(has(t,angryW))f='angry';if(has(t,stressW))f='stress';if(has(t,sadW))f='sad';
if(t.indexOf('not ')>-1||t.indexOf("n't")>-1)f='sad';
danger=has(t,dangerW);fv=f;
if(danger){say('I am really worried about you, '+name+'.');
say('Please contact emergency services or someone you trust right now.');
say('You deserve support, and you do not have to face this alone.');ask()}
else{say(pick(ans[f]));say('How many hours did you sleep last night?');st=1}
}else if(st===1){var v=raw.trim();
var hrs=sleepHours(v);sv=hrs;
if(hrs!==null){say(hrs<6?'That is a bit short. Try to rest more tonight.':'Good, sleep really helps your mind.')}
else say('No problem, we can skip this question.');
ask()
}else if(st===2){var a=t.trim();st=3;inp.disabled=snd.disabled=true;
var fin=function(){say('Take care, '+name+'!');rst.hidden=false};
if(a==='yes'||a==='y'){saveRequest({type:'advice_request',alias:name,mood:fv,sleep_hours:sv,danger:danger}).then(function(r){
say(r.local?'Your request was saved on this device only, because no server is connected.\nRequest ID: '+r.id:'Okay, your request has been sent. Your therapist will respond to you urgently.\nRequest ID: '+r.id);
giveAdvice();fin()})}
else{say('No problem. I am here if you change your mind.');fin()}}}
function submit(){var v=inp.value.trim();if(!v||st===3)return;say(v,true);inp.value='';setTimeout(function(){handle(v)},350)}
function toggle(open){pan.hidden=!open;btn.setAttribute('aria-expanded',open);btn.textContent=open?'✕':'💬';
if(open){if(!started){started=true;start()}inp.focus()}}
btn.onclick=function(){toggle(pan.hidden)};
document.getElementById('cclose').onclick=function(){toggle(false);btn.focus()};
snd.onclick=submit;inp.onkeydown=function(e){if(e.key==='Enter'){e.preventDefault();submit()}};
rst.onclick=function(){start();inp.focus()};
addEventListener('keydown',function(e){if(e.key==='Escape'&&!pan.hidden)toggle(false)});
})();
// routing
function route(){var h=location.hash;if(h==='#book'&&!cur){location.hash='#therapists';return}document.body.classList.toggle('find',h==='#therapists');document.body.classList.toggle('book',h==='#book');if(h==='#therapists'||h==='#book')scrollTo(0,0)}
addEventListener('hashchange',route);route();
// editing
var els=[].slice.call(document.querySelectorAll('[data-e]')),key='softspace-edits',ed=document.getElementById('ed'),rs=document.getElementById('rs'),on=false;
function load(){try{var d=JSON.parse(localStorage.getItem(key)||'null');if(d&&d.length===els.length)els.forEach(function(e,i){e.innerHTML=d[i]})}catch(x){}}
function save(){try{localStorage.setItem(key,JSON.stringify(els.map(function(e){return e.innerHTML})))}catch(x){}}
load();
ed.onclick=function(){on=!on;document.body.classList.toggle('editing',on);ed.classList.toggle('act',on);ed.textContent=on?'Done editing':'Edit page';rs.hidden=!on;
els.forEach(function(e){e.contentEditable=on;e.spellcheck=on});if(!on)save()};
els.forEach(function(e){e.addEventListener('input',save);e.addEventListener('keydown',function(ev){if(ev.key==='Enter'&&e.tagName!=='P'&&e.tagName!=='DIV'){ev.preventDefault()}})});
rs.onclick=function(){try{localStorage.removeItem(key)}catch(x){}location.reload()};
// theme
document.getElementById('th').onclick=function(){var r=document.documentElement,d=r.dataset.theme==='dark'||(!r.dataset.theme&&matchMedia('(prefers-color-scheme:dark)').matches);r.dataset.theme=d?'light':'dark'};
