const $ = id => document.getElementById(id);
const storageKey = 'echo-station-ea017-v1';
const clues = [
  ['带壳上的铅笔字', '正面写着「给妈妈」，背面写着「去接妈妈」。两行字的末笔都有个向左的小钩。'],
  ['播音员的值班簿', '1998 年，九岁的许禾用桥头公话找妈妈。2023 年，许禾借同一部公话给走失的母亲留了一句话。'],
  ['两段带头', '女孩开口前响了两声校铃。女人说话前，站里在试播末班地铁的换乘提示。两段话都从一段空白带头开始。']
];
const fresh = () => ({page:'intro', seen:[], end:'', started:false});
let state = fresh();
try {
  const data = JSON.parse(localStorage.getItem(storageKey));
  if(data && ['intro','voices','desk','clue0','clue1','clue2','judge','retry','reveal','ending'].includes(data.page) && Array.isArray(data.seen)){
    state = {...fresh(), ...data, seen:[...new Set(data.seen.filter(i=>[0,1,2].includes(i)))]};
  }
} catch {}
function save(){try{localStorage.setItem(storageKey,JSON.stringify(state))}catch{}}
function updateCover(){
  $('start').querySelector('strong').textContent=state.started?'继续读档':'调取档案';
  $('count').textContent=String(state.seen.length).padStart(2,'0');
}
function go(where){state.page=where;state.started=true;save();render()}
function showCover(){$('reader').hidden=true;$('cover').hidden=false;updateCover();$('start').focus()}
function inspect(i){if(!state.seen.includes(i))state.seen.push(i);go('clue'+i)}
function ending(name){state.end=name;go('ending')}
function render(){
  $('cover').hidden=true;$('reader').hidden=false;updateCover();
  const p=state.page;
  let stage='01　/　04',tag='SIDE A　·　接收',title='',paras=[],choices=[];
  const next=(label,dest)=>choices.push([label,()=>go(dest)]);
  switch(p){
    case 'intro':
      title='一盒没填完的磁带';
      paras=['桥头站拆到广播室的时候，有人从抽屉后面摸出了这盒带子。跟带子一起送到你桌上的，还有一本沾了茶渍的值班簿。','你负责给车站留下的声音编目。上一任编目员已经填了半张卡。「来电号码」一栏只有一个号，是候车厅那部绿色公用电话。「通话双方」一栏空着。','把带子推进机器，里面传来一声很轻的吸鼻子。'];
      next('按下播放键','voices');break;
    case 'voices':
      title='「妈，我到桥头了。」';
      paras=['女孩像是刚跑过一段路。「我就在有钟的地方。你能来接我吗？我鞋带散了。」','咔哒。','一个女人的声音接进来。「你别动，我去接你。认得那个钟吧？听话，就在钟底下等我。」','女孩没再出声。轮轴继续转。你低头看编目卡，铅笔尖已经落在了「双方」的方框里。'];
      next('先看看手边的东西','desk');break;
    case 'desk':
      stage='02　/　04';tag='SIDE B　·　核对';title='广播室的旧物';
      paras=['你把铅笔搁回桌面。带壳上贴过两层纸，值班簿里夹着一张对折的登记页。'];
      ['把带壳翻过来','展开值班登记页','倒带，听开口前的几秒'].forEach((s,i)=>choices.push([(state.seen.includes(i)?'✓　':'')+s,()=>inspect(i)]));
      if(state.seen.length>=2)next('填写编目卡','judge');
      else paras.push('编目卡背面印着一条规矩：至少核对两件原始材料。');
      next('重读两段留声','voices');break;
    case 'clue0':case 'clue1':case 'clue2':{
      const i=Number(p.slice(-1));stage='02　/　04';tag='EXAMINE　·　物证';title=clues[i][0];
      paras=[
        ['第一张纸上是歪歪扭扭的三个字，「给妈妈」。妈字的最后一横拐了个弯，差点戳破纸。','你翻过盒子。背面用圆珠笔写了四个字，「去接妈妈」。最后那一笔又拐了回来，只是这回写得很顺手。'],
        ['1998 年 6 月 1 日。「许禾，九岁。桥头公话转广播室。替她播过了，母亲十六点来领。孩子吃了我半块桃酥。」','隔着许多空页，最后一条记在 2023 年 6 月 1 日。「许禾又来了，拿来一张她母亲今天出门时的照片。要借候车厅那部电话，给老太太录一句。她说她妈认得那个钟。」'],
        ['你退回女孩第一次吸鼻子之前。两声校铃，远处有辆自行车按着铃一路过去。带头的沙沙声停了，她才开口。','再听女人那段。也是先有一小截带头，然后有个声音在她背后说「本站可换乘地铁四号线」。你把进度退回去，又听了一遍那声「咔哒」。']
      ][i];
      next('收进手册，回到桌前','desk');break}
    case 'judge':case 'retry':
      stage='03　/　04';tag='INDEX CARD　·　编目';title='「通话双方」该填谁？';
      paras=p==='retry'?[state.mistake==='mother'?'如果后半段是母亲在回答女孩，那带壳背面的「去接妈妈」是谁写给谁的？':'两条登记都有同一个名字。再看看，哪一年她还是个孩子？']:['你又读了一遍卡上的「双方」。这两个字是表格上本来就印着的。'];
      for(const [s,k] of [['母亲和走散的女儿','mother'],['两个叫许禾的乘客','names'],['许禾，一个人的两次来电','right']])choices.push([s,()=>{state.mistake=k;go(k==='right'?'reveal':'retry')}]);
      next('回桌前查证','desk');break;
    case 'reveal':
      stage='04　/　04';tag='MASTER TAPE　·　归档';title='接电话的人，一直没出声。';
      paras=['你划掉了「双方」，在旁边添上「留言人」。','九岁的许禾在钟下等妈妈。二十五年后，妈妈出门买盐，一上午没回来。许禾跑到广播室，隔着候车厅那部电话，又录了一次。这回，等在钟下的人换了。','你把这句话重新念了一遍。「你别动，我去接你。」刚才听见的那个答应去接孩子的妈妈，原来是被你放进这段沉默里的。','值班簿封底还夹着一张领物条。「人找着了。磁带先存在您这儿。我妈还想来听。许禾。」'];
      choices.push(['按年份分作两条记录',()=>ending('分录')],['保留原带，注明两次日期',()=>ending('合卷')]);break;
    case 'ending':
      stage='04　/　04';tag='FILE CLOSED　·　已归档';title=state.end==='分录'?'两张卡，一只纸套':'钟底下见';
      paras=state.end==='分录'?['你在两张编目卡上分别写好年份。想了想，又在每张卡的背面写上另一张的编号。','两张卡装进同一只纸套。隔着薄薄的一层纸，小姑娘还在问鞋带怎么办，许禾已经在来接她妈妈的路上。']:['你没有剪开磁带。在那声咔哒的位置，你给数字副本添了个标记：「此处相隔二十五年。」','你把带子倒回开头。下一次许禾带妈妈来的时候，只要按一下，就能听见那个鞋带散了的小姑娘。'];
      next('回看另一种归档方式','reveal');
      choices.push(['从头再读',()=>{state=fresh();go('intro')}]);break;
  }
  $('step').textContent=stage;
  const article=$('page');article.replaceChildren();
  function add(type,value,cls){const el=document.createElement(type);el.textContent=value;if(cls)el.className=cls;article.append(el);return el}
  add('div',tag,'eyebrow');add('h2',title);paras.forEach(s=>add('p',s));const row=add('div','','choices');
  for(const [label,action] of choices){const btn=document.createElement('button');btn.textContent=label;const arrow=document.createElement('span');arrow.textContent='→';btn.append(arrow);btn.onclick=action;row.append(btn)}
  article.focus({preventScroll:true});window.scrollTo(0,0);
}
$('start').onclick=()=>go(state.page);
$('home').onclick=showCover;
$('manual').onclick=()=>{
  const notes=$('notes');notes.replaceChildren();
  if(!state.seen.length)notes.textContent='手册还是空的。核对过的原始材料会记在这里。';
  state.seen.forEach(i=>{const name=document.createElement('strong');name.textContent=clues[i][0];const body=document.createElement('p');body.textContent=clues[i][1];notes.append(name,body)});
  $('book').showModal();
};
$('close').onclick=()=>$('book').close();
let audio;
$('sound').onclick=async()=>{
  if(!audio){const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio){$('sound').textContent='环境音不可用';return}audio=new Audio();const buffer=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate);const samples=buffer.getChannelData(0);for(let i=0;i<samples.length;i++)samples[i]=(Math.random()*2-1)*.035;const noise=audio.createBufferSource();noise.buffer=buffer;noise.loop=true;const filter=audio.createBiquadFilter();filter.frequency.value=950;noise.connect(filter).connect(audio.destination);noise.start()}
  const on=$('sound').getAttribute('aria-pressed')==='false';if(on)await audio.resume();else await audio.suspend();$('sound').setAttribute('aria-pressed',String(on));$('sound').textContent='◖))　环境音'+(on?'开':'关');
};
for(let i=0;i<196;i++){const n=document.createElement('i');n.style.height=(2+Math.abs(Math.sin(i*1.72)*Math.cos(i*.74))*(6+19*Math.pow(Math.sin(i*.11),4)))+'px';document.querySelector('.wave').append(n)}
updateCover();
