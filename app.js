'use strict';

// 训练数据与中文指导为本地；真人演示只在选中该模式时请求原出处。
const sources = {
  strength: 'https://www.nhs.uk/live-well/exercise/strength-exercises/',
  lower: 'https://www.nth.nhs.uk/resources/lower-limb-exercise-and-education/',
  knee: 'https://www.cuh.nhs.uk/patient-information/early-knee-exercises/',
  shoulder: 'https://www.cuh.nhs.uk/patient-information/shoulder-strengthening-exercises/',
  chair: 'https://www.nth.nhs.uk/resources/chair-exercises/',
  heelSlide: 'https://www.csp.org.uk/conditions/back-pain/video-exercises-back-pain',
  hamCurl: 'https://www.orthoinfo.org/bodypart/kneelower-leg/knee-conditioning-program/',
  balance: 'https://www.nhs.uk/live-well/exercise/balance-exercises/'
};
const exercises = {
  sit: {
    name:'椅子坐站', muscle:'大腿前侧 · 臀部', gear:'徒手', reps:'8–12次', unit:'次', kind:'reps', max:60, source:sources.strength,
    cues:[
      ['准备','选择稳固、不带轮的稍高椅子，靠墙放置。双脚平放、与髋同宽。初期可用双手轻扶椅子。'],
      ['站起','身体略从髋部前倾，用全脚掌踩地站起，目光朝前，颈腰保持自然。'],
      ['坐下','臀部缓慢向后坐，膝盖与脚尖方向一致，控制下降，不直接跌坐。'],
      ['注意','先徒手，从舒适的浅幅度开始，坐下时不要跌坐。']
    ]
  },
  bridge: {
    name:'徒手臀桥', muscle:'臀部 · 大腿后侧', gear:'徒手', reps:'8–12次', unit:'次', kind:'reps', max:60, source:sources.lower,
    optional:'可选', warn:'以小幅度抬臀为主，头颈始终有支撑；上下垫子不方便时可跳过。',
    cues:[
      ['准备','仰卧屈膝，双脚与髋同宽踩稳，头颈有合适支撑，双臂自然放在身体两侧。'],
      ['抬起','呼气，通过臀部发力缓慢抬起骨盆，抬至舒适范围即可，不追求高度。'],
      ['下放','缓慢将骨盆放回原位，保持正常呼吸，感受臀部控制。'],
      ['注意','不要用腰部过度反弓或把重量压到颈部；全程慢速控制。']
    ]
  },
  wall: {
    name:'靠墙俯卧撑', muscle:'胸部 · 手臂', gear:'徒手', reps:'8–12次', unit:'次', kind:'reps', max:60, source:sources.strength,
    cues:[
      ['准备','双手在胸至肩部的舒适高度撑墙，双脚站稳，保持身体呈自然直线。'],
      ['下放','手肘缓慢弯曲，胸部靠近墙面，臀部不得单独向后移。'],
      ['推起','呼气，用手掌推墙恢复起始位置，颈部保持放松。'],
      ['注意','不探头、不塌腰、不耸肩；距离墙面越近越容易。']
    ]
  },
  curl: {
    name:'坐姿哑铃弯举', muscle:'肱二头肌', gear:'0.5–1 kg / 只', reps:'10–12次', unit:'kg', kind:'weight', max:20, source:sources.strength,
    cues:[
      ['准备','坐在稳固椅子上，背部轻靠椅背，双脚踩地，双手各持轻哑铃。'],
      ['弯举','上臂靠近身体，掌心向上或采用舒服的中立握姿，呼气、缓慢屈肘。'],
      ['下放','缓慢伸肘回到舒适的起始位置，手腕稳定，不需要完全锁死肘部。'],
      ['注意','先从单只 0.5–1 kg 起步。避免耸肩、抬肘和身体后仰。']
    ]
  },
  calf: {
    name:'扶椅提踵', muscle:'小腿 · 踝关节', gear:'徒手', reps:'12–15次', unit:'次', kind:'reps', max:60, source:sources.strength,
    cues:[
      ['准备','面向稳固椅背或台面，双手轻扶，双脚与髋同宽。'],
      ['抬起','缓慢抬起脚跟，前脚掌踩稳，膝盖保持自然伸展。'],
      ['下放','控制脚跟慢慢回到地面，过程中身体直立。'],
      ['注意','不晃动或弹震，全程保留支撑，暂时不持哑铃。']
    ]
  },
  hip: {
    name:'扶椅侧抬腿', muscle:'臀中肌 · 髋部', gear:'徒手', reps:'每侧10–12次', unit:'次', kind:'reps', max:60, source:sources.strength, perSide:true,
    cues:[
      ['准备','站在稳固椅子旁，一手或双手扶稳，膝盖微微放松。'],
      ['抬起','在身体保持直立的情况下，一侧腿缓慢向外抬起，脚尖大致朝前。'],
      ['回程','控制腿回到起始位置，左右交替。'],
      ['注意','不要侧弯腰部、转动骨盆或追求抬腿高度；髋膝不适时缩小幅度。']
    ]
  },
  knee: {
    name:'坐姿伸膝', muscle:'股四头肌', gear:'徒手', reps:'每侧10–12次', unit:'次', kind:'reps', max:60, source:sources.knee, perSide:true,
    cues:[
      ['准备','坐在稳固椅子上，背部有支撑，双脚自然着地。'],
      ['伸膝','缓慢抬起一侧小腿，在舒适范围内伸膝，不强行伸直或锁死。'],
      ['下放','慢慢还原，左右腿轮流训练。保持大腿稳定、身体不后仰。'],
      ['注意','初期不在脚踝加重，保持大腿稳定，不强行伸直。']
    ]
  },
  row: {
    name:'坐姿弹力带划船', muscle:'上背部 · 肩胛', gear:'轻阻力弹力带', reps:'10–12次', unit:'次', kind:'reps', max:60, source:sources.chair,
    warn:'弹力带必须固定牢靠，选择能稳定完成动作的轻阻力。',
    cues:[
      ['准备','坐在稳固椅子上，弹力带在胸部附近的高度可靠固定。双脚踩地，背部保持自然。'],
      ['拉动','肩膀放松，呼气，将双肘缓慢拉向身体两侧，肩胛轻轻靠拢。'],
      ['回程','保持躯干不动，控制手臂向前伸展并放松肩胛。'],
      ['注意','轻阻力即可。不耸肩、不后仰、不猛拉。']
    ]
  },
  press: {
    name:'仰卧哑铃卧推', muscle:'胸部 · 肱三头肌', gear:'0.5–1 kg / 只起步', reps:'8–12次', unit:'kg', kind:'weight', max:20, source:'https://www.mayoclinic.org/healthy-lifestyle/fitness/multimedia/chest-press/vid-20084677',
    warn:'从每只 0.5–1 kg 起步，保持头颈支撑；上下垫子不方便或推举不适时，改为靠墙俯卧撑。',
    cues:[
      ['准备','仰卧屈膝，头颈保持舒适支撑；双手持极轻哑铃，掌心相对，手腕自然。'],
      ['推起','呼气，从上臂靠近地面的位置缓慢向上推，动作保持舒适。'],
      ['下放','慢慢屈肘，控制哑铃回到起始位置，上臂与躯干保持自然夹角。'],
      ['注意','不抬头、不拱腰、不过度外展肘部；哑铃不要从头顶拿取或放下。']
    ]
  },
  hamCurl: {
    name:'扶椅站姿腿弯举', muscle:'腘绳肌 · 大腿后侧', gear:'徒手', reps:'每侧10–12次', unit:'次', kind:'reps', max:60, source:sources.hamCurl, perSide:true,
    cues:[
      ['准备','面对靠墙放稳的椅背，双手扶稳，双脚与髋同宽，颈腰自然。'],
      ['弯举','保持大腿靠近且基本不动，缓慢屈膝，将一侧脚跟向臀部方向抬起，到舒适幅度即停。'],
      ['回程','慢慢下放至双脚站稳。完成一侧后再换另一侧；用大腿后侧控制。'],
      ['注意','不甩腿、不挺腰、不把大腿抬向后方。暂不加脚踝负重。']
    ]
  },
  heelSlide: {
    name:'仰卧交替脚跟滑动', muscle:'核心稳定 · 腹部深层肌群', gear:'徒手', reps:'每侧6–10次', unit:'次', kind:'reps', max:60, source:sources.heelSlide, perSide:true,
    warn:'脚跟全程贴地，从短幅度开始。若无法安全上下垫子，先做坐姿轻收腹准备练习。',
    cues:[
      ['准备','仰卧屈膝，双脚踩稳，头颈舒适支撑，腰背保持自然。轻收腹部，保持正常呼吸。'],
      ['滑出','呼气，一侧脚跟贴地向远处缓慢滑出；另一只脚保持不动，膝盖朝上。'],
      ['滑回','吸气，控制脚跟滑回屈膝起始位置，然后换另一侧。每侧交替完成。'],
      ['注意','骨盆和腰背尽量保持稳定，不抬头、不憋气、不强行压腰或把腿伸直。只滑到能够稳定控制的范围。']
    ]
  },
  balance: {
    name:'扶椅单腿站立', muscle:'平衡 · 下肢稳定', gear:'徒手', sets:'2–3轮', reps:'每侧5–10秒', unit:'秒', kind:'seconds', max:120, source:sources.balance, perSide:true,
    cues:[
      ['准备','面对或侧对稳固椅背，双手扶稳，目视前方。'],
      ['站立','慢慢将一只脚稍微离地，支撑腿保持自然、骨盆不倾斜。'],
      ['还原','保持到舒适时长后放下脚，换另一侧。'],
      ['注意','示范使用台面作为支撑，实际练习仍双手扶稳椅背；不闭眼、不松手、不追求抬腿高度。']
    ]
  }
};
// 真实动作媒体来自公开原始教学页面。只引用远程公开播放器/视频，不复制媒体文件。
const physio = (path, id, note = '', clip = null) => ({
  type:'video', url:'https://media.physitrack.com/exercises/'+id+'/en/video_1280x720.mp4',
  source:path, credit:'Physitrack', note, clip
});
const spinal = (name, note = '', clip = null) => ({
  type:'video', url:'https://www.spinalinterventions.com/home-exercises/videos/'+name+'.mp4',
  source:'https://www.spinalinterventions.com/patient-information/home-based-physical-therapy/',
  credit:'Spinal Interventions', note, clip
});
const demonstrations = {
  sit:[
    spinal('chair-sit-to-stand','如有不适，缩小坐站幅度，并使用较高稳固的椅子；必要时用手扶稳。',[0.2,8.1])
  ],
  bridge:[
    spinal('glute-bridge','用臀部发力，保持腰背自然，避免过度挺腰。',[0.2,10.05])
  ],
  wall:[
    physio('https://us.physitrack.com/home-exercise-video/wall-push-up-v1','060c9bae-9039-4784-a21e-4e9b23d68971','保持头颈自然，不探头，距离墙面较近更容易。',[3,17.3])
  ],
  curl:[
    physio('https://na.physitrack.com/home-exercise-video/bicep-curl','4e50f1f7-db3d-4b38-a880-7068309dca38','本计划使用有靠背的稳固椅子及每只 0.5–1 kg 哑铃，不照搬示范重量。',[0.25,10.25])
  ],
  calf:[
    physio('https://ca.physitrack.com/home-exercise-video/heel-raise-active-assisted-bilateral','b60a48a4-e326-4b62-b4a5-31eb08fe5025','可扶稳固台面或椅背，双脚同时提踵。',[15,27.4])
  ],
  hip:[
    physio('https://us.physitrack.com/home-exercise-video/standing-hip-abduction-with-support','f97d44b8-54a2-477a-b095-bd12772a6b30','即使视频使用台面，也可以扶稳固椅背；不追求高度。',[0.25,9.35])
  ],
  knee:[
    physio('https://na.physitrack.com/home-exercise-video/seated-knee-extension-%2528active%2529','ef1c8d99-6ed7-44db-8dcd-21517719a7e1','只做徒手伸膝，在舒适范围内，不强求完全伸直。',[24.4,31.2])
  ],
  row:[
    physio('https://na.physitrack.com/home-exercise-video/seated-exercise-band-row','d199c081-cca9-47d5-a38f-53eecfe4980a','弹力带固定牢靠，只使用轻阻力，肘部沿身体两侧拉动。',[1.8,18.15])
  ],
  press:[
    physio('https://na.physitrack.com/home-exercise-video/dumbbell-floor-press','9f917fc3-cdb5-4a6b-9ed2-6e62b4271415','女性侧面全身演示：屈膝、双脚踩稳，双手同步推起和下放。练习采用掌心相对的舒适握姿，使用极轻哑铃。',[0.2,8.8])
  ],
  hamCurl:[
    physio('https://us.physitrack.com/home-exercise-video/active-knee-flexion-in-standing-with-support','6ebbac11-80b9-4875-8f33-9ebf1b0e6361','女性全身侧面扶椅，完整屈膝、停顿、还原；另一侧同样练习。',[1.1,11.95])
  ],
  heelSlide:[
    physio('https://us.physitrack.com/home-exercise-video/supine-heel-slides---movement-control','dd7b9bef-40cc-45ee-a7a7-0b6552605a41','女性斜侧全身镜头，脚跟完整滑出、停顿及滑回；视频示范单侧，实际左右交替。',[12.4,23.5])
  ],
  balance:[
    physio('https://us.physitrack.com/home-exercise-video/single-leg-stance-close-to-support','77817be7-5fcb-4212-96d7-264b7e1a4d2c','女性全身正面示范，完整保留双脚着地、抬脚、保持和平稳落脚。示范在台面侧边使用单手辅助，实际练习全程双手扶稳椅背。',[15.2,26.5])
  ]
};
const plans = [
  {name:'训练 A', subtitle:'下肢力量与上半身', items:['sit','hamCurl','row','wall','calf']},
  {name:'训练 B', subtitle:'髋部、核心与上半身', items:['sit','hip','row','press','heelSlide']}
];
// 热身与补充不占进度；真正的坐站/卧推替代动作可计入对应主练项。重复动作沿用同一历史记录。
const replacementFor = {sit:'knee',press:'wall'};
const auxiliary = [
  {id:'balance',label:'平衡热身'},
  {id:'knee',label:'坐站备选'},
  {id:'bridge',label:'臀部补充'},
  {id:'curl',label:'手臂补充'}
];
function auxiliaryFor(index) {
  return index===1?[{id:'wall',label:'卧推备选'},...auxiliary]:auxiliary;
}
const $ = id => document.getElementById(id);
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const mobile = window.matchMedia('(max-width: 650px)');
const format = new Intl.NumberFormat('zh-CN',{maximumFractionDigits:2});
let plan = 0;
let key = plans[0].items[0];
let editDate = null;
let playing = !reducedMotion.matches;
let frame = 0;
let elapsed = 0;
let previousFrame = 0;
let phase = 0;
let preferredDemo = 'diagram';
let demoMode = 'diagram';
let mediaGeneration = 0;
let mediaTimer = null;
let activeMedia = null;
let currentVideo = null;
let seekReal = null;
let disposeReal = null;
let pendingRealPlay = null;
let resumeVideo = false;
let realWanted = false;
let realReady = false;
let clipStart = 0;
let clipEnd = Infinity;
let voiceEnabled = true;
let voiceUtterance = null;
let voiceAudio = null;
let voiceKind = '';
let voiceState = 'idle';
let voiceMessage = '';
let resumeVoice = false;

