const K='ast_v1';let db={cur:null,users:{}},mem=false;
try{db=JSON.parse(localStorage.getItem(K))||db}catch(e){mem=true}
const save=()=>{try{localStorage.setItem(K,JSON.stringify(db))}catch(e){mem=true}};
const U=()=>db.users[db.cur];
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

// المستويات السبعة مرتبة حسب السرعة وطول الجملة
const LV=[
{n:'مبتدئ جدًا',w:70,d:'جمل قصيرة وبطيئة'},
{n:'مبتدئ',w:90,d:'جمل قصيرة بسرعة أعلى قليلًا'},
{n:'سهل',w:110,d:'جمل متوسطة الطول'},
{n:'متوسط',w:130,d:'جمل أطول وسرعة أكبر'},
{n:'متقدم',w:160,d:'ترجمة سريعة نسبيًا'},
{n:'صعب',w:190,d:'جمل طويلة تظهر لفترة قصيرة'},
{n:'سرعة الأنمي',w:215,d:'أسطر متتابعة كما في المشاهدة الحقيقية'}];

// قواميس موسعة لتوليد مئات الآلاف من الجمل والأسئلة الفريدة
const NM=[
  ['علي',0],['سارة',1],['ياسر',0],['لينا',1],['عمر',0],['ريم',1],
  ['كازويا',0],['ميكو',1],['زيد',0],['هبة',1],['رين',0],['يوكي',1],
  ['طارق',0],['نور',1],['هاروتو',0],['ساكورا',1],['آدم',0],['مريم',1],
  ['سامي',0],['سلمى',1]
];
const PL=[
  'المدرسة','السوق','الغابة','القلعة','الجبل','البحر','المكتبة','القرية',
  'المعبد','الميناء','الصحراء','المختبر','البرج','الوادي','المرفأ','المتحف',
  'النهر','الجزيرة'
];
const TM=[
  'صباح اليوم','مساء أمس','قبل الفجر','عند الغروب','في منتصف الليل','ظهر الجمعة',
  'مع بداية الشتاء','بعد المطر','عند الشروق','في ساعة متأخرة','قبيل الظهيرة','في ليلة مقمرة',
  'مع هبوب الرياح','أثناء العاصفة','في الصباح الباكر','عند حلول الظلام','في نهاية الأسبوع','فجر الأحد'
];
const RS=[
  'لينقذ صديقه','ليجد أخاه','لينتقم لوالده','ليتعلم السحر','ليحصل على السيف','ليحمي القرية',
  'ليكشف السر','ليوقف الحرب','ليستعيد الكنز','ليفك اللعنة','ليعبر البوابة','ليحذر الملك',
  'ليبحث عن الدليل','ليساعد القائد','ليمنع الكارثة','ليستعيد ذاكرته','ليحرر الأسرى','ليكمل المهمة'
];
const AC=[
  ['فتح','فتحت','الباب القديم'],['وجد','وجدت','رسالة غامضة'],['كسر','كسرت','النافذة'],
  ['أخفى','أخفت','الخريطة'],['حمل','حملت','حقيبة ثقيلة'],['قرأ','قرأت','كتابًا قديمًا'],
  ['رسم','رسمت','صورة التنين'],['أشعل','أشعلت','النار'],['اكتشف','اكتشفت','ممرًا سريًا'],
  ['أصلح','أصلحت','الساعة المعطلة'],['التقط','التقطت','المفتاح الذهبي'],['أغلق','أغلقت','البوابة الحديدية'],
  ['كتب','كتبت','وصية مهمة'],['فحص','فحصت','الصندوق الخشبي'],['حطم','حطمت','الختم السحري'],
  ['خبأ','خبأت','الجوهرة الزرقاء'],['نسخ','نسخت','الرموز القديمة'],['أطلق','أطلقت','إشارة الدخان']
];
const DU=[
  'يومين','ثلاثة أيام','خمسة أيام','أسبوعًا كاملًا','شهرين','ثلاث سنوات',
  'عشر سنوات','سنة كاملة','أربعة أشهر','ستة أسابيع','ليلتين','نصف عام',
  'أسبوعين','تسعة أشهر','خمس سنوات','ثمانية أيام'
];
const FL=[
  'رغم تحذير الجميع','وسط صمت غريب','بينما كانت العاصفة تقترب','بعد ليلة طويلة بلا نوم',
  'تحت سماء ملبدة بالغيوم','في ظل ظروف غامضة','دون أن يلاحظه أحد','بخطوات سريعة وحذرة',
  'رغم التعب الشديد','في لحظة حاسمة','بعد تفكير عميق','على الرغم من الخطر',
  'في سرية تامة','قبل فوات الأوان','وسط دهشة الحاضرين','مع أول خيوط الفجر'
];

