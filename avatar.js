/* Original offline character animation. No external image, model or runtime dependency.
   Key poses are illustrative, not motion capture or a clinically validated prescription. */
(function(global){
  'use strict';
  const F=218, V=[400,249], clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
  const mix=(a,b,t)=>a+(b-a)*t, p=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)];
  const add=(a,b)=>[a[0]+b[0],a[1]+b[1]], sub=(a,b)=>[a[0]-b[0],a[1]-b[1]], mul=(a,s)=>[a[0]*s,a[1]*s];
  const len=a=>Math.hypot(a[0],a[1]), u=a=>{const l=len(a);return l>1e-5?mul(a,1/l):[0,1]};
  const f=x=>Number(x.toFixed(2)), xy=a=>a.map(f).join(' '), norm=a=>[-a[1],a[0]];
  const rad=d=>d*Math.PI/180, angle=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;
  const P={
    ink:'#344f50',skin:'#deb397',skinDark:'#b98971',
    shirt:'url(#av-shirt)',shirtFar:'url(#av-shirtFar)',pants:'url(#av-pants)',pantsFar:'url(#av-pantsFar)',
    skinFill:'url(#av-skin)',skinFar:'url(#av-skinFar)',shoe:'url(#av-shoe)',
    outline:'#567a74',band:'#cf9556'
  };
  const grad=(id,stops,x1='0%',y1='0%',x2='100%',y2='90%')=>'<linearGradient id="'+id+'" x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'">'+stops.map(([o,c])=>'<stop offset="'+o+'" stop-color="'+c+'"/>').join('')+'</linearGradient>';
  function defs(){
    return '<defs>'+
      grad('av-wall', [['0%','#fcfdfb'],['100%','#e8f0eb']], '0%','0%','95%','100%')+
      grad('av-floor', [['0%','#edf0ea'],['100%','#f9faf6']], '0%','0%','0%','100%')+
      grad('av-shirt', [['0%','#b8d5c9'],['35%','#85b9aa'],['75%','#5c9386'],['100%','#477a72']])+
      grad('av-shirtFar', [['0%','#7fa89b'],['100%','#52796f']])+
      grad('av-pants', [['0%','#526b7b'],['45%','#354e62'],['100%','#233947']])+
      grad('av-pantsFar', [['0%','#788b94'],['100%','#465764']])+
      grad('av-skin', [['0%','#f4d2b7'],['52%','#dfaf94'],['100%','#c38b76']])+
      grad('av-skinFar', [['0%','#dbb6a3'],['100%','#bc947f']])+
      grad('av-shoe', [['0%','#fffef9'],['100%','#ccd9d6']])+
      grad('av-chair', [['0%','#687e79'],['47%','#546b66'],['100%','#354f4e']])+
      grad('av-cushion', [['0%','#9aaea7'],['100%','#6a8982']])+
      grad('av-mat', [['0%','#d7e6d7'],['100%','#a5c8b7']])+
      grad('av-weight', [['0%','#9aa8a8'],['38%','#5a7374'],['100%','#314a4d']])+
      grad('av-hair', [['0%','#655147'],['55%','#483730'],['100%','#3b302e']])+
      '<radialGradient id="av-shadow"><stop offset="0%" stop-color="#324d46" stop-opacity=".19"/><stop offset="100%" stop-color="#324d46" stop-opacity="0"/></radialGradient>'+
      '<radialGradient id="av-corePulse"><stop offset="0%" stop-color="#fff0b9" stop-opacity=".85"/><stop offset="100%" stop-color="#e7b45d" stop-opacity=".05"/></radialGradient>'+
      '</defs>';
  }
  const path=(d,fill,stroke='none',w=1,extra='')=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" '+extra+'/>';
  const ellipse=(x,y,rx,ry,fill,extra='')=>'<ellipse cx="'+f(x)+'" cy="'+f(y)+'" rx="'+f(rx)+'" ry="'+f(ry)+'" fill="'+fill+'" '+extra+'/>';
  const rect=(x,y,w,h,fill,r=0,extra='')=>'<rect x="'+f(x)+'" y="'+f(y)+'" width="'+f(w)+'" height="'+f(h)+'" rx="'+r+'" fill="'+fill+'" '+extra+'/>';
  const segment=(a,b,col,w=1)=>path('M'+xy(a)+' L'+xy(b),'none',col,w);
  const group=(tx,content)=>'<g transform="'+tx+'">'+content+'</g>';
  function curvedPolygon(points){
    const n=points.length; let d='M'+xy(p(points[n-1],points[0],.5));
    for(let i=0;i<n;i++)d+=' Q'+xy(points[i])+' '+xy(p(points[i],points[(i+1)%n],.5));
    return d+' Z';
  }
  // A continuous tapered outline follows each joint chain; no visible stick joints.
  function tube(points,radii,fill,stroke='none',w=.9){
    const L=[],R=[];
    points.forEach((point,i)=>{
      let tangent=i===0?u(sub(points[1],point)):i===points.length-1?u(sub(point,points[i-1])):u(add(u(sub(point,points[i-1])),u(sub(points[i+1],point))));
      const n=norm(tangent);L.push(add(point,mul(n,radii[i])));R.push(add(point,mul(n,-radii[i])));
    });
    const first=points[0],last=points.at(-1);
    let d='M'+xy(L[0]);
    for(let i=1;i<L.length-1;i++)d+=' Q'+xy(L[i])+' '+xy(p(L[i],L[i+1],.5));
    d+=' L'+xy(L.at(-1));
    d+=' Q'+xy(add(last,mul(u(sub(last,points.at(-2))),radii.at(-1)*.6)))+' '+xy(R.at(-1));
    for(let i=R.length-2;i>0;i--)d+=' Q'+xy(R[i])+' '+xy(p(R[i],R[i-1],.5));
    d+=' L'+xy(R[0]);
    d+=' Q'+xy(add(first,mul(u(sub(first,points[1])),radii[0]*.6)))+' '+xy(L[0])+' Z';
    return path(d,fill,stroke,w);
  }
  function skinArm(S,E,W,far=false,handAngle=null){
    const skin=far?P.skinFar:P.skinFill, shirt=far?P.shirtFar:P.shirt;
    const upper=p(S,E,.38), fore=p(E,W,.46);
    let g=tube([p(S,E,.18),upper,E,fore,W],[6.8,6.7,5.1,4.9,3.5],skin,'#aa806e',.45);
    g+=ellipse(E[0],E[1],4.3,4.4,skin);
    g+=tube([S,p(S,E,.16),upper],[9.1,9,7.3],shirt,'#5d9284',.6);
    g+=segment(add(upper,mul(norm(u(sub(E,S))),5.5)),add(upper,mul(norm(u(sub(E,S))),-5.5)),'#6c9d8d',.65);
    g+=hand(W,E,far,handAngle);
    return g;
  }
  function hand(W,E,far=false,handAngle=null){
    const a=handAngle??angle(E,W);let s=path('M -3.6 -3.4 Q 0 -5.3 4 -3.6 L 9 -2.6 Q 11 -1 9.2 1.2 L 4 3.7 Q .5 5 -3.8 2.8 Z',far?P.skinFar:P.skinFill,'#b18c78',.55);
    s+=path('M 2 -3 Q 4 -6 6 -3','none','#b18c78',.55);
    return group('translate('+xy(W)+') rotate('+f(a)+')',s);
  }
  function sideShoe(A,a=0,far=false){
    let s=path('M -6.2 -6 Q -2.6 -8.2 3.6 -4.8 L 10 -2.6 Q 14 -1.5 19 .5 Q 22 1.7 21.2 5.6 L 20.4 7.7 L -6.4 7.7 Q -8 5.8 -7.1 1.2 Z',far?'#ced8d9':P.shoe,'#829695',.65);
    s+=path('M -7.2 5.4 L 21 5.5 L 20.2 8.5 L -6.4 8.5 Q -8.2 7.1 -7.2 5.4 Z','#bacbc6','#8b9d98',.45);
    s+=path('M 3 -2.2 L 7 -1.2 M 6 -3 L 10 -1.8 M 2 -1 Q 4 1 11 1.5','none','#96a9a2',.65);
    s+=path('M -6.2 -4 L -3.3 -3 L -3.1 3','none','#93a8a2',.7);
    return group('translate('+xy(A)+') rotate('+f(a)+')',s);
  }
  function frontShoe(A,turn=0,far=false){
    return group('translate('+xy(A)+') rotate('+f(turn)+')',
      path('M -6.2 -5 Q 0 -8 6 -5 L 9.2 4.5 Q 10 9 0 9.1 Q -10 9 -9.2 4.5 Z',far?'#cbd6d5':P.shoe,'#829695',.7)+
      path('M-9 5.4 Q0 8.1 9 5.4 L8.2 8.5 Q0 11 -8.2 8.5 Z','#becfc9','#8b9d98',.4)+path('M-3 -2.5H3 M-4 0H4 M-4 2.6H4','none','#94aaa2',.65));
  }
  function leg(H,K,A,{far=false,front=false,shoeAngle=0}={}){
    const thigh=p(H,K,.43),calf=p(K,A,.45),fill=far?P.pantsFar:P.pants;
    let g=tube([H,thigh,K,calf,A],[10.5,10.1,7.2,7,4.6],fill,far?'#596d78':'#314755',.55);
    // Remove any visible joint mechanics; the kneecap and ankle are subtle garment seams.
    g+=ellipse(K[0],K[1],6.35,6.6,fill);
    const d=u(sub(K,H)),n=norm(d);
    g+=path('M'+xy(add(p(H,K,.22),mul(n,-5.6)))+' Q'+xy(add(thigh,mul(n,-6)))+' '+xy(add(p(H,K,.82),mul(n,-4.7))),'none',far?'#9aacb4':'#6a8290',.6,'opacity=".48"');
    return g+(front?frontShoe(A,shoeAngle,far):sideShoe(A,shoeAngle,far));
  }
  function top(S,H,front=false){
    const l=len(sub(H,S)),rot=-Math.atan2(H[0]-S[0],H[1]-S[1])*180/Math.PI;
    const L=Math.max(35,l);
    const torso=front?
      'M -18 -1 Q -21 1 -18 12 Q -13 22 -12 '+f(L*.55)+' Q -13 '+f(L*.76)+' -16 '+f(L*.96)+' Q 0 '+f(L+6)+' 16 '+f(L*.96)+' Q 13 '+f(L*.75)+' 12 '+f(L*.55)+' Q 13 22 18 12 Q21 1 18 -1 Q 9 -7 5 -5 Q0 1 -5 -5 Q -9 -7 -18 -1 Z':
      'M -11 -4 Q -16 1 -14 13 Q -13 23 -11 '+f(L*.53)+' Q -12 '+f(L*.74)+' -14 '+f(L*.94)+' Q 0 '+f(L+6)+' 15 '+f(L*.96)+' Q 12 '+f(L*.76)+' 11 '+f(L*.56)+' Q 16 22 16 12 Q 15 1 11 -4 Q4 -9 -1 -5 Q -5 -8 -11 -4 Z';
    let cloth=path(torso,P.shirt,'#628c83',.75);
    cloth+=path(front?'M -6 -4 Q 0 5 6 -4':'M -5 -5 Q 3 3 9 -3','none','#dbe9df',1.25);
    cloth+=path('M -10 '+f(L*.77)+' Q 0 '+f(L*.85)+' 9 '+f(L*.78),'none','#9dcabc',.7,'opacity=".8"');
    cloth+=path('M -13 '+f(L*.94)+' Q 0 '+f(L+3)+' 13 '+f(L*.94),'none','#427c71',1.1);
    return group('translate('+xy(S)+') rotate('+f(rot)+')',cloth);
  }
  function headSide(C,S){
    const rot=Math.atan2(C[0]-S[0],S[1]-C[1])*180/Math.PI;
    let h=path('M -6 -14 Q 4 -18 10 -10 Q 12 -6 12 -3 L 15 -.2 Q 15 1.5 12 2.1 L 11.5 6 Q 11.5 10 6 13 Q -1 16 -8 11 Q -13 4 -12 -5 Q -12 -11 -6 -14 Z',P.skinFill,'#b78b73',.55);
    h+=ellipse(-11.8,-7.8,6.8,7.1,'url(#av-hair)');
    h+=path('M -12 4 Q -16 0 -15 -7 Q -13 -16 -4 -19 Q 7 -20 12 -10 L 10 -7 Q 7 -9 5 -13 Q 1 -5 -9 -4 L -9 6 Z','url(#av-hair)','#554139',.45);
    h+=path('M-11 -10 Q -7 -17 3 -17 M -13 -5 Q -8 -13 -2 -14','none','#9a8069',.6,'opacity=".55"');
    h+=ellipse(-6,-.3,2.8,4.0,'#e3b397');
    h+=path('M -7 -1 Q -5 -3 -4 0','none','#a97e69',.55);
    h+=path('M 4 -5 Q7 -6 9 -5.2 M 5.8 -2.9 L8.4 -2.8','none','#604c42',.7);
    h+=ellipse(7.3,-2.1,.75,.85,'#554139');
    h+=path('M 8.8 7.1 Q 10 7.6 11.2 7.1','none','#9d6f61',.7);
    return group('translate('+xy(C)+') rotate('+f(rot)+')',h);
  }
  function headFront(C){
    let h=ellipse(-10,-13,6.6,7.5,'url(#av-hair)');
    h+=ellipse(-11.4,0,2.6,4.2,'#dbad91')+ellipse(11.4,0,2.6,4.2,'#dbad91');
    h+=path('M-11 -10 Q -7 -17 0 -17 Q 9 -16 11 -10 L 11 2 Q10 11 3 14 Q0 16 -3 14 Q -11 10 -11 2 Z',P.skinFill,'#b58e77',.5);
    h+=path('M -13 -1 Q-16 -13 -7 -18 Q0 -21 8 -17 Q15 -13 13 -1 L10 -4 L9 -10 Q4 -14 1 -12 Q-4 -8 -10 -9 L-11 -2 Z','url(#av-hair)','#554139',.45);
    h+=path('M -10 -12 Q-2 -18 7 -15','none','#9d816b',.65,'opacity=".6"');
    h+=path('M-8 -3 Q-5 -4 -2.4 -3 M2.4 -3 Q5 -4 8 -3 M-7 -.5 H-3.5 M3.5 -.5 H7','none','#655042',.65);
    h+=ellipse(-5.2,.3,.75,.85,'#514139')+ellipse(5.2,.3,.75,.85,'#514139');
    h+=path('M0 0 L-1 5 Q0 5.8 1.2 5 M-3 9 Q0 10.5 3 9','none','#a46f60',.7);
    return group('translate('+xy(C)+')',h);
  }
  function weight(W,E,far=false){
    const a=angle(E,W)+90;let body=rect(-12,-2.3,24,4.6,'#79918a',2)+rect(-13,-7,6.8,14,'url(#av-weight)',2)+rect(6.2,-7,6.8,14,'url(#av-weight)',2);
    body+=rect(-13,-5.7,2,11,'#a4b4ae',1)+rect(11,-5.7,2,11,'#263c41',1);
    return group('translate('+xy(add(W,mul(u(sub(W,E)),4)))+') rotate('+f(a)+')',body);
  }
  function chair(x=122,y=158,w=62,rev=false){
    // Side-view upholstered chair with slightly offset legs, backrest and a seat edge.
    const s=rev?-1:1, X=v=>x+s*v;
    let g=ellipse(x+s*w*.45,F+1,w*.65,6,'url(#av-shadow)');
    g+=segment([X(8)+5,y+4],[X(5)+5,F-2],'#8a9b94',4.6)+segment([X(w-6)+5,y+4],[X(w-2)+5,F-2],'#8a9b94',4.6);
    g+=path('M'+xy([X(4),y])+' L'+xy([X(0),F-2])+' M'+xy([X(w-4),y])+' L'+xy([X(w+3),F-2]),'none','#546d66',5.8);
    g+=path('M'+xy([X(6),F-21])+' L'+xy([X(w-4),F-21]),'none','#82978d',2.4);
    g+=path('M'+xy([X(2),y])+' L'+xy([X(-2),y-63])+' L'+xy([X(7),y-72])+' L'+xy([X(11),y-7])+' Z','url(#av-chair)','#536b65',.6);
    g+=rect(Math.min(X(-4),X(10)),y-69,14,37,'url(#av-cushion)',5,'stroke="#718d85" stroke-width=".7"');
    g+=rect(Math.min(X(0),X(w)),y-3,w,8,'url(#av-cushion)',3,'stroke="#647f77" stroke-width=".8"');
    g+=rect(Math.min(X(2),X(w-2)),y+3,w-4,4,'#49665e',1);
    return g;
  }
  function mat(pillow=false){
    let g=ellipse(201,F+1,150,8,'url(#av-shadow)')+path('M 60 208 L 330 208 L 345 219 Q346 222 342 223 L48 223 Q45 222 46 219 Z','url(#av-mat)','#9abaad',.7);
    g+=path('M57 213 H334 M53 218 H339','none','#b7d4c0',.6);
    if(pillow){g+=path('M 79 204 Q82 201 89 201 L114 201 Q119 202 120 207 L120 210 H77 L78 205 Z','#e5e9df','#c0cfc4',.8);}
    return g;
  }
  function wall(x=305){
    return path('M'+x+' 29 H'+(x+27)+' V218 H'+x+' Z','#e1e9e3','#bdcec3',.7)+
      path('M'+(x+2)+' 29 H'+(x+6)+' V218 H'+(x+2)+' Z','#bbcec4','none')+
      path('M'+(x+7)+' 211 H'+(x+27),'none','#a8bcb1',1.5);
  }
  function anchor(x=302,y=110){
    return rect(x-2,40,12,F-40,'#d5e3dc',2,'stroke="#b0c4ba" stroke-width=".65"')+
      rect(x-4,y-5,9,10,'#819c92',2)+ellipse(x,y,3,3,'#4e6964');
  }
  function band(w,a,far=false){
    let w0=add(w,[3,0]),a0=add(a,[-1,far?-1:1]),mid=p(w0,a0,.52);
    return path('M'+xy(w0)+' Q'+xy(add(mid,[0,1.7]))+' '+xy(a0),'none',far?'#bfab7e':P.band,far?1.5:2.8);
  }
  function joint(A,B,L1,L2,sign=-1){
    const delta=sub(B,A), raw=len(delta),d=clamp(raw,Math.abs(L1-L2)+.1,L1+L2-.1),e=u(delta);
    const a=(L1*L1-L2*L2+d*d)/(2*d),b=Math.sqrt(Math.max(0,L1*L1-a*a));
    return add(add(A,mul(e,a)),mul(norm(e),sign*b));
  }
  const behind=a=>add(a,[6.5,-1.2]), frontOffset=a=>add(a,[-6.5,.8]);
  function profile({S,H,K,A,E,W,C,farLeg,farArm,far=true,shoeAngle=0,weights=false,handAngle=null}){
    const fk=farLeg?.K||behind(K),fa=farLeg?.A||behind(A),fe=farArm?.E||behind(E),fw=farArm?.W||behind(W);
    let g='';
    if(far)g+=leg(behind(H),fk,fa,{far:true,shoeAngle:farLeg?.shoeAngle??shoeAngle});
    if(far)g+=skinArm(behind(S),fe,fw,true,handAngle)+(weights?weight(fw,fe,true):'');
    g+=leg(H,K,A,{shoeAngle});
    // Neck is short and hidden naturally under the neckline and jaw.
    g+=tube([S,p(S,C,.56)],[7,5.4],P.skinFill,'#b88c73',.4);
    g+=top(S,H,false);
    g+=skinArm(S,E,W,false,handAngle)+(weights?weight(W,E):'');
    g+=headSide(C,S);
    return g;
  }
  function standingFront(t,k){
    const side=k==='hip',shift=side?-4*t:-9*t;
    const center=207+shift,S=[center,70],H=[center,124],C=[center,45],
          lh=[center-9,124],rh=[center+9,124],leftA=[190,208],leftK=add(p(lh,leftA,.5),[-.8,-1]);
    const angleDeg=side?5+19*t:4;
    const rightA=side?add(rh,[Math.sin(rad(angleDeg))*84,Math.cos(rad(angleDeg))*84]):p([226,208],[223,189],t);
    const rightK=side?add(rh,[Math.sin(rad(angleDeg))*44,Math.cos(rad(angleDeg))*44]):p([222,166],[219,159],t);
    const ls=[center-17,72],rs=[center+17,72],lw=[144,101],le=joint(ls,lw,33,31,-1),re=[center+26,112],rw=[center+19,142];
    let g=chair(140,160,62,true);
    g+=ellipse(200,F-1,67,6,'url(#av-shadow)');
    g+=leg(lh,leftK,leftA,{front:true,shoeAngle:-3})+leg(rh,rightK,rightA,{front:true,shoeAngle:side?-angleDeg*.25:0});
    g+=tube([S,p(S,C,.56)],[8,6],P.skinFill,'#b88c73',.4);
    g+=top(S,H,true);
    g+=skinArm(ls,le,lw)+skinArm(rs,re,rw)+headFront(C);
    return g;
  }
  const names={
    sit:['侧面','坐稳','站起'],
    bridge:['侧面','仰卧准备','臀部抬起'],
    wall:['侧面','手臂伸展','靠近墙面'],
    curl:['侧面','手臂下放','弯举'],
    calf:['侧面','脚跟落地','脚跟抬起'],
    hip:['正面','双脚站稳','向外抬腿'],
    knee:['侧面','自然屈膝','舒适范围伸膝'],
    row:['侧面','手臂前伸','拉向身体'],
    press:['侧面','屈肘落下','向上推'],
    hamCurl:['侧面','双脚站稳','缓慢屈膝'],
    heelSlide:['侧面','仰卧屈膝','脚跟滑出'],
    balance:['正面','双脚站稳','保持平衡']
  };
  function render(k,value,side=0){
    const t=clamp(value,0,1);
    let g='',S,H,K,A,E,W,C,farLeg,farArm,shoeAngle=0,weights=false,handAngle=null;
    if(k==='hip'||k==='balance')return standingFront(t,k);
    const seated=()=>{H=[157,149];S=[158,96];C=[158,70];return 0;};
    const seatedFeet=()=>{K=[201,150];A=[205,208];};
    if(k==='sit'){
      g=chair(124,159,65);
      const go=t<.48?p([156,150],[181,133],t/.48):p([181,133],[202,114],(t-.48)/.52);
      H=go; S=t<.48?p([176,100],[209,87],t/.48):p([209,87],[203,64],(t-.48)/.52);
      C=add(S,mul(u(sub(S,H)),26));
      A=[208,208];K=joint(H,A,49,45,-1);
      W=t<.5?p([213,121],[231,109],t/.5):p([231,109],[227,110],(t-.5)/.5);
      E=joint(S,W,31,30,1);
      g+=ellipse(199,F,56,6,'url(#av-shadow)');
    }else if(k==='wall'){
      g=wall(305);
      A=[182,208];const a=rad(20+t*13),d=[Math.sin(a),-Math.cos(a)];
      H=add(A,mul(d,94));S=add(H,mul(d,50));K=add(A,mul(d,46));C=add(S,mul(d,26));
      W=[300,105];E=joint(S,W,34,33,1);handAngle=-90;
      farArm={E:behind(E),W:[300,99]};
      g+=ellipse(218,F,88,6,'url(#av-shadow)');
    }else if(k==='curl'){
      seated();seatedFeet();g=chair(136,159,67);
      E=[162,130];const a=rad(mix(82,-73,t));W=add(E,[32*Math.cos(a),32*Math.sin(a)]);
      weights=true;g+=ellipse(179,F,65,6,'url(#av-shadow)');
    }else if(k==='calf'){
      g=chair(271,160,66,false);
      shoeAngle=t*27;const theta=rad(shoeAngle),toe=[220,218],local=[20.6,8.5];
      const rotated=[local[0]*Math.cos(theta)-local[1]*Math.sin(theta),local[0]*Math.sin(theta)+local[1]*Math.cos(theta)];
      A=sub(toe,rotated);const delta=sub(A,[199.4,209.5]);
      H=add([200,115],delta);S=add([203,65],delta);K=add([199,161],delta);C=add([204,40],delta);
      W=[274,94];E=joint(S,W,38,39,1);
      g+=ellipse(211,F,68,6,'url(#av-shadow)');
    }else if(k==='hamCurl'){
      g=chair(271,160,66,false);
      H=[204,120];S=[204,68];C=[204,43];K=[205,164];
      const a=rad(mix(90,163,t));
      A=add(K,[44*Math.cos(a),44*Math.sin(a)]);
      shoeAngle=mix(0,72,t);
      farLeg={K:behind(K),A:[211,208],shoeAngle:0};
      W=[274,94];E=joint(S,W,38,39,1);
      farArm={E:behind(E),W:[278,92]};
      g+=ellipse(204,F,65,6,'url(#av-shadow)');
    }else if(k==='knee'){
      seated();seatedFeet();g=chair(136,159,67);
      // Work one side; the far foot stays planted.
      farLeg={K:[207,151],A:[211,207],shoeAngle:0};
      const a=rad(mix(86,9,t));A=add(K,[58*Math.cos(a),58*Math.sin(a)]);shoeAngle=mix(0,-67,t);
      E=[175,130];W=[196,146];g+=ellipse(182,F,65,6,'url(#av-shadow)');
    }else if(k==='row'){
      seated();seatedFeet();g=chair(136,159,67)+anchor(302,109);
      W=p([220,108],[170,124],t);E=joint(S,W,32,31,1);
      farArm={E:behind(E),W:behind(W)};
      g+=band(farArm.W,[302,108],true)+band(W,[302,111]);
      g+=ellipse(184,F,66,6,'url(#av-shadow)');
    }else if(k==='bridge'||k==='press'||k==='heelSlide'){
      g=mat(true);
      S=[134,196];H=k==='bridge'?p([187,195],[180,177],t):[187,195];C=[106,196];A=k==='bridge'?[240,208]:[248,208];
      K=joint(H,A,50,50,-1);
      if(k==='bridge'){E=[165,207];W=[194,208];}
      else if(k==='press'){
        // Neutral-grip press, upper arm rests low at start; move through a controlled arc.
        W=p([161,162],[134,133],t);E=joint(S,W,32,32,1);
        // The elbow is behind the hand during descent, never pushed below the mat.
        if(E[1]>208)E[1]=208;
        weights=true;
      }else{
        // One foot stays planted while the other heel glides along the mat.
        // Alternate near/far legs each full cycle; the hips, shoulders and head are fixed.
        E=[160,206];W=[188,208];
        const startA=[248,208],endA=p(startA,[284,208],t);
        const FH=behind(H),FA=behind(startA);
        if(side){
          A=startA;K=joint(H,A,50,50,-1);
          const moved=behind(endA);
          farLeg={K:joint(FH,moved,50,50,-1),A:moved,shoeAngle:0};
        }else{
          farLeg={K:joint(FH,FA,50,50,-1),A:FA,shoeAngle:0};
          A=endA;K=joint(H,A,50,50,-1);
        }
        farArm={E:behind(E),W:behind(W)};
        // A restrained core highlight and direction indicator, not an exaggerated crunch.
        const pulse=ellipse(167,183,16,7,'url(#av-corePulse)','opacity=".32"');
        g+=path('M257 229 H291 M286 225 L291 229 L286 233','none','#709886',1.3,'opacity=".75"');
        return g+profile({S,H,K,A,E,W,C,farLeg,farArm})+pulse;
      }
    }else return '';
    return g+profile({S,H,K,A,E,W,C,farLeg,farArm,shoeAngle,weights,handAngle});
  }
  function scene(){
    return rect(0,0,V[0],V[1],'url(#av-wall)')+
      path('M0 172 H400 V249 H0 Z','url(#av-floor)')+
      path('M0 172 H400','none','#d5e3d9',1)+
      path('M0 219 H400 M132 172 L87 249 M268 172 L313 249','none','#d9e3dc',.55,'opacity=".55"')+
      path('M53 34 H86 Q90 34 90 38 V129 H53 Z','#f7faf6','#e0e9df',.7,'opacity=".8"')+
      path('M64 34 V129 M78 34 V129','none','#dbe8de',.7);
  }
  const api={
    defs,scene,render,labels:k=>{const n=names[k]||['侧面','准备','完成'];return{view:n[0],fromLabel:n[1],toLabel:n[2]};},
    fullSVG(k,t,side=0){return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 249" width="800" height="498">'+defs()+scene()+render(k,t,side)+'</svg>';}
  };
  global.HomeFitAvatar=api;
})(typeof globalThis!=='undefined'?globalThis:this);