const storagePrefix = 'home-fitness-guide.v1:';

// 日期按当前设备的本地日历计算，不要求手工填写。
function today() {
  const d = new Date();
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
}
function validDate(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const ms=Date.parse(s+'T00:00:00Z');
  return Number.isFinite(ms)&&new Date(ms).toISOString().slice(0,10)===s;
}
function recordKey(id,date='') {return storagePrefix+id+':'+date;}
function getHistory(id) {
  const e=exercises[id], prefix=recordKey(id), arr=[];
  for(let i=0;i<localStorage.length;i++) {
    const k=localStorage.key(i);
    if (!k||!k.startsWith(prefix)) continue;
    const date=k.slice(prefix.length), raw=localStorage.getItem(k), value=Number(raw);
    if(validDate(date)&&date<=today()&&raw!==null&&raw.trim()!==''&&Number.isFinite(value)&&value>=0&&value<=e.max) arr.push({date,value});
  }
  return arr.sort((a,b)=>a.date.localeCompare(b.date));
}
function status(message='',error=false) {
  $('status').textContent=message;
  $('status').dataset.error=String(error);
}
function recordText(r,id) {return format.format(r.value)+' '+exercises[id].unit;}
function renderList() {
  const p=plans[plan], list=$('exercise-list'), extra=$('auxiliary-list');
  list.replaceChildren();extra.replaceChildren();
  let done=0;
  function makeRow(id,i,altLabel='') {
    const e=exercises[id];
    let records=[];
    try{records=getHistory(id);}catch{}
    const saved=records.find(r=>r.date===today()), latest=records.at(-1);
    let substitute=null;
    try{if(!altLabel&&!saved&&replacementFor[id])substitute=getHistory(replacementFor[id]).find(r=>r.date===today());}catch{}
    if((saved||substitute)&&!altLabel)done++;
    const button=document.createElement('button');
    button.type='button';
    button.className='exercise-row'+(id===key?' active':'')+(altLabel?' auxiliary-row':'');
    button.setAttribute('aria-pressed',String(id===key));
    const no=document.createElement('span');
    no.className='exercise-no';no.textContent=altLabel?'•':String(i+1).padStart(2,'0');
    const copy=document.createElement('span');
    copy.className='exercise-copy';
    const name=document.createElement('strong');name.textContent=e.name;
    if(altLabel||e.optional){const tag=document.createElement('span');tag.className='optional-tag';tag.textContent=altLabel||e.optional;name.append(tag);}
    const rx=document.createElement('small');rx.textContent=(e.sets||'1–2组')+' × '+e.reps+' · '+e.gear;
    const note=document.createElement('small');note.className='row-note';
    note.textContent=saved?'今日已记录 '+recordText(saved,id):substitute?'今日备选已记录':latest?'最近 '+recordText(latest,id):'';
    copy.append(name,rx,note);
    const arrow=document.createElement('span');arrow.className='exercise-arrow';arrow.setAttribute('aria-hidden','true');arrow.textContent=saved||substitute?'✓':id===key?'●':'›';
    button.append(no,copy,arrow);
    button.addEventListener('click',()=>{
      if(id!==key)selectExercise(id);
      if(mobile.matches)$('viewer').scrollIntoView({behavior:reducedMotion.matches?'auto':'smooth',block:'start'});
    });
    return button;
  }
  p.items.forEach((id,i)=>list.append(makeRow(id,i)));
  auxiliaryFor(plan).forEach(({id,label},i)=>extra.append(makeRow(id,i,label)));
  if(!p.items.includes(key))$('auxiliary').open=true;
  $('action-count').textContent=p.items.length+' 个主要动作';
  $('progress').textContent='今日记录 '+done+'/'+p.items.length;
}
function selectPlan(index) {
  plan=index;key=plans[index].items[0];editDate=null;$('auxiliary').open=false;
  document.querySelectorAll('#tabs button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
  $('plan-title').textContent=plans[plan].name;
  $('plan-subtitle').textContent=plans[plan].subtitle+' · 按自己的节奏训练';
  selectExercise(key);
}
function selectExercise(id) {
  key=id;editDate=null;
  const e=exercises[key], p=plans[plan];
  const mainIndex=p.items.indexOf(key);
  $('exercise-index').textContent=mainIndex>=0?'动作 '+String(mainIndex+1).padStart(2,'0')+' / '+String(p.items.length).padStart(2,'0'):(auxiliaryFor(plan).find(a=>a.id===key)?.label||'备选动作');
  $('exercise-title').textContent=e.name;
  $('muscle').textContent=e.muscle;
  $('sets').textContent=e.sets||'1–2组';
  $('reps').textContent=e.reps;
  renderTechniqueNote();
  renderMuscles(id);
  const head=document.createElement('h4');head.textContent='动作要点';
  const ol=document.createElement('ol');
  e.cues.forEach(([label,text],i)=>{
    const li=document.createElement('li'), num=document.createElement('span'), body=document.createElement('div'), strong=document.createElement('strong');
    num.className='step-no';num.textContent=i+1;strong.textContent=label;
    body.append(strong,document.createTextNode(text));li.append(num,body);ol.append(li);
  });
  $('cue').replaceChildren(head,ol);
  $('history').open=false;
  status();renderRecordForm();renderList();
  elapsed=0;phase=0;
  if(preferredDemo==='real')showReal(true);
  else showDiagram();
}

// 肌群定位与发力提示随当前动作切换，不与视频网络加载绑定。
function renderMuscles(id) {
  const info=HomeFitMuscles.data[id];
  if(!info)return;
  $('muscle-illustration').innerHTML=HomeFitMuscles.render(id);
  $('muscle-primary-label').textContent=info.primaryLabel;
  $('muscle-secondary-row').hidden=!info.secondaryLabel;
  $('muscle-secondary-label').textContent=info.secondaryLabel||'';
  $('muscle-feel').textContent=info.feel;
}
function renderTechniqueNote() {
  const e=exercises[key];
  const note=e.warn||'';
  $('exercise-warn').textContent=note;
  $('exercise-warn').hidden=!note;
}
function renderSources() {
  const container=$('source-list');container.replaceChildren();
  Object.entries(exercises).forEach(([id,e])=>{
    const line=document.createElement('div');line.className='source-line';
    const name=document.createElement('strong');name.textContent=e.name;
    const links=document.createElement('span');const seen=new Set();
    function add(url,label){
      if(!url||seen.has(url))return;
      seen.add(url);const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.textContent=label;links.append(a);
    }
    (demonstrations[id]||[]).forEach(asset=>add(asset.source,asset.credit));
    add(e.source,'参考教程');line.append(name,links);container.append(line);
  });
}
// 本地训练记录：每动作每个自然日一条，支持点击历史日期编辑及删除。
function renderRecordForm() {
  const e=exercises[key], input=$('record-value');
  input.min=e.kind==='weight'?'0':'1';input.max=String(e.max);input.step=e.kind==='weight'?'0.1':'1';
  input.inputMode=e.kind==='weight'?'decimal':'numeric';
  input.value='';
  const fieldName=e.kind==='weight'?'训练重量':e.kind==='seconds'?'保持时长':'完成次数';
  $('record-title').textContent=editDate?'编辑 '+editDate:fieldName;
  input.placeholder='输入'+(e.kind==='weight'?'重量':e.kind==='seconds'?'秒数':'次数');
  input.setAttribute('aria-label',fieldName+'（'+e.unit+'）');
  $('unit').textContent=e.unit;
  $('edit-actions').hidden=!editDate;
  $('latest').textContent='';
  $('record-tip').textContent=e.kind==='weight'?'仅记录单只哑铃的重量；日期自动为当天。':e.kind==='seconds'?'记录每侧实际保持秒数，以较短的一侧为准。':e.perSide?'记录每组、每侧实际完成次数，以较少的一侧为准。':'记录每组实际完成次数；日期自动为当天。';
  let records;
  try{records=getHistory(key);}catch{
    renderHistory([]);
    status('浏览器存储不可用，无法保存记录。',true);
    return;
  }
  const date=editDate||today();
  const saved=records.find(r=>r.date===date);
  const prev=records.filter(r=>r.date<date).at(-1);
  if(saved||prev)input.value=String((saved||prev).value);
  if(saved)$('latest').textContent=(editDate?'原记录 ':'今日 ')+recordText(saved,key);
  else if(prev)$('latest').textContent='上次 '+recordText(prev,key);
  renderHistory(records);
}
function renderHistory(records) {
  const e=exercises[key];
  $('history-count').textContent=records.length+' 条';
  $('history-stat').textContent=records.length?'首次 '+recordText(records[0],key)+' · 最近 '+recordText(records.at(-1),key):'';
  $('history-unit').textContent=(e.kind==='weight'?'重量':e.kind==='seconds'?'时长':'次数')+' ('+e.unit+')';
  $('history-table').hidden=records.length===0;
  const tbody=$('history-body');tbody.replaceChildren();
  renderChart(records,e.unit);
  [...records].reverse().forEach(r=>{
    const tr=document.createElement('tr'), td=document.createElement('td'), val=document.createElement('td'), btn=document.createElement('button');
    btn.type='button';btn.className='history-date';btn.textContent=r.date;btn.setAttribute('aria-label','编辑 '+r.date+' 的记录');
    btn.addEventListener('click',()=>{editDate=r.date;status();renderRecordForm();$('record-value').focus();});
    td.append(btn);val.textContent=format.format(r.value);tr.append(td,val);tbody.append(tr);
  });
}
function renderChart(records,unit) {
  const chart=$('chart');chart.replaceChildren();
  if(!records.length){const p=document.createElement('p');p.className='empty';p.textContent='暂无记录，保存一次训练后即可查看。';chart.append(p);return;}
  const W=340,H=166,L=40,R=324,T=20,B=130;
  const times=records.map(r=>Date.parse(r.date+'T00:00:00Z')), vals=records.map(r=>r.value);
  const lo=Math.min(...vals),hi=Math.max(...vals),margin=Math.max(unit==='kg'?0.25:1,(hi-lo)*.18);
  const min=Math.max(0,lo-margin),max=hi+margin;
  const x=i=>times[0]===times.at(-1)?(L+R)/2:L+(times[i]-times[0])/(times.at(-1)-times[0])*(R-L);
  const y=v=>B-(v-min)/(max-min)*(B-T);
  const points=records.map((r,i)=>[x(i),y(r.value)]);
  const grid=[min,(min+max)/2,max].map(v=>'<path d="M'+L+' '+y(v)+'H'+R+'" stroke="#dfe8dd" stroke-dasharray="3 4"/><text x="'+(L-6)+'" y="'+(y(v)+4)+'" text-anchor="end">'+format.format(v)+'</text>').join('');
  const ticks=records.length===1?[0]:[0,records.length-1];
  const labels=ticks.map(i=>'<text x="'+x(i)+'" y="152" text-anchor="'+(records.length===1?'middle':i===0?'start':'end')+'">'+records[i].date.slice(5)+'</text>').join('');
  const path=points.map((p,i)=>(i===0?'M':'L')+p.join(' ')).join(' ');
  const marks=points.map((p,i)=>'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="3.9" fill="#477c5f"><title>'+records[i].date+' · '+format.format(vals[i])+' '+unit+'</title></circle>').join('');
  chart.innerHTML='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="按日期显示的训练历史曲线" font-family="sans-serif" font-size="10.5" fill="#687b72"><text x="'+L+'" y="13">'+unit+'</text>'+grid+'<path d="M'+L+' '+T+'V'+B+'H'+R+'" stroke="#afc2b2" fill="none"/>'+labels+'<path d="'+path+'" stroke="#477c5f" stroke-width="2.5" fill="none" stroke-linejoin="round"/>'+marks+'</svg>';
}
function isLargeChange(e,previous,value) {
  const diff=Math.abs(value-previous);
  if(e.kind==='weight')return diff>=1 || (diff>=0.5&& (previous===0||diff/previous>=.30));
  const floor=e.kind==='seconds'?5:3;
  return diff>=floor&&(previous===0||diff/previous>=.3);
}
$('record-form').addEventListener('submit',event=>{
  event.preventDefault();
  const e=exercises[key], date=editDate||today(), raw=$('record-value').value.trim(), value=Number(raw);
  if(raw===''||!Number.isFinite(value)||value<(e.kind==='weight'?0:1)||value>e.max||!validDate(date)||date>today()||(e.kind!=='weight'&&!Number.isInteger(value))) {
    status('请输入有效数值。',true);return;
  }
  try{
    const records=getHistory(key);
    const comparable=records.filter(r=>r.date<=date).at(-1);
    const warnings=[];
    if(comparable&&isLargeChange(e,comparable.value,value))warnings.push('此前 '+recordText(comparable,key)+'，本次 '+format.format(value)+' '+e.unit+'，变化较大。');
    if(e.kind==='weight'&&value>1)warnings.push('超过建议起步重量，请确认这是实际完成的重量；不要为了追求数字增加负荷。');
    if(warnings.length&&!window.confirm(warnings.join('\n')+'\n\n确认保存这条记录？')){status('已取消保存。');return;}
    localStorage.setItem(recordKey(key,date),String(value));
  }catch{status('保存失败，请检查浏览器存储设置。',true);return;}
  editDate=null;status();renderRecordForm();renderList();
  if($('status').dataset.error!=='true')status('已保存。');
});
$('cancel-edit').addEventListener('click',()=>{editDate=null;status();renderRecordForm();});
$('delete-record').addEventListener('click',()=>{
  if(!editDate||!window.confirm('确认删除 '+editDate+' 的这条记录？'))return;
  try{localStorage.removeItem(recordKey(key,editDate));}
  catch{status('删除失败，请检查浏览器存储设置。',true);return;}
  editDate=null;status();renderRecordForm();renderList();
  if($('status').dataset.error!=='true')status('已删除。');
});

// 统一完整人体动画来自本地 avatar.js，无外部媒体依赖。
function artwork(t,side=0) {return HomeFitAvatar.render(key,t,side);}
function diagramLabels() {return HomeFitAvatar.labels(key);}
function draw(t,side=0) {
  phase=t;
  const art=$('body-art');
  if(!art)return;
  art.innerHTML=artwork(t,side);
  const d=diagramLabels();
  $('pose-name').textContent=key==='heelSlide'&&t>.18?(side?'另一侧滑动':'一侧滑动'):(t<.18?d.fromLabel:t>.82?d.toLabel:'缓慢控制');
  $('phase-progress').setAttribute('width',String(Math.max(2,86*t)));
}
// 讯飞配音离线优先：网页只播放已生成的 MP3，不接触 API 密钥。
// 尚未生成的动作不自动播放机械语音；用户仍可主动选择临时设备朗读。
function naturalVoicePath(){return HomeFitVoiceAssets[key]||'';}
const mediaIcons = {
  play:'<path d="m7 4 11 6-11 6V4Z" fill="currentColor"/>',
  pause:'<path d="M6 4h3v12H6zm5 0h3v12h-3z" fill="currentColor"/>',
  sound:'<path d="M3 8h3l4-3v10l-4-3H3zM13 7c2 1 2 5 0 6m2-8c4 3 4 7 0 10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/>',
  mute:'<path d="M3 8h3l4-3v10l-4-3H3zM13 8l4 4m0-4-4 4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/>'
};
function setIcon(button,icon,label,pressed){
  button.innerHTML='<svg viewBox="0 0 20 20" aria-hidden="true">'+mediaIcons[icon]+'</svg>';
  button.setAttribute('aria-label',label);button.title=label;
  button.setAttribute('aria-pressed',String(pressed));
}
function updateVoiceUI() {
  const active=voiceEnabled&&['playing','starting','paused'].includes(voiceState);
  const label=active?'关闭中文指导':voiceState==='done'?'重听中文指导':'播放中文指导';
  setIcon($('voice-toggle'),active?'sound':'mute',label,active);
  $('voice-info').textContent=voiceMessage||(active?'中文指导'+(voiceState==='paused'?'已暂停':'播放中'):'中文指导'+(voiceState==='done'?'已结束':'待播放'));
}
function stopVoice() {
  const previous=voiceUtterance, audio=voiceAudio;
  voiceUtterance=null;voiceAudio=null;voiceKind='';voiceState='idle';voiceMessage='';resumeVoice=false;
  if(previous&&window.speechSynthesis){try{window.speechSynthesis.cancel();}catch{}}
  if(audio){audio.pause();audio.removeAttribute('src');audio.load();}
  updateVoiceUI();
}
function startVoice(allowDevice=false) {
  if(!voiceEnabled||document.hidden)return;
  stopVoice();
  const path=naturalVoicePath();
  if(path){
    const audio=document.createElement('audio');audio.preload='auto';audio.volume=1;audio.crossOrigin='anonymous';audio.src=path;
    voiceAudio=audio;voiceKind='file';voiceState='starting';updateVoiceUI();
    const valid=()=>voiceAudio===audio;
    audio.addEventListener('playing',()=>{if(valid()){voiceState='playing';updateVoiceUI();}});
    audio.addEventListener('ended',()=>{if(valid()){voiceState='done';updateVoiceUI();}});
    const fail=()=>{if(valid()){voiceState='idle';voiceMessage='自然配音暂时无法播放，请点击重听或检查本地 MP3 文件。';updateVoiceUI();}};
    audio.addEventListener('error',fail);
    try{const result=audio.play();if(result&&typeof result.catch==='function')result.catch(fail);}catch{fail();}
    return;
  }
  if(!allowDevice){updateVoiceUI();return;}
  const engine=window.speechSynthesis, Utterance=window.SpeechSynthesisUtterance;
  if(!engine||!Utterance){voiceMessage='当前浏览器不支持临时语音，完整动作要点见下方。';updateVoiceUI();return;}
  const voices=engine.getVoices();
  const chinese=voices.filter(v=>/^zh([_-]|$)|^cmn([_-]|$)/i.test(v.lang)&&!/(粤语|香港|Cantonese)|(?:zh|yue)[_-]HK/i.test(v.name+' '+v.lang));
  const selected=chinese.find(v=>/晓晓|晓伊|Xiaoxiao|Xiaoyi|Neural|Natural|Google.*(普通话|Chinese|中文)/i.test(v.name))||
    chinese.find(v=>v.localService&&/^zh[-_]CN$/i.test(v.lang))||chinese.find(v=>/^zh[-_]CN$/i.test(v.lang))||chinese[0];
  if(voices.length&&!selected){voiceMessage='设备没有可用的普通话语音。';updateVoiceUI();return;}
  // 两三句一组，保留自然句间停顿，不再逐短句重新起音。
  const chunks=[];
  for(const sentence of (HomeFitVoice[key].match(/[^。！？]+[。！？]?/g)||[HomeFitVoice[key]])){
    const last=chunks.length-1;
    if(last>=0&&(chunks[last]+sentence).length<=65)chunks[last]+=sentence;else chunks.push(sentence);
  }
  voiceKind='device';
  function speak(index){
    const u=new Utterance(chunks[index]);u.lang=selected?.lang||'zh-CN';u.rate=.96;u.pitch=1;
    if(selected)u.voice=selected;
    voiceUtterance=u;voiceState='starting';updateVoiceUI();
    u.onstart=()=>{if(voiceUtterance!==u)return;if(voiceState!=='paused')voiceState='playing';updateVoiceUI();};
    u.onend=()=>{
      if(voiceUtterance!==u)return;
      if(index+1<chunks.length){speak(index+1);}
      else{voiceUtterance=null;voiceState='done';updateVoiceUI();}
    };
    u.onerror=()=>{if(voiceUtterance!==u)return;voiceUtterance=null;voiceState='idle';voiceMessage='设备语音未能启动，请重试。';updateVoiceUI();};
    try{engine.speak(u);}catch{u.onerror();}
  }
  try{engine.resume();}catch{}
  speak(0);
}
function pauseVoice() {
  if(voiceState!=='playing'&&voiceState!=='starting')return;
  if(voiceAudio){voiceAudio.pause();voiceState='paused';updateVoiceUI();}
  else if(voiceUtterance){try{window.speechSynthesis.pause();voiceState='paused';updateVoiceUI();}catch{stopVoice();}}
}
function continueVoice() {
  if(!voiceEnabled||document.hidden)return;
  if(voiceAudio&&voiceState==='paused'){
    voiceState='starting';updateVoiceUI();
    const a=voiceAudio;
    try{a.play().catch(()=>{if(voiceAudio===a){voiceState='paused';updateVoiceUI();}});}catch{voiceState='paused';updateVoiceUI();}
  }else if(voiceUtterance&&voiceState==='paused'){
    try{window.speechSynthesis.resume();voiceState='playing';updateVoiceUI();}catch{startVoice(true);}
  }else if(voiceState==='idle'){startVoice();}
}
// 只有一个声音按钮：播放时点击静音；结束或静音后再次点击可重听。
$('voice-toggle').addEventListener('click',()=>{
  const active=voiceEnabled&&['playing','starting','paused'].includes(voiceState);
  if(active){voiceEnabled=false;stopVoice();}
  else{voiceEnabled=true;startVoice(true);}
  updateVoiceUI();
});
if(window.speechSynthesis)window.speechSynthesis.getVoices();

// 统一真人播放器；原版始终静音，直接 MP4 仅观看经核对的完整动作片段。
function clearMedia() {
  mediaGeneration++;
  if(mediaTimer!==null){clearTimeout(mediaTimer);mediaTimer=null;}
  if(disposeReal){disposeReal();disposeReal=null;}
  seekReal=null;pendingRealPlay=null;
  if(currentVideo){
    currentVideo.pause();
    currentVideo.removeAttribute('src');
    currentVideo.load();
    currentVideo=null;
  }
  stopVoice();
  resumeVideo=false;realWanted=false;realReady=false;clipStart=0;clipEnd=Infinity;
  activeMedia=null;
  $('stage').replaceChildren();
}
function updateModeControls() {
  const real=demoMode==='real';
  $('mode-diagram').setAttribute('aria-pressed',String(!real));
  $('mode-real').setAttribute('aria-pressed',String(real));
  $('diagram-controls').hidden=real;
  $('real-toolbar').hidden=false; // 真人和离线人体动画都可以听本地配音。
  $('real-play').hidden=!real||activeMedia?.type!=='video';
  renderTechniqueNote();
  updateVoiceUI();
}
function setMediaStatus(message='',error=false) {
  const target=$('media-status');
  target.textContent=message;
  target.hidden=!message;
  target.dataset.error=String(error);
}
function showDiagram(message='',error=false) {
  clearMedia();
  demoMode='diagram';
  $('stage').dataset.mode='diagram';
  $('stage').dataset.aspect='landscape';
  updateModeControls();
  playing=!reducedMotion.matches;
  elapsed=0;phase=0;
  initDiagram();
  setMediaStatus(message,error);
}
function mediaFallback(generation) {
  if(generation!==mediaGeneration||demoMode!=='real')return;
  showDiagram('真人视频暂时无法加载，已恢复人体动画。点击声音图标可听中文指导。',true);
}
function updateRealPlay() {
  setIcon($('real-play'),realWanted?'pause':'play',realWanted?'暂停视频':'播放视频',realWanted);
}
function requestRealPlayback(video,generation) {
  if(!realWanted||document.hidden||generation!==mediaGeneration||video.paused===false||pendingRealPlay?.video===video)return;
  const token={video};pendingRealPlay=token;
  const finish=(failed=false)=>{
    if(pendingRealPlay!==token)return;
    pendingRealPlay=null;
    if(failed&&generation===mediaGeneration&&realWanted){
      realWanted=false;updateRealPlay();
    }
  };
  try{
    const result=video.play();
    if(result&&typeof result.then==='function')result.then(()=>finish(),()=>finish(true));
    else finish();
  }catch{finish(true);}
}
function playReal(restart=false) {
  if(!currentVideo)return;
  const v=currentVideo;
  if(restart&&seekReal)seekReal();
  realWanted=true;updateRealPlay();
  if(restart)startVoice();else continueVoice();
  if(realReady&&!v.seeking)requestRealPlayback(v,mediaGeneration);
}
$('real-play').addEventListener('click',()=>{
  if(!currentVideo)return;
  if(realWanted){realWanted=false;pendingRealPlay=null;currentVideo.pause();pauseVoice();updateRealPlay();}
  else playReal();
});
function showReal(fromUser=false) {
  preferredDemo='real';
  if(typeof navigator!=='undefined'&&navigator.onLine===false){
    preferredDemo='diagram';
    showDiagram('当前离线，已显示人体动画。可以点击声音图标听中文指导。');
    if(fromUser&&voiceEnabled)startVoice();
    return;
  }
  const asset=demonstrations[key]?.[0];
  if(!asset){showDiagram('该动作暂无合适的真人视频。',true);return;}
  cancelAnimationFrame(frame);playing=false;previousFrame=0;
  clearMedia();
  demoMode='real';activeMedia=asset;
  const generation=mediaGeneration;
  const stage=$('stage');
  stage.dataset.mode='real';stage.dataset.aspect='landscape';
  updateModeControls();
  setMediaStatus('');
  // 本地姿态立即显示，避免网络视频等待时出现长时间空白。
  const waiting=document.createElement('div');waiting.className='media-waiting';
  waiting.innerHTML='<svg viewBox="0 0 400 249" role="img" aria-label="正在加载，先显示本地起始姿态">'+HomeFitAvatar.defs()+HomeFitAvatar.scene()+artwork(0)+'</svg>';
  const loading=document.createElement('p');loading.className='media-loading';loading.textContent='加载真人片段…';
  waiting.append(loading);
  const valid=()=>generation===mediaGeneration&&demoMode==='real';
  const loaded=()=>{
    if(!valid())return;
    if(mediaTimer!==null){clearTimeout(mediaTimer);mediaTimer=null;}
    waiting.remove();setMediaStatus('');
  };
  const failed=()=>mediaFallback(generation);
  const video=document.createElement('video');
  video.controls=false;video.playsInline=true;video.muted=true;video.defaultMuted=true;
  video.loop=false;video.preload='auto';video.dataset.ready='false';
  video.setAttribute('aria-label',exercises[key].name+' 真人动作片段');
  video.setAttribute('disablepictureinpicture','');
  video.addEventListener('volumechange',()=>{if(!video.muted)video.muted=true;});
  clipStart=asset.clip?.[0]||0;
  clipEnd=asset.clip?.[1]||Infinity;
  realWanted=!reducedMotion.matches&&!document.hidden;
  updateRealPlay();

  // 只在循环回跳时保留已展示的画面。Canvas 只在页面内显示最后一帧，
  // 不读取/导出跨域像素，避免浏览器重新解码期间短暂闪黑或露出背景。
  const hold=document.createElement('canvas');hold.className='media-frame-hold';hold.hidden=true;
  hold.setAttribute('aria-hidden','true');
  // 女性全身平衡镜头留白较多，轻微放大人物；循环时保留帧使用同一构图。
  if(key==='balance'){video.dataset.framing='balance';hold.dataset.framing='balance';}
  let seekingStart=false,initialSeek=false,frameHandle=null,revealTimer=null;
  let hasFrameCallbacks=typeof video.requestVideoFrameCallback==='function';
  const hideHold=()=>{hold.hidden=true;if(revealTimer!==null){clearTimeout(revealTimer);revealTimer=null;}};
  function freeze(){
    if(hold.hidden===false||!realReady||video.readyState<2||!video.videoWidth||!video.videoHeight)return;
    try{
      const scale=Math.min(1,640/video.videoWidth);
      hold.width=Math.max(1,Math.round(video.videoWidth*scale));
      hold.height=Math.max(1,Math.round(video.videoHeight*scale));
      const context=hold.getContext('2d');
      if(!context)return;
      context.drawImage(video,0,0,hold.width,hold.height);
      hold.hidden=false;
    }catch{/* Preserve the video element even when frame holding is unavailable. */}
  }
  function ready(){
    if(!valid()||!initialSeek||seekingStart||video.readyState<2||video.seeking)return;
    if(!realReady){
      realReady=true;video.dataset.ready='true';loaded();updateRealPlay();
      if(realWanted)requestRealPlayback(video,generation);
    }
  }
  function afterSeek(){
    if(!valid()||video.readyState<2||video.seeking)return;
    if(seekingStart){
      seekingStart=false;
      // Wait for the new decoded picture (or a bounded fallback) before removing the hold.
      if(!hold.hidden){
        if(revealTimer!==null)clearTimeout(revealTimer);
        revealTimer=setTimeout(hideHold,hasFrameCallbacks?180:70);
      }
    }
    const wasReady=realReady;
    ready();
    if(wasReady&&realWanted&&video.paused)requestRealPlayback(video,generation);
  }
  function rewind(){
    if(!valid()||!initialSeek||seekingStart||video.seeking||video.readyState<1)return;
    if(Math.abs(video.currentTime-clipStart)<.06){afterSeek();return;}
    freeze();seekingStart=true;
    try{video.currentTime=clipStart;}catch{seekingStart=false;hideHold();}
  }
  function bound(t){
    // 不再根据“当前时间略低于起点”做二次寻址；浏览器帧时间与 seek 位置存在误差。
    if(!valid()||!realWanted||!realReady||seekingStart||video.seeking)return;
    const margin=hasFrameCallbacks ? .12 : .24;
    if(Number.isFinite(clipEnd)&&t>=clipEnd-margin)rewind();
  }
  function onVideoFrame(_now,meta){
    if(!valid())return;
    if(!seekingStart&&!video.seeking&&!hold.hidden)hideHold();
    bound(meta.mediaTime);
    frameHandle=video.requestVideoFrameCallback(onVideoFrame);
  }
  if(hasFrameCallbacks)frameHandle=video.requestVideoFrameCallback(onVideoFrame);
  disposeReal=()=>{
    if(frameHandle!==null&&typeof video.cancelVideoFrameCallback==='function')video.cancelVideoFrameCallback(frameHandle);
    if(revealTimer!==null)clearTimeout(revealTimer);
  };
  seekReal=rewind;
  video.addEventListener('loadedmetadata',()=>{
    if(!valid()||initialSeek)return;
    if(Number.isFinite(video.duration)&&video.duration>0){
      clipEnd=Math.min(clipEnd,video.duration);
      if(clipStart>=clipEnd-.3)clipStart=0;
    }
    initialSeek=true;
    if(Math.abs(video.currentTime-clipStart)>.06){seekingStart=true;video.currentTime=clipStart;}
    else ready();
  });
  video.addEventListener('loadeddata',afterSeek);
  video.addEventListener('seeked',afterSeek);
  video.addEventListener('canplay',afterSeek);
  video.addEventListener('timeupdate',()=>{if(!hasFrameCallbacks)bound(video.currentTime);});
  video.addEventListener('ended',()=>{if(valid()&&realWanted)rewind();});
  video.addEventListener('error',failed,{once:true});
  video.addEventListener('waiting',()=>{if(valid()&&realReady)freeze();});
  video.addEventListener('playing',()=>{if(valid()&&!seekingStart&&!hasFrameCallbacks&&!hold.hidden){if(revealTimer!==null)clearTimeout(revealTimer);revealTimer=setTimeout(hideHold,70);}});
  currentVideo=video;
  stage.append(video,hold,waiting);
  mediaTimer=setTimeout(failed,18000);
  // 不再叠加媒体时间片段与手动 seek，以免同一段重复定位引起闪烁。
  video.src=asset.url;
  if(fromUser&&voiceEnabled&&!reducedMotion.matches)startVoice();
}
$('mode-diagram').addEventListener('click',()=>{
  preferredDemo='diagram';
  if(demoMode!=='diagram'||!$('media-status').hidden)showDiagram();
});
$('mode-real').addEventListener('click',()=>{
  if(demoMode!=='real')showReal(true);
});

function initDiagram() {
  cancelAnimationFrame(frame);previousFrame=0;
  const d=diagramLabels();
  $('stage').innerHTML='<svg viewBox="0 0 400 249" role="img" aria-label="'+exercises[key].name+'的'+d.view+'人体动画">'+HomeFitAvatar.defs()+HomeFitAvatar.scene()+
    '<g id="body-art"></g><g font-family="PingFang SC,Microsoft YaHei,sans-serif">'+
    '<rect x="11" y="10" width="100" height="21" rx="10.5" fill="#f9fbf8" stroke="#dbe8dc" stroke-width=".7"/><circle cx="22" cy="20.5" r="3" fill="#729c80"/><text x="30" y="24.1" fill="#557366" font-size="10.4">'+d.view+' · 人体动画</text>'+
    '<rect x="264" y="10" width="124" height="29" rx="8" fill="#f9fcf8" stroke="#dbe8dc" stroke-width=".7"/><text id="pose-name" x="326" y="24" text-anchor="middle" fill="#365f50" font-size="10.6" font-weight="600"></text><rect x="283" y="30" width="86" height="3" rx="1.5" fill="#dce8dc"/><rect id="phase-progress" x="283" y="30" width="2" height="3" rx="1.5" fill="#7ba786"/>'+
    '<text x="12" y="240" font-size="9.7" fill="#789387">统一人物动画 · 动作示意</text></g></svg>';

  draw(phase);updatePlay();
  if(playing)frame=requestAnimationFrame(animate);
}
function animate(now) {
  if(!playing||demoMode!=='diagram')return;
  if(previousFrame)elapsed+=Math.min(50,now-previousFrame);
  previousFrame=now;
  // 4.6 秒往返；平衡暂停展示，脚跟滑动左右轮换。
  const cycle=key==='balance'?7000:4600;
  const p=(elapsed%cycle)/cycle;
  let t=(1-Math.cos(p*2*Math.PI))/2;
  if(key==='balance')t=p<.2?p/.2:p<.75?1:Math.max(0,(1-p)/.25);
  const side=key==='heelSlide'?Math.floor(elapsed/cycle)%2:0;
  draw(t,side);frame=requestAnimationFrame(animate);
}
function updatePlay(){$('play').textContent=playing?'暂停动画':'播放动画';$('play').setAttribute('aria-pressed',String(playing));}
function pauseAt(t) {
  playing=false;cancelAnimationFrame(frame);previousFrame=0;
  elapsed=t===1?(key==='balance'?3500:2300):0;
  draw(t);updatePlay();
}
$('play').addEventListener('click',()=>{
  if(demoMode!=='diagram')return;
  if(playing){playing=false;cancelAnimationFrame(frame);}
  else {playing=true;previousFrame=0;frame=requestAnimationFrame(animate);}
  updatePlay();
});
$('start-pose').addEventListener('click',()=>pauseAt(0));
$('end-pose').addEventListener('click',()=>pauseAt(1));
reducedMotion.addEventListener('change',()=>{
  if(!reducedMotion.matches)return;
  if(demoMode==='diagram')pauseAt(0);
  else if(currentVideo){realWanted=false;pendingRealPlay=null;currentVideo.pause();pauseVoice();updateRealPlay();}
});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
    cancelAnimationFrame(frame);previousFrame=0;
    resumeVoice=voiceState==='playing'||voiceState==='starting';pauseVoice();
    if(currentVideo){resumeVideo=realWanted;pendingRealPlay=null;currentVideo.pause();}
  }else {
    if(demoMode==='diagram'&&playing)frame=requestAnimationFrame(animate);
    if(demoMode==='real'&&!reducedMotion.matches&&currentVideo&&resumeVideo&&realWanted){
      resumeVideo=false;if(realReady)requestRealPlayback(currentVideo,mediaGeneration);
    }
    if(resumeVoice){resumeVoice=false;continueVoice();}
  }
});
document.querySelectorAll('#tabs button').forEach((b,i)=>b.addEventListener('click',()=>{if(i!==plan)selectPlan(i);}));
renderSources();
selectPlan(0);
