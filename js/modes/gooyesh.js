// نخ بده — «گویش‌گرد»: 24 local words of seven regions in three rounds of eight, with Nakhi and Naser Khosrow.
// A trial: no native speaker has checked the words yet, and the first page says so. Opened by js/extramodes.js.
nbExtra('gooyesh', K => {
K.NAME = 'گویش‌گرد';
const { h, bt, img, fa, mix, every, later, page, enter, back, load, head, go: btn } = K;
const CSS = `/* daylight, linen and postcards */
#p{color:#45241c;background:#ecd4aa url(assets/persian/gooyesh/linen.webp) 0 0/240px}#p:not(.nb-front){padding:calc(6px + env(safe-area-inset-top,0px)) 14px calc(12px + env(safe-area-inset-bottom,0px));gap:clamp(7px,1.5svh,14px)}
.tag:active{transform:translateY(2px)}
.trip h1{font-size:21px;line-height:1.1}
.route{display:flex;align-items:center;position:relative;justify-content:space-between;height:28px}.route::before{content:"";position:absolute;right:6px;left:6px;top:13px;border-top:3px dashed #b3672c}.route i{width:19px;height:19px;border-radius:50%;background:#f7e3bb;border:3px solid #b3672c;z-index:1;display:grid;place-items:center;font:900 12px/1 'Vazirmatn Var';color:#fff}.route .ok{background:#146342;border-color:#0d4a30}.route .no{background:#b4332a;border-color:#7d211f}.route .now{width:28px;height:28px;border:0;background:url(assets/persian/gooyesh/pin.webp) center/contain no-repeat}
.card{position:relative;flex:1;min-height:0;perspective:1100px;max-height:540px}.in{position:absolute;inset:0;transition:transform .55s cubic-bezier(.4,.1,.3,1.2);transform-style:preserve-3d}.flip .in{transform:rotateY(180deg)}.face{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;background:#fff9ea;border-radius:10px;box-shadow:0 2px 0 #c79a63,0 10px 22px #6b3b1455;padding:8px;display:flex;flex-direction:column;overflow:hidden}
.pic{flex:1;min-height:0;border-radius:5px;background:center 35%/cover;position:relative}.pic span{position:absolute;top:8px;right:8px;background:#073f40;color:#fff5de;font-weight:900;font-size:16px;border-radius:4px;padding:1px 12px;box-shadow:inset 0 0 0 1.5px #f0b94c}
.say{margin:-34px 12px 0;position:relative;background:#fff9ea;border:2.5px solid #8f2c3b;border-radius:20px;padding:4px 10px 8px;outline:1.5px dashed #c9787f;outline-offset:-7px}.say b{display:block;font-size:clamp(34px,11vw,50px);line-height:1.45;color:#8f2c3b}.say small{display:block;font-size:14px;font-weight:700;line-height:1.5}.say::before{content:"";position:absolute;top:-15px;right:44px;border:8px solid transparent;border-bottom-color:#8f2c3b;border-top:0;border-bottom-width:13px}
.back{transform:rotateY(180deg);background:#fff6dd;flex-direction:row;gap:10px;padding:14px 12px}.back .txt{flex:1;display:flex;flex-direction:column;justify-content:center;gap:2px;border-left:2px solid #d9b27a;padding-left:10px;min-width:0}.back .txt b{font-size:clamp(28px,9vw,40px);line-height:1.45;color:#8f2c3b}.back .txt em{font-style:normal;font-size:clamp(22px,7vw,30px);font-weight:900;line-height:1.5}.back .txt small{font-size:14px;font-weight:700}
.side{width:33%;display:flex;flex-direction:column;align-items:center;gap:14px}.stamp{width:100%;max-width:104px;aspect-ratio:.82;padding:6px;background:radial-gradient(circle at 5px 5px,#0000 3px,#fff 3.4px) -5px -5px/10px 10px;filter:drop-shadow(0 1px 1px #0005)}.stamp div{height:100%;background:center/cover;border:1.5px solid #a87a3f}.mark{border:3.5px double;border-radius:50%;width:86px;height:86px;display:grid;place-items:center;font-weight:900;font-size:16px;line-height:1.3;transform:rotate(-14deg);margin-top:-36px;background:#fff6ddcc}.side img{margin-top:auto;width:100%;max-width:120px}.mark.ok{color:#146342}.mark.no{color:#b4332a}
.fuse{height:14px;flex:none;position:relative;border-radius:7px;background:#b98a5533;box-shadow:inset 0 1px 3px #6b3b1455}.fuse i{position:absolute;inset:3px 0 3px auto;width:100%;border-radius:5px;background:repeating-linear-gradient(115deg,#d08a1e 0 6px,#ffd06a 6px 10px,#a9641a 10px 12px);transition:width 1s linear}.fuse.low i{background:repeating-linear-gradient(115deg,#842743 0 4px,#fff5de 4px 9px,#842743 9px 11px)}.fuse b{position:absolute;left:50%;top:-5px;transform:translateX(-50%);font-size:13px;line-height:20px;background:#fff9ea;border-radius:10px;padding:0 10px;border:1.5px solid #b3672c}.fuse.low b{color:#842743;border-color:#842743}
.tags{display:grid;grid-template-columns:1fr 1fr;gap:10px;flex:none}.tag{min-height:clamp(50px,8.6svh,68px);font-weight:900;font-size:19px;color:#4a2412;background:radial-gradient(circle at calc(100% - 15px) 50%,#8a5a2c 4px,#e8b65a 4.5px 7px,#0000 7.5px),linear-gradient(#fffaf0,#f6deae);border:2px solid #b3672c;border-radius:10px 26px 26px 10px;padding:0 28px 0 10px;box-shadow:0 4px 0 #a5672f}.tag.ok{background:#146342;color:#fff;border-color:#0d4a30;box-shadow:0 4px 0 #0b3c27}.tag.ok::after{content:" ✓"}.tag.no::after{content:" ✕"}.tag.no{background:#b4332a;color:#fff;border-color:#7d211f;box-shadow:0 4px 0 #581413;animation:sh .3s}.tag.dim{opacity:.5}
.slot{display:grid;flex:none}.slot .go{width:100%}.nb-hd+.card{margin-top:0}@keyframes sh{25%{transform:translateX(6px)}50%{transform:translateX(-6px)}75%{transform:translateX(4px)}}
.lead{font-size:16px;font-weight:700}
/* travel book */
.book{display:grid;grid-template-columns:1fr 1fr;gap:8px;grid-auto-rows:1fr}.book div{display:flex;align-items:center;gap:8px;text-align:right;background:#fff9ea;border:2px solid #d5a767;border-radius:10px;padding:4px 6px;min-height:0;min-width:0;line-height:1.45}.book i{width:clamp(42px,15vw,62px);height:min(84%,84px);flex:none;border-radius:5px;background:center/cover;box-shadow:0 0 0 2px #fff,0 0 0 3.5px var(--c);display:grid;place-items:end;font:900 14px/18px 'Vazirmatn Var';color:#fff}.book i::after{content:attr(data-m);background:var(--c);width:18px;height:18px;text-align:center;border-radius:5px 0 3px 0}.book b{font-size:17px;display:block;color:#8f2c3b;white-space:nowrap}.book small{font-size:13px;font-weight:700;display:block}
.sum{display:flex;align-items:center;gap:12px;text-align:right;flex:none}.sum img{height:clamp(84px,14svh,120px)}.sum b{font-size:26px;line-height:1.4;display:block;color:#8f2c3b}.duo{display:grid;grid-template-columns:1.5fr 1fr;gap:10px;flex:none}

@media(max-height:700px){.side img{display:none}}@media(max-height:600px){.say b{font-size:31px;line-height:1.35}.say{padding:1px 8px 5px;margin-top:-28px}.tag{font-size:17px}.back{padding:10px}.stamp{max-width:78px}.mark{width:76px;height:76px;font-size:14px}.book div{padding:2px 5px}}
@media(max-height:600px){.sum img{height:64px!important}.book div{line-height:1.28!important}.book b{font-size:16px!important}}@media(max-width:375px){.book i{width:36px}.book div{gap:6px;padding-inline:4px}.book span{min-width:0}.tag{font-size:16px;padding-inline:24px 5px}}@media(max-height:650px){.book div{line-height:1.24!important}.book{gap:6px}}
`;

const PIC={kazerun:'assets/persian/gooyesh/kazerun.webp',dashtestan:'assets/persian/gooyesh/dashtestan.webp',shiraz:'assets/persian/gooyesh/shiraz.webp',isfahan:'assets/persian/gooyesh/isfahan.webp',mashhad:'assets/persian/gooyesh/mashhad.webp',bushehr:'assets/persian/gooyesh/bushehr.webp',kerman:'assets/persian/gooyesh/kerman.webp'},NAKHI='assets/persian/characters/nakhi-b-front.webp';
K.pal=t=>h('div','pal',img('assets/persian/gooyesh/naser-khosrow.webp','','ناصرخسرو'),h('div','',h('b','','ناصرخسرو'),t));
K.tip='توی هر شهر گوشت به حرف مردم باشه؛ سوغات خوب، واژه‌ست.';
K.HELP=['این سفر ۲۴ واژهٔ آزمایشی از ۷ منطقه داره که هنوز در انتظار بازبینی محلیه.','هر بار یک کارت‌پستال از یک شهر می‌رسه، با یک کلمهٔ محلی.','معنیش رو از چهار برچسب پیدا کن؛ گاهی هم معنی رو می‌دیم و کلمه رو می‌خوایم.','نخِ زیر کارت ۱۵ ثانیه وقته؛ کوتاه می‌شه تا تموم شه.','هر جواب درست ۱۰ امتیاز؛ هر سه‌تا درستِ پشت‌هم، ۵ امتیاز بیشتر.','لهجه یعنی فرق تلفظ؛ گویش، واژه و دستور خودش رو هم داره؛ زبان جداست. اینجا فقط واژهٔ محلی می‌پرسیم.'];
// word, place, meaning, picture, near but wrong meanings. Sources: report CL-0244. A native speaker has not checked them yet.
const WORDS=[["کاکو", "شیراز", "برادر", "shiraz", ["عمو", "دایی", "پسرعمو"]], ["چغک", "مشهد", "گنجشک", "mashhad", ["کلاغ", "کبوتر", "جوجه"]], ["کلپاسه", "مشهد", "مارمولک", "mashhad", ["لاک‌پشت", "قورباغه", "ملخ"]], ["مادی", "اصفهان", "نهر آب", "isfahan", ["پل", "کوچه", "باغ"]], ["تَش", "بوشهر", "آتش", "bushehr", ["دود", "باد", "خاک"]], ["پَسین", "کرمان", "عصر", "kerman", ["صبح", "ظهر", "نیمه‌شب"]], ["بُوا", "بوشهر", "پدر", "bushehr", ["عمو", "دایی", "پدربزرگ"]], ["دِی", "بوشهر", "مادر", "bushehr", ["خاله", "عمه", "مادربزرگ"]], ["کُکا", "بوشهر", "برادر", "bushehr", ["عمو", "دایی", "شوهر"]], ["هیمه", "شیراز", "هیزم", "shiraz", ["زغال", "خاکستر", "دود"]], ["سِد", "شیراز", "نردبان", "shiraz", ["دیوار", "پنجره", "ناودان"]], ["خُرمو", "شیراز", "خرما", "shiraz", ["انجیر", "زیتون", "کشمش"]], ["سَوزی", "شیراز", "سبزی", "shiraz", ["میوه", "نان", "برنج"]], ["بَلگ", "کازرون", "برگ", "kazerun", ["شاخه", "ریشه", "شکوفه"]], ["خُردو", "مشهد", "خیلی کوچک", "mashhad", ["خیلی بلند", "خیلی سنگین", "خیلی دور"]], ["کُل", "دشتستان", "کوتاه", "dashtestan", ["بلند", "فراخ", "باریک"]], ["بیلو", "کرمان", "بیلچه", "kerman", ["داس", "کلنگ", "شن‌کش"]], ["اُو", "کرمان", "آب", "kerman", ["شیر", "چای", "دوغ"]], ["قوتو", "کرمان", "پودر مغزها", "kerman", ["نان خرما", "شربت گل", "آش جو"]], ["زُرنو", "کازرون", "گرداب", "kazerun", ["باران", "موج", "چشمه"]], ["تَهل", "کازرون", "تلخ", "kazerun", ["شیرین", "ترش", "شور"]], ["کِربیت", "کازرون", "کبریت", "kazerun", ["شمع", "فانوس", "چراغ"]], ["پَنگ", "دشتستان", "خوشهٔ خرما", "dashtestan", ["برگ نخل", "هستهٔ خرما", "شیرهٔ خرما"]], ["بُرم", "دشتستان", "ابرو", "dashtestan", ["چشم", "مژه", "گونه"]]];
// kept out of the round until a solid source or a native speaker confirms word, meaning and place
const UNSURE=[['پلخمون','مشهد','معنی محل اختلاف'],['کُم','شیراز','شکم'],['گَپ','جنوب','بزرگ']];
// منابع بازبینی نمونه، نگارش آوایی پیشنهادی است و نیاز به تأیید محلی دارد.
// https://wikijoo.ir/index.php/شیرازی
// https://wikijoo.ir/index.php/مشهدی
// https://wikijoo.ir/index.php/کرمانی
// https://wikijoo.ir/index.php/کازرونی
// https://wikijoo.ir/index.php/دشتستانی
// https://dl.daneshchi.ir/file/chap-school/Kerman-10_Daneshchi.iR.pdf#page=79
const LN=8,T=15,bg=(e,c)=>{e.style.backgroundImage=`url(${PIC[c]})`;return e;};let L;
function entry(){K.paused=false;K.front({art:'assets/persian/gooyesh/cover.webp',alt:'نخی و ناصرخسرو',say:'معنی واژه‌های محلی رو پیدا کن.',ask:'بزن بریم ایران‌گردی!'},btn('',start,'راه می‌افتم'));}
let remaining=[],prevCity='';
function itinerary(){
 if(!remaining.length){
 const groups=new Map();for(const x of mix(WORDS)){if(!groups.has(x[1]))groups.set(x[1],[]);groups.get(x[1]).push(x)}
 const rounds=[[],[],[]];let offset=0;
 for(const list of groups.values())for(const item of list)rounds[(offset++)%3].push(item);
 let last=prevCity;
 for(const round of mix(rounds)){
 while(round.length){
 const options=mix(round).filter(x=>x[1]!==last), weight=x=>round.filter(y=>x[1]===y[1]).length;
 const next=options.sort((a,b)=>weight(b)-weight(a))[0];
 remaining.push(next);round.splice(round.indexOf(next),1);last=next[1]
 }}}
 const q=remaining.splice(0,LN);prevCity=q.at(-1)[1];return q
}
function start(){enter();L={q:itinerary(),i:0,pts:0,run:0,log:[]};load([...new Set(L.q.map(x=>PIC[x[3]]))]);ask();}
const route=()=>h('div','route',L.q.map((_,i)=>i<L.log.length?h('i',L.log[i]?'ok':'no',L.log[i]?'✓':'✕'):h('i',i===L.i?'now':'')));
function ask(){K.paused=false;const[w,c,m,p,near]=L.q[L.i],rev=L.i%3===2,good=rev?w:m,k=rev?0:2,others=rev?mix([...new Set(WORDS.filter(x=>x[2]!==m).map(x=>x[0]))]).slice(0,3):near;let left=T,over=false;
 const num=h('b','',fa(T)),bar=h('i'),fuse=h('div','fuse',bar,num),mark=h('div','mark'),top=route(),back2=h('div','face back',h('div','txt',h('small','',`توی ${c} می‌گن`),h('b','',w),h('small','','یعنی'),h('em','',m)),h('div','side',h('div','stamp',bg(h('div'),p)),mark,img(NAKHI)));
 const card=h('div','card',h('div','in',h('div','face',bg(h('div','pic',h('span','',c)),p),h('div','say',h('small','',rev?`توی ${c} به این چی می‌گن؟`:`توی ${c} می‌گن…`),h('b','',rev?m:w),!rev&&h('small','','یعنی چی؟'))),back2));back2.setAttribute('aria-hidden','true');
 const go=btn('',()=>{L.i++;L.i<LN?ask():result();},L.i+1<LN?'واژهٔ بعدی':'دفتر سفرم');const slot=h('div','slot',go);go.style.visibility='hidden';
 const end=b=>{if(over)return;over=true;const ok=!!b&&b.textContent===good;L.run=ok?L.run+1:0;const plus=ok?10+(L.run%3===0?5:0):0;L.pts+=plus;L.log.push(ok);for(const x of O.children){x.onclick=null;x.classList.add(x.textContent===good?'ok':x===b?'no':'dim');}mark.classList.add(ok?'ok':'no');mark.append(ok?'✓ درست':b?'✕ این نبود':'✕ وقت رفت',h('br'),ok?'+'+fa(plus):'۰');bar.style.width=bar.getBoundingClientRect().width+'px';bar.style.transition='none';top.replaceWith(route());later(()=>{card.classList.add('flip');back2.removeAttribute('aria-hidden');},350);go.style.visibility='';};
 const O=h('div','tags',mix([good,...others]).map(t=>{const b=bt('tag',()=>end(b),t);return b;}));
 page('',head('trip',h('div','',h('h1','',K.NAME),top)),card,fuse,O,slot);
 every(()=>{if(over||K.paused)return;left--;num.textContent=fa(left);bar.style.width=left/T*100+'%';fuse.classList.toggle('low',left<=5);if(left<=0)end(null);},1000);}
function result(){const n=L.log.filter(Boolean).length;page('',head('','دفتر سفر'),h('div','sum',img(NAKHI,'','نخی'),h('div','',h('b','',`${fa(L.pts)} امتیاز`),h('span','lead',`${fa(n)} تا از ${fa(LN)} کلمه رو گرفتی.`))),K.pal(n>=6?'این‌همه راه رفتی و حرف هر شهر رو فهمیدی!':n>=3?'نصف راه رو اومدی؛ بقیه‌ش هم دیدنیه.':'سفر اول همینه. کوله‌ت رو ببند، دوباره بریم.'),h('div','book fill',L.q.map((q,i)=>{const d=h('div','',Object.assign(bg(h('i'),q[3])),h('span','',h('b','',q[0]),h('small','',q[2]),h('small','',q[1])));d.style.setProperty('--c',L.log[i]?'#146342':'#b4332a');d.firstChild.dataset.m=L.log[i]?'✓':'✕';return d;})),h('div','duo',btn('',start,'یه سفر دیگه'),btn('cream',back,'بازگشت')));}
return { css: CSS, entry };
});