// وضع بلا نهاية متاح في مستوى «متوسط» (3) ومستوى «سرعة الأنمي» (6)
const ENDLV=[3,6];

let S={},T=null,rnd=Math.random;
const frame=h=>{$('#app').innerHTML=h;window.scrollTo(0,0)};
const seeded=s=>{let a=s>>>0;return()=>{a=a+0x6D2B79F5>>>0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const pk=a=>a[Math.floor(rnd()*a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const dn=u=>{
  if(!u.done)u.done=LV.map((_,i)=>i<(u.unlocked||0)?10:0);
  if(!u.end)u.end={};
  if(!u.seenEnd)u.seenEnd={};
  return u.done;
};
const cur=u=>{const i=dn(u).findIndex(x=>x<10);return i<0?6:i};

// توليد سؤال واحد حسب تعقيد المستوى
function gen(lv){
  const [n,f]=pk(NM),v=(a,b)=>f?b:a,c=lv+1,pl=pk(PL),tm=pk(TM),rs=pk(RS),ac=pk(AC),du=pk(DU),fl=pk(FL);
  const go=v('ذهب','ذهبت'),A=`${go} ${n} إلى ${pl}`,act=`${v(ac[0],ac[1])} ${ac[2]}`,spent=`${v('قضى','قضت')} ${n} ${du} في التدريب`;
  const AP=AC.map(x=>v(x[0],x[1])+' '+x[2]);
  const W={q:`إلى أين ${go} ${n}؟`,a:pl,p:PL},Tq={q:`متى ${go} ${n}؟`,a:tm,p:TM},R={q:`لماذا ${go} ${n}؟`,a:rs,p:RS},C={q:`ماذا ${v('فعل','فعلت')} ${n} هناك؟`,a:act,p:AP},Dq={q:`كم ${v('قضى','قضت')} ${n} في التدريب؟`,a:du,p:DU};
  let text,F;
  if(c==1&&rnd()<.5){text=`${v(ac[0],ac[1])} ${n} ${ac[2]}.`;F=[{q:`ماذا ${v('فعل','فعلت')} ${n}؟`,a:act,p:AP}]}
  else if(c==1){text=A+'.';F=[W]}
  else if(c==2){text=`${A} ${tm}.`;F=[W,Tq]}
  else if(c==3){text=`${A} ${tm} ${rs}.`;F=[W,Tq,R]}
  else{
    const base=`${A} ${tm} ${rs}`;F=[W,Tq,R,C];
    if(c==4)text=`${base}، وهناك ${act}.`;
    else if(c==5)text=`${fl}، ${base}، وهناك ${act}.`;
    else if(c==6){text=`${fl}، ${base}، وهناك ${act}، وكان قد ${spent}.`;F.push(Dq)}
    else{text=[`${fl}، ${A} ${tm}،`,`${rs}،`,`وهناك ${act}، وكان قد ${spent}.`].join('|');F.push(Dq)}
  }
  const q=pk(F),o=shuffle([q.a,...shuffle(q.p.filter(x=>x!==q.a)).slice(0,2)]);
  return [text,q.q,o,o.indexOf(q.a)];
}

// توليد سؤال فريد في وضع بلا نهاية مع حفظه في localStorage لمنع تكراره نهائيًا
function genUniqueEnd(lv){
  const u=U();dn(u);
  if(!Array.isArray(u.seenEnd[lv]))u.seenEnd[lv]=[];
  const seen=new Set(u.seenEnd[lv]);
  let item,sig,tries=0;
  do{
    item=gen(lv);
    sig=item[0]+'::'+item[1];
    tries++;
  }while(seen.has(sig)&&tries<350);
  if(!seen.has(sig)){
    u.seenEnd[lv].push(sig);
    save();
  }
  return item;
}

// تصفير سجل الأسئلة الفريدة لوضع بلا نهاية
function resetEndHistory(lv){
  const u=U();dn(u);
  u.seenEnd[lv]=[];
  save();
  lvs(lv);
}

// توليد 10 أسئلة فريدة وغير مكررة داخل كل مرحلة
function mk(lv,st){
  rnd=seeded(lv*1000+st*7+13);
  const a=[];
  const seen=new Set();
  for(let i=0;i<10;i++){
    let item,sig,tries=0;
    do{
      item=gen(lv);
      sig=item[0]+'::'+item[1];
      tries++;
    }while(seen.has(sig)&&tries<50);
    seen.add(sig);
    a.push(item);
  }
  rnd=Math.random;
  return a;
}

// شاشة تسجيل الدخول
function login(){clearInterval(T);
const names=Object.keys(db.users);
frame(`<div class="card"><h1>🎬 Anime Subtitle Trainer</h1>
<p>درّب عينك على قراءة الترجمة العربية بسرعة، مع التأكد من فهم ما تقرأ.</p>
<label for="nm">اكتب أي اسم أو كلمة بسيطة</label>
<input id="nm" maxlength="24" placeholder="مثل: أحمد" autocomplete="off" onkeydown="if(event.key==='Enter')enter()">
<button style="width:100%" onclick="enter()">دخول</button>
<p class="mut">الاسم مجرد وسيلة للتعريف بك على هذا الجهاز وحفظ تقدمك، وليس حسابًا محميًا. لا نطلب بريدًا ولا هاتفًا ولا كلمة مرور.</p>
${names.length?`<p class="mut">أسماء محفوظة على هذا الجهاز:</p>${names.map(n=>`<button class="b2 sm chip" onclick="enter('${esc(n).replace(/'/g,'')}')">${esc(n)}</button>`).join('')}`:''}
${mem?'<p class="mut">تنبيه: المتصفح يمنع الحفظ، وسيُحفظ التقدم أثناء هذه الجلسة فقط.</p>':''}</div>`);}

function enter(n){n=(n||($('#nm')||{}).value||'').trim();if(!n)return $('#nm')&&$('#nm').focus();
if(!db.users[n])db.users[n]={done:LV.map(()=>0),end:{},seenEnd:{},sessions:[]};dn(db.users[n]);db.cur=n;save();home()}
function logout(){db.cur=null;save();login()}
function renameUI(){frame(`<div class="card"><h2>تغيير الاسم</h2><input id="nm" maxlength="24" value="${esc(db.cur)}" onkeydown="if(event.key==='Enter')rename()"><div class="row"><button onclick="rename()">حفظ الاسم</button><button class="b2" onclick="home()">إلغاء</button></div></div>`)}
function rename(){const n=$('#nm').value.trim();if(!n)return;if(n!==db.cur){if(db.users[n]&&!confirmed())return;db.users[n]=db.users[db.cur];delete db.users[db.cur];db.cur=n;save()}home()}
function confirmed(){const e=$('#nm');if(e.dataset.c)return true;e.dataset.c=1;e.insertAdjacentHTML('afterend','<p class="mut">هذا الاسم موجود. اضغط «حفظ الاسم» مرة أخرى لاستبدال بياناته.</p>');return false}

// الصفحة الرئيسية للمستويات
function home(){clearInterval(T);const u=U(),d=dn(u),cr=cur(u);
const unlockedEndless=ENDLV.filter(i=>i<=cr);
frame(`<div class="top"><div><h2>مرحبًا ${esc(db.cur)} 👋</h2><p class="mut">اختر مستوى وابدأ التدريب</p></div>
<div class="row" style="margin:0"><button class="b2 sm" onclick="prog()">تقدمي</button><button class="b2 sm" onclick="renameUI()">تغيير الاسم</button><button class="b2 sm" onclick="logout()">تسجيل الخروج</button></div></div>
${unlockedEndless.length?`<div class="card" style="padding:12px 16px"><div class="top"><span>♾ <b>وضع بلا نهاية متاح الآن:</b></span><div class="row" style="margin:0">${unlockedEndless.map(idx=>`<button class="sm" onclick="startE(${idx})">${LV[idx].n}</button>`).join('')}</div></div></div>`:''}
${LV.map((l,i)=>`<button class="lv" ${i>cr?'disabled':''} onclick="lvs(${i})"><b>${i+1}</b><span>${l.n}${i>cr?' 🔒':''}<small>${l.d} · ${l.w} كلمة/دقيقة · ${d[i]}/10 مراحل${ENDLV.includes(i)?(i<=cr?' · ♾ بلا نهاية متاح':' · ♾ يفتح بلا نهاية عند الوصول'):''}</small></span></button>`).join('')}
<p class="mut">يوجد 7 مستويات، وكل مستوى فيه 10 مراحل، وكل مرحلة تحتوي على 10 أسئلة. تُفتح المرحلة التالية عند الإجابة على 8 أسئلة صحيحة من 10 على الأقل. يتوفر وضع «بلا نهاية» (بأسئلة جديدة لا تتكرر أبدًا) في مستويي «متوسط» و«سرعة الأنمي».</p>`)}

// شاشة اختيار المراحل العشر داخل المستوى
function lvs(i){clearInterval(T);const u=U(),d=dn(u),l=LV[i],seenCnt=(u.seenEnd[i]||[]).length;
frame(`<div class="top"><div><h2>${l.n}</h2><p class="mut">${l.d}</p></div><button class="b2 sm" onclick="home()">رجوع</button></div>
<div class="card"><h2>المراحل (10 أسئلة لكل مرحلة · النجاح من 8)</h2><div class="sg">${Array.from({length:10},(_,k)=>{const s=k+1;return `<button class="b2 ${s<=d[i]?'dn':''}" ${s>d[i]+1?'disabled':''} onclick="start(${i},${s})">${s<=d[i]?'✓ ':''}${s}</button>`}).join('')}</div></div>
${ENDLV.includes(i)?`<button class="lv" onclick="startE(${i})"><b>♾</b><span>وضع بلا نهاية (بلا حدود)<small>أسئلة جديدة لا تتكرر أبدًا · أطول سلسلة: ${u.end[i]||0} · أسئلة فريدة: ${seenCnt}</small></span></button>
${seenCnt?`<div style="text-align:left"><button class="b2 sm" onclick="resetEndHistory(${i})">تصفير سجل الأسئلة الفريدة (${seenCnt})</button></div>`:''}`:''}`)}

// بدء مرحلة عادية أو وضع بلا نهاية
function start(lv,st){S={lv,st,items:mk(lv,st),i:0,ok:0,paused:false};item()}
function startE(lv){S={lv,st:0,end:1,items:[],i:0,ok:0,streak:0,best:0,paused:false};item()}

// شريط التقدم العلوي أثناء السؤال
function bar(){const l=LV[S.lv],seenCnt=(U().seenEnd[S.lv]||[]).length;return `<div class="top mut"><span>${l.n} · ${S.end?`بلا نهاية · سؤال ${S.i+1} · صحيحة ${S.ok} · أسئلة فريدة: ${seenCnt}`:`مرحلة ${S.st} · سؤال ${S.i+1} من 10`}</span><button class="b2 sm" onclick="lvs(${S.lv})">خروج ✕</button></div>`}

// تشغيل عرض سطر الترجمة
function play(lines,cb){clearInterval(T);let k=0,t=0,dur=0;
const fx=(S.end?1.1:1+0.03*(S.st-1))+0.02*Math.min(S.i,30),w=LV[S.lv].w*fx/60;
const set=()=>{const L=lines[k];dur=Math.max(1.4,L.trim().split(/\s+/).length/w);t=0;$('#txt').textContent=L;$('#bar').style.width='0'};
S.skip=()=>{clearInterval(T);cb()};set();
T=setInterval(()=>{if(S.paused)return;t+=.05;$('#bar').style.width=Math.min(100,t/dur*100)+'%';
if(t>=dur){k++;if(k>=lines.length){clearInterval(T);cb()}else set()}},50)}

// عرض السؤال الحالي
function item(){S.paused=false;if(S.end&&!S.items[S.i])S.items[S.i]=genUniqueEnd(S.lv);const it=S.items[S.i];
frame(`${bar()}<div class="stage" style="margin-top:12px"><span id="txt"></span></div><div class="pb"><i id="bar"></i></div>
<div class="row"><button class="b2" id="pz" onclick="pause()">⏸ إيقاف مؤقت</button><button class="b2" onclick="S.skip()">التالي ⏭</button><button class="b2" onclick="S.end?startE(S.lv):start(S.lv,S.st)">🔁 إعادة التدريب</button></div>`);
play(it[0].split('|'),ask)}

function pause(){S.paused=!S.paused;$('#pz').textContent=S.paused?'▶ متابعة':'⏸ إيقاف مؤقت'}

// طرح سؤال الاختيار من متعدد
function ask(){clearInterval(T);const it=S.items[S.i];
frame(`${bar()}<div class="card"><h2>${esc(it[1])}</h2>${it[2].map((o,j)=>`<button class="opt" onclick="pick(${j})">${esc(o)}</button>`).join('')}</div>`)}

function pick(j){const it=S.items[S.i];S.pick=j;if(j===it[3]){S.ok++;S.streak=(S.streak||0)+1;S.best=Math.max(S.best||0,S.streak)}else S.streak=0;fb()}

// شاشة التغذية الراجعة بعد كل إجابة
function fb(){const it=S.items[S.i],j=S.pick,good=j===it[3],last=!S.end&&S.i>=S.items.length-1;
frame(`${bar()}<div class="card"><h2>${esc(it[1])}</h2>
<div class="fb ${good?'ok':'no'}">${good?'✅ إجابة صحيحة، أحسنت!':`❌ إجابتك: «${esc(it[2][j])}»<br>الإجابة الصحيحة: <b>«${esc(it[2][it[3]])}»</b><br>السبب: الجواب مذكور في الجملة نفسها، وغالبًا فاتتك هذه الكلمة أثناء القراءة السريعة. ركّز على الفعل والفاعل أولًا.`}
<div class="s">${esc(it[0].split('|').join(' '))}</div></div>
<div class="row">${good?'':'<button class="b2" onclick="replay()">👁 أعد عرض الجملة</button>'}<button onclick="nextQ()">${last?'عرض النتيجة':'التالي'}</button>${S.end?'<button class="b2" onclick="done()">إنهاء الجولة</button>':''}</div>`)}

function replay(){S.paused=false;const it=S.items[S.i];
frame(`${bar()}<div class="stage" style="margin-top:12px"><span id="txt"></span></div><div class="pb"><i id="bar"></i></div><div class="row"><button class="b2" id="pz" onclick="pause()">⏸ إيقاف مؤقت</button><button class="b2" onclick="S.skip()">تخطي</button></div>`);
play(it[0].split('|'),fb)}

function nextQ(){S.i++;(!S.end&&S.i>=S.items.length)?done():item()}

// شاشة النتيجة النهائية (النجاح يتطلب 8 من 10 إجابات صحيحة على الأقل)
function done(){clearInterval(T);const u=U(),d=dn(u),lv=S.lv,n=S.end?S.i+1:S.items.length,acc=Math.round(S.ok/n*100),pass=!S.end&&S.ok>=8;
let up=false;if(pass&&S.st===d[lv]+1){d[lv]++;up=true}
if(S.end)u.end[lv]=Math.max(u.end[lv]||0,S.best||0);
const w=LV[lv].w;u.sessions.push({lv,st:S.st,ok:S.ok,n,w,t:Date.now(),e:S.end?1:0});save();
const nxtSt=!S.end&&S.st<10&&S.st<=d[lv],nxtLv=!S.end&&S.st===10&&d[lv]>=10&&lv<6;
frame(`<div class="card" style="text-align:center"><div class="big">${acc}%</div><h2>${S.end?'انتهت الجولة':pass?'ممتاز! 🎉':'محاولة جيدة، كرر المرحلة 💪'}</h2>
<p>أجبت عن ${S.ok} من ${n} إجابات صحيحة في «${LV[lv].n}»${S.end?'':` — المرحلة ${S.st}`}.</p>
<div class="grid"><div><b>${w}</b>كلمة/دقيقة</div><div><b>${acc}%</b>الفهم</div>${S.end?`<div><b>${S.best||0}</b>أطول سلسلة صحيحة</div>`:`<div><b>${Math.round(w*acc/100)}</b>سرعة فهم فعلية</div>`}</div>
<p>${up?(nxtLv?`🔓 أنهيت المستوى! فتحت «${LV[lv+1].n}»${ENDLV.includes(lv+1)?' ومعه وضع «بلا نهاية»':''}`:`🔓 فتحت المرحلة ${S.st+1}`):S.end?'جولة جديدة = أسئلة جديدة تمامًا لم تظهر لك من قبل.':pass?'نجحت في هذه المرحلة وحققت 8 إجابات صحيحة على الأقل.':'تحتاج 8 إجابات صحيحة على الأقل من أصل 10 للتقدم، فالفهم أهم من السرعة وحدها.'}</p></div>
<div class="row"><button class="b2" onclick="${S.end?`startE(${lv})`:`start(${lv},${S.st})`}">🔁 ${S.end?'جولة جديدة':'إعادة المرحلة'}</button>
${nxtSt?`<button onclick="start(${lv},${S.st+1})">المرحلة التالية</button>`:''}${nxtLv?`<button onclick="lvs(${lv+1})">المستوى التالي</button>`:''}
<button class="b2" onclick="lvs(${lv})">مراحل المستوى</button><button class="b2" onclick="home()">الرئيسية</button></div>`)}

// شاشة تقدم المستخدم والإحصائيات
function prog(){const u=U(),d=dn(u),s=u.sessions,tot=s.reduce((a,x)=>a+x.n,0),ok=s.reduce((a,x)=>a+x.ok,0),last=s.slice(-12);
frame(`<div class="top"><h2>تقدم ${esc(db.cur)}</h2><button class="b2 sm" onclick="home()">رجوع</button></div>
<div class="card"><div class="grid"><div><b>${cur(u)+1} / 7</b>أعلى مستوى مفتوح</div><div><b>${d.reduce((a,b)=>a+b,0)} / 70</b>مراحل مكتملة</div><div><b>${tot?Math.round(ok/tot*100):0}%</b>متوسط الفهم</div></div></div>
<div class="card"><h2>المستويات</h2>${LV.map((l,i)=>`<p class="mut">${l.n}: ${d[i]}/10 مراحل${u.end[i]?` · أطول سلسلة بلا نهاية ${u.end[i]}`:''}${(u.seenEnd[i]||[]).length?` · أسئلة فريدة ${(u.seenEnd[i]||[]).length}`:''}</p>`).join('')}</div>
<div class="card"><h2>آخر النتائج</h2>${last.length?`<div class="bars">${last.map(x=>`<i title="${Math.round(x.ok/x.n*100)}%" style="height:${Math.max(4,x.ok/x.n*100)}%"></i>`).join('')}</div>
${last.slice().reverse().map(x=>`<p class="mut">${new Date(x.t).toLocaleDateString('ar-EG')} · ${LV[x.lv].n} · ${x.e?'بلا نهاية':'مرحلة '+(x.st||1)} · ${x.ok}/${x.n}</p>`).join('')}`:'<p class="mut">لا توجد تدريبات بعد. ابدأ أول مرحلة الآن.</p>'}</div>`)}

db.cur&&db.users[db.cur]?(dn(U()),home()):login();