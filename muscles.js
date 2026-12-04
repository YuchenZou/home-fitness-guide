'use strict';
// 原创简化人体肌群图。颜色表示本动作常见参与部位，不代表实测肌电强度。
// 深层肌肉按体表位置示意；单侧动作在图中对称标出位置便于左右换边。
const HomeFitMuscles = (() => {
  const data = Object.freeze({
    sit: {
      primary:['quad','glute'], secondary:['ham'],
      primaryLabel:'股四头肌 · 臀大肌', secondaryLabel:'大腿后侧',
      feel:'站起来时，感受大腿前侧和臀部一起发力；慢慢坐回时，大腿仍在控制。'
    },
    bridge: {
      primary:['glute'], secondary:['ham','abs','oblique'],
      primaryLabel:'臀大肌', secondaryLabel:'大腿后侧 · 腹部',
      feel:'抬臀时感受臀部收紧，大腿后侧可以轻微参与；不要刻意用腰把身体顶起来。'
    },
    wall: {
      primary:['pec','tri'], secondary:['frontDelt'],
      primaryLabel:'胸大肌 · 肱三头肌', secondaryLabel:'肩部前侧',
      feel:'推墙时胸前与上臂后侧收紧，肩膀保持放松，不向耳朵耸起。'
    },
    curl: {
      primary:['biceps'], secondary:['forearm'],
      primaryLabel:'肱二头肌（上臂前侧）', secondaryLabel:'前臂',
      feel:'弯举时感受上臂前侧收缩，放下时缓慢拉长，手肘尽量不移动。'
    },
    calf: {
      primary:['calf','soleus'], secondary:[],
      primaryLabel:'腓肠肌 · 比目鱼肌', secondaryLabel:'',
      feel:'脚跟抬起时感受小腿肚逐渐收紧，下放时保持控制，不弹跳借力。'
    },
    hip: {
      primary:['sideHip','gluteMed'], secondary:[],
      primaryLabel:'臀中肌 · 臀小肌（侧臀）', secondaryLabel:'',
      feel:'向外抬腿时，感受抬腿侧外上方的臀部发力；支撑侧也会帮助保持骨盆稳定。'
    },
    knee: {
      primary:['quad'], secondary:[],
      primaryLabel:'股四头肌（大腿前侧）', secondaryLabel:'',
      feel:'伸膝时大腿前侧逐渐收紧，缓慢放下；不要靠身体后仰或猛踢借力。'
    },
    row: {
      primary:['midBack','lat'], secondary:['biceps','backDelt'],
      primaryLabel:'肩胛周围肌群 · 背阔肌', secondaryLabel:'上臂前侧 · 肩部后侧',
      feel:'拉动时感受肩胛骨附近和背部两侧轻轻收紧，肩膀放松，不用腰向后甩。'
    },
    press: {
      primary:['pec','tri'], secondary:['frontDelt'],
      primaryLabel:'胸大肌 · 肱三头肌', secondaryLabel:'肩部前侧',
      feel:'向上推哑铃时感受胸前与上臂后侧发力；下放时控制速度，保持腰背自然。'
    },
    hamCurl: {
      primary:['ham'], secondary:['calf','sideHip','gluteMed'],
      primaryLabel:'腘绳肌（大腿后侧）', secondaryLabel:'小腿 · 支撑侧臀部',
      feel:'屈膝时感受大腿后侧收紧，返回时继续控制。不要靠挺腰、摆动大腿或猛抬脚跟借力。'
    },
    heelSlide: {
      primary:['abs','oblique'], secondary:['quad','ham'],
      primaryLabel:'腹横肌等深层腹部稳定肌群', secondaryLabel:'大腿前侧 · 大腿后侧',
      feel:'轻轻收紧腰腹一圈，脚跟滑动时保持骨盆和腰背稳定、自然呼吸。无需腹部强烈酸胀。图中仅示意体表位置。'
    },
    balance: {
      primary:['sideHip','gluteMed','calf','soleus','shin'], secondary:['abs','oblique'],
      primaryLabel:'侧臀 · 小腿稳定肌群', secondaryLabel:'腹部稳定肌群',
      feel:'感受支撑腿外侧臀部和小腿、脚踝附近轻微用力，身体保持平稳；不需追求明显酸胀。'
    }
  });
  const body = {
    leg:'M43 126Q37 132 36 146L35 169Q36 178 34 186Q30 199 34 216L35 231L29 239Q26 244 34 244H44Q50 243 48 237L46 230L46 215L49 194L49 182L53 164Q56 150 57 136Q52 130 43 126Z',
    torso:'M52 30L52 37Q45 39 36 43Q32 53 35 65Q40 79 42 94Q41 106 36 119Q34 130 43 137Q52 140 60 134Q68 140 77 137Q86 130 84 119Q79 106 78 94Q80 79 85 65Q88 53 84 43Q75 39 68 37L68 30Z',
    arm:'M36 43Q27 42 24 51L21 68Q18 83 16 95L12 115Q9 122 9 129L11 140Q13 146 17 145L21 134L23 119L28 98L32 86L38 66Q41 53 36 43Z'
  };
  const front = [
    ['frontDelt','M36 45Q28 43 24 51L23 60Q29 63 34 58Q38 51 36 45Z'],
    ['pec','M57 44Q47 42 38 46Q37 55 39 61Q46 66 57 63Z'],
    ['biceps','M25 62Q31 63 31 70Q29 83 25 89Q19 87 20 80Z'],
    ['forearm','M20 91Q26 92 24 101L18 121L13 121Q13 109 20 91Z'],
    ['abs','M57 67Q49 65 46 70L45 95Q47 106 57 113Z'],
    ['oblique','M38 64Q43 67 43 76L43 94Q44 104 47 110L39 110Q37 99 36 87Q35 76 38 64Z'],
    ['sideHip','M39 108Q43 105 47 111L48 120Q41 127 36 125L36 118Z'],
    ['quad','M42 132Q48 129 53 138L51 156L47 173Q44 179 37 175L36 155Q36 140 42 132Z'],
    ['shin','M38 184Q41 180 45 184L44 203L40 226Q36 224 35 217L35 197Z']
  ];
  const back = [
    ['backDelt','M36 45Q28 43 24 51L23 60Q30 63 35 56Q38 50 36 45Z'],
    ['midBack','M57 45Q48 43 39 48L43 62Q48 68 57 78Z'],
    ['lat','M37 62Q44 66 49 75L57 87L55 103Q46 104 42 98Q37 85 36 75Z'],
    ['tri','M24 61Q31 60 32 66L29 83Q26 91 20 88L20 77Z'],
    ['forearm','M20 91Q25 92 24 101L18 121L13 121Q13 108 20 91Z'],
    ['gluteMed','M38 105Q45 101 51 107L54 119L47 124L36 120Z'],
    ['glute','M37 121Q44 115 53 122L57 134Q53 140 47 141Q40 141 37 135L35 129Z'],
    ['ham','M41 142Q48 137 53 143L51 157L46 176Q40 179 36 172Q35 153 41 142Z'],
    ['calf','M38 183Q43 181 46 188Q49 198 45 209Q42 217 38 219Q34 214 34 202Q34 190 38 183Z'],
    ['soleus','M36 210Q41 215 44 211L43 228Q39 232 36 226Z']
  ];
  const mirror = 'translate(120 0) scale(-1 1)';
  const outline = d => '<path d="'+d+'" fill="url(#hf-body)" stroke="#aebbb4" stroke-width=".9" stroke-linejoin="round"/>';
  const pair = markup => markup+'<g transform="'+mirror+'">'+markup+'</g>';
  function region(name,path,entry){
    const level=entry.primary.includes(name)?'primary':entry.secondary.includes(name)?'secondary':'neutral';
    return pair('<path data-region="'+name+'" data-level="'+level+'" d="'+path+'" fill="url(#hf-'+level+')" stroke="'+(level==='neutral'?'#c4cec7':'#fff4ee')+'" stroke-width="'+(level==='neutral'?'.65':'.8')+'" stroke-linejoin="round"/>');
  }
  function bodyIllustration(view,entry){
    const regions=(view==='front'?front:back).map(([name,p])=>region(name,p,entry)).join('');
    const chestLines=view==='front'
      ? '<path d="M60 42V117M47 81H55M65 81H73M47 92H55M65 92H73M42 141Q47 149 43 169M78 141Q73 149 77 169" stroke="#aab8af" stroke-opacity=".46" stroke-width=".7" fill="none"/>'
      : '<path d="M60 37V111M60 119V136M42 149Q46 157 43 172M78 149Q74 157 77 172" stroke="#9caca1" stroke-opacity=".53" stroke-width=".7" fill="none"/>';
    return '<g stroke-linecap="round" stroke-linejoin="round">'+pair(outline(body.leg))+outline(body.torso)+pair(outline(body.arm))+
      '<ellipse cx="60" cy="18" rx="12" ry="15.5" fill="url(#hf-body)" stroke="#aebbb4" stroke-width=".9"/>'+
      (view==='front'?'<path d="M55 19h1m8 0h1M58 25q2 1 4 0" stroke="#aebbb4" stroke-width=".9" fill="none"/>':'<path d="M51 9Q60 4 69 9" stroke="#bdc8c0" stroke-width=".8" fill="none"/>')+
      regions+chestLines+'</g>';
  }
  function render(id) {
    const entry=data[id];if(!entry)return '';
    const label='正面与背面肌肉位置示意：主要发力 '+entry.primaryLabel+(entry.secondaryLabel?'；辅助参与 '+entry.secondaryLabel:'');
    return '<svg viewBox="0 0 246 263" role="img" aria-label="'+label+'" xmlns="http://www.w3.org/2000/svg">'+
      '<defs><linearGradient id="hf-body" x1="0" x2="1" y1="0" y2="0"><stop stop-color="#dde5de"/><stop offset=".55" stop-color="#f1f3ed"/><stop offset="1" stop-color="#d6dfd6"/></linearGradient>'+
      '<linearGradient id="hf-neutral" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#e5eae4"/><stop offset="1" stop-color="#cfdacf"/></linearGradient>'+
      '<linearGradient id="hf-primary" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#ec907a"/><stop offset=".6" stop-color="#d65d48"/><stop offset="1" stop-color="#be4d39"/></linearGradient>'+
      '<linearGradient id="hf-secondary" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#f7d5b3"/><stop offset="1" stop-color="#e5a36f"/></linearGradient></defs>'+
      '<path d="M123 8V245" stroke="#dee6db" stroke-width=".8" stroke-dasharray="3 4"/>'+
      '<g transform="translate(0 0)">'+bodyIllustration('front',entry)+'</g><g transform="translate(126 0)">'+bodyIllustration('back',entry)+'</g>'+
      '<g font-family="PingFang SC,Microsoft YaHei,sans-serif" fill="#60786b" font-size="10.5" font-weight="600" text-anchor="middle"><text x="60" y="259">正面</text><text x="186" y="259">背面</text></g></svg>';
  }
  return Object.freeze({data,render});
})();
