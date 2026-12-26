// Small, original vector postcards. All coordinates are local to the illustration.
const repeat = (n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const group = (x,y,s,body,angle=0)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${s})">${body}</g>`;
const path = (d,fill,stroke='none',width=1)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const line = (d,stroke='#21504d',w=2)=>path(d,'none',stroke,w);
const dot = (x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const oval = (x,y,a,b,c)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}"/>`;
const rect = (x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const stroke = '#1c4348', milk='#fff9e7', dark='#1e534c', coral='#ef653d';
function svg(w,h,body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false" fill="none" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
}
function pine(x,y,z,c=dark) {
  return group(x,y,z,rect(-2,-40,4,41,'#725943')+
    path('M0-85 -14-55 -7-57 -20-33 -11-36 -25-8Q0-4 25-8L12-35 20-33 8-56 14-55Z',c)+
    line('M-2-65v52m-9-33 9 7m10 12-10 8','#ffffff35',1.5));
}
function tree(x,y,z,c='#9caf57',ink='#6d563a') {
  return group(x,y,z,[[0,-51,20],[10,-38,18],[-12,-39,16],[1,-35,18]].map(([a,b,r])=>dot(a,b,r,c)).join('')+
    line('M0 0V-54m-13 12 13 10 11-12M-6-52l6 6',ink,2.6)+
    line('M-13-56l3-3m25 26 2-2M7-57l2-1m-24 28-3-2','#ffffff80',2.3));
}
const cloud=(x,y,s,c=milk)=>group(x,y,s,path('M0 0Q2-8 14-7Q17-20 34-15Q53-48 78-15Q95-18 101-7Q112-10 118 0Z',c));
const birds=(x,y,s)=>group(x,y,s,line('M0 5q6-3 11 3 1-8 10-8M32-7q5-2 9 3 1-5 8-6M43 10q3-1 7 2 1-4 6-4',stroke,1.8));
const boat=(x,y,s)=>group(x,y,s,path('M-19 0H21L14 6H-12Z','#94573d')+line('M0-38V0',stroke,1.6)+path('M-3-33-4-3H-18Z',milk)+path('M3-25V-3H16Z','#f48b55')+oval(1,10,16,1.4,'#ffffff90'));
function cottage(x,y,z,tiles){
  return group(x,y,z,rect(-41,-31,82,33,'#fff0c8')+rect(-31,-22,19,24,'#55827e')+rect(3,-21,29,16,'#6da1a2')+rect(16,-21,2,16,milk)+path('M-50-29 -31-53H31L50-29Z',tiles)+rect(21,-60,7,13,tiles));
}
function bush(x,y,z,col) {
  return group(x,y,z,path('M-40 0q0-16 15-15c-3-11 14-20 23-9Q16-38 22-16Q36-17 39 0Z',col));
}
const flowers=(n,w,y,seed)=>repeat(n,i=>{
  const x=(i*117+seed)%w, h=y+Math.round(4*Math.sin(i*3.7)), col=[milk,'#f5b63b','#fd8257'][i%3];
  return line('M'+x+' '+(h+15)+'l-3-13m3 10 4-7','#466946',1.6)+dot(x-3,h,2.9,col);
});
function wagon(){
  const glass='#abd7d8',rim='#fff3ce';
  const tire=()=>dot(0,0,26,'#1b3540')+dot(0,0,17,'#45616a')+dot(0,0,13,rim)+dot(0,0,6,'#de854f')+dot(-1,-1,3,'#fff4d0');
  return oval(142,4,155,8,'#243c4350')+
    line('M40-112H183M60-112v13m106-13v13',stroke,5)+
    rect(57,-133,71,19,'#427a64',7)+rect(87,-140,82,26,'#a3552d',6)+rect(88,-137,81,12,'#d69452',3)+
    line('M103-139v24m48-24v24','#653f31',4)+line('M120-140v-5h18v5',stroke,3)+
    path('M8-31L13-63 29-96Q32-104 44-104H174Q191-104 199-94L232-59 266-51Q279-47 280-36L282-15H5Z','#feefd3',stroke,3)+
    path('M18-60L32-92H64V-60Z',glass,stroke,3)+rect(75,-94,62,37,glass,4)+
    path('M148-94H176Q185-94 194-84L216-60H148Z',glass,stroke,3)+
    path('M75-92H135V-58H75Z','#355963')+line('M75-93H136V-58H75Z',stroke,3)+
    line('M164-66l16-21m6 4-13 17M31-67l13-19','#ffffff99',4)+
    path('M7-55H232L267-49Q282-47 282-34V-12H0V-46Q0-54 7-55Z',coral,stroke,3)+
    rect(5,-37,274,17,'#dc4a29',3)+rect(0,-20,282,8,'#c84427',2)+
    path('M3-43H275V-39H3Z','#ffc063')+line('M141-53v34h59l16-31M80-50l11 31h50','#a73d2d',2)+
    rect(150,-50,15,4,stroke,2)+rect(90,-50,15,4,stroke,2)+rect(203,-67,16,10,'#c04423',4)+
    rect(260,-45,17,15,'#fff7bd',5)+rect(2,-49,7,17,'#af332a',2)+rect(-4,-24,23,10,'#f5e7bd',4)+rect(253,-23,34,10,'#eee3c4',3)+
    group(54,-14,1,tire())+group(229,-14,1,tire())+
    path('M86-57L96-74 121-65 129-56Z','#df995b')+
    path('M100-72Q85-81 61-81L70-74 58-70Q79-74 98-64Z','#ec4f34')+
    '<image href="./guri.svg" x="71" y="-119" width="68" height="68" transform="rotate(8 105 -85)"/>'+
    rect(83,-59,15,9,'#eead71',4)+rect(112,-59,15,9,'#eead71',4);
}
export function panorama(){
  return svg(1200,276,
    rect(0,0,1200,276,'#f6edd7')+path('M0 244C441 254 506 41 722 70S1025 11 1200-18V275H0Z','#f9eac9')+
    dot(941,86,56,'#ffa65b')+cloud(984,66,.89)+cloud(564,89,.68)+cloud(813,54,.43)+birds(698,55,.83)+
    path('M326 192Q565 126 647 97Q694 82 796 123Q921 134 1023 83Q1100 51 1200 99V202Z','#a1c8bc')+
    path('M461 203Q522 168 678 142Q730 136 813 103T1017 125Q1090 48 1200 31V190Z','#73aaa5')+
    path('M478 213Q607 134 687 148Q802 171 873 148Q971 109 1120 101L1200 66V192Z','#397e7c')+
    repeat(48,i=>pine(727+10*i,167+6*Math.cos(i/8),.18+.15*Math.sin(i*15)**2,'#397e7c'))+
    rect(582,165,618,107,'#94d1cd')+
    repeat(26,i=>rect(600+i*39%555,169+i*7%40,12+i%5*6,1.5,i%3?'#fff9e6b0':'#559e9945',2))+
    boat(970,174,.65)+boat(742,177,.46)+
    path('M0 231C125 216 253 277 530 174Q628 147 734 184Q651 181 623 222H0Z','#b6c67e')+
    path('M0 219Q158 211 290 256Q410 218 566 205L995 205Q1120 132 1200 152V276H0Z','#8fae62')+
    cottage(1067,163,.84,'#c45935')+cottage(1113,164,.6,stroke)+tree(1037,167,.84,'#cf7c36')+
    pine(1100,178,1.3,'#336951')+pine(1134,176,1.87)+pine(1192,191,2.45,'#224e49')+pine(1164,191,1.37,'#3c7760')+
    pine(575,202,.91,'#507d55')+pine(598,209,1.34)+pine(648,195,.7,'#508b65')+
    repeat(6,i=>bush(596+i*28,220-i*4,.92-i*.08,i%2?'#547e48':'#76a25d'))+
    path('M255 276Q432 220 660 215Q1005 206 1200 215V276Z','#f7d593')+
    path('M302 276Q415 247 590 240T1200 228V261Q794 245 581 276Z','#c19669')+
    line('M577 258q26-6 50-6m38-4h48m102-7h46m85-1h49m65-1h48','#fff4cc',3)+
    group(727,222,.91,wagon())+
    bush(1109,211,.9,dark)+bush(1183,218,1.5,'#275a41')+bush(1154,218,.9,'#62904a')+
    path('M0 239Q131 248 365 276H0ZM641 276Q845 224 1012 260Q1107 246 1200 254V276Z','#4a804e')+
    group(732,246,1,flowers(21,456,14,31))+group(0,233,1,flowers(12,194,18,6))+
    bush(518,283,1.1,'#558851')+bush(473,288,1.27,'#26584a')+bush(1090,286,1.12,dark)+bush(1204,277,2.1,'#214e40')+
    group(426,254,1,flowers(9,131,11,12)) );
}

function hanok(x,y,z,roof,wall,gate=false){
  const timber='#8b4d33', paper='#fff3d7';
  return group(x,y,z,
    rect(-112,-5,224,10,'#ae9678')+rect(-102,-58,204,54,wall)+
    repeat(7,i=>rect(i*33-102,-51,6,50,timber))+
    repeat(6,i=>group(-94+33*i,-44,1,
      rect(0,0,23,38,gate?'#704537':'#41727a')+rect(2,3,19,29,gate?'#a56438':paper)+
      repeat(3,n=>rect(6+n*5,3,1,30,timber))+repeat(4,n=>rect(2,n*6+7,19,1,timber))))+
    path('M-110-55H110L106-43H-106Z',timber)+rect(-110,-48,220,2,'#d99c60')+
    path('M-130-62Q-96-59-68-85Q0-81 68-85Q96-59 130-62Q89-45 0-48Q-89-45-130-62Z',roof)+
    repeat(21,i=>line('M'+(i-10)*6.9+' -82L'+(i-10)*10.6+' '+(-53-(i-10)**2*.05),'#ffffff45',2))+
    line('M-74-89Q-52-82 0-83Q52-82 74-89M-129-61Q-101-51 0-51Q101-51 129-61',roof,5)+
    line('M-129-63Q-97-54 0-54Q97-54 129-63','#f7cd9280',2)+
    rect(-93,-3,186,6,'#875638')+rect(-37,3,74,5,'#c9b798')+rect(-43,8,86,5,'#e1c9ac'));
}
function bench(x,y,s) {
  return group(x,y,s,line('M-26 0v-22M26 0v-22','#244947',3)+rect(-32,-20,64,6,'#ac5a36')+rect(-34,-11,68,6,'#db8846'));
}
function framing(i){
  return repeat(5,j=>group(j*24-9,170,.94-i*.06-j*.08,bush(0,6,.98,[dark,'#649452','#98aa53'][(j+i)%3])))+
    repeat(4,j=>bush(401-j*20,175,1.4-j*.26,['#7f9d55',dark,'#42795a'][(i+j)%3]))+
    group(4,0,1,flowers(8,90,155,i))+group(346,0,1,flowers(5,53,153,8));
}
function postcard(kind) {
  const styles={
    lake:       ['#c6e8ef','#5ba7b5','#478880','#95c6bc','#479679'],
    reservoir:  ['#fbe1b4','#78b0ba','#5b85a0','#adbbc7','#2f746b'],
    sea:        ['#c1e9ed','#46b1c0','#5398ae','#9bced4','#2d7d81'],
    terrace:    ['#ffdfb3','#68a4a5','#507b84','#c5a69b','#2e706d'],
    hanok:      ['#ffe1bc','#efbb80','#b1835b','#e6af75','#ac5530'],
    persimmon:  ['#ffefce','#d9ad72','#b5a86e','#f1c390','#cd7632'],
    gardenhouse:['#ffe7d3','#a6b16b','#81a281','#e6b5a3','#839c5a'],
    bluehouse:  ['#c8e1f0','#bdc988','#7ca685','#a7c4c1','#599565'],
    palace:     ['#fcdfaa','#d4a057','#bd7f4b','#ddb67f','#ae5632'],
    valley:     ['#c9e8e1','#abbd67','#549389','#8bb6a8','#348373'],
    art:        ['#f5d4b3','#ccd099','#dc9b71','#e8b693','#c97a43'],
    stream:     ['#cde5e2','#7cb2a5','#538876','#95b593','#356a52'],
    arboretum:  ['#e0ece0','#86a765','#5a8965','#a5c594','#45775e'],
    blooms:     ['#f9e1dc','#bcc38b','#9da987','#d4b9af','#cc8474'],
    glass:      ['#c7e9e5','#a4b768','#60a177','#afcd9f','#548965'],
    retro:      ['#f8e9c7','#abb972','#92ac8b','#b7cbbc','#688d5e'],
    cabin:      ['#f8e4b3','#b6bb75','#677c59','#b5b78d','#758847'],
    cottage:    ['#fff1c8','#b5bd6c','#659878','#adc498','#8eae56'],
    veranda:    ['#c5e5e4','#a1b983','#6c9e87','#90b9a1','#729943']
  };
  const [sky,land,mid,far,leaf]=styles[kind];
  const i=Object.keys(styles).indexOf(kind);
  const sunset = [1,3,4,5,8,10,16].includes(i);
  const s= i%2===0?269:116;
  let a=rect(0,0,400,170,sky)+dot(s,48,i%3?24:30,sunset?'#fa9256':'#ffbc50')+
    cloud(i%2?142:54,44,.65)+cloud(i%2?230:273,62,.52)+birds(i%2?174:179,29,.62)+
    path('M0 73Q66 '+(i%4*11)+' 124 56T248 55Q335 2 400 65V119H0Z',far)+
    path('M0 '+(i%2?27:75)+'Q45 36 117 76T257 79Q330 35 400 '+(i%2?60:22)+'V141H0Z',mid)+rect(0,101,400,70,land);
  if(i<4 || kind==='stream'){
    a+=path('M0 69Q51 57 110 93L159 104H0ZM400 48Q301 94 230 103L400 105Z',leaf)+
       repeat(16,j=>rect((21+j*57)%350,106+j*11%49,12+j*7%40,1.8,'#ffffff94',1))+
       repeat(10,j=>pine(8+j*10,99,.16+.4*Math.cos(j*.75)**2,leaf));
    if(kind==='stream'){
      a+=pine(37,142,1.55)+tree(300,116,1.53,'#729457')+tree(380,132,1.48,'#46765d')+bush(317,118,1.4,'#62815a')+oval(151,140,34,6,'#54847a')+oval(139,137,14,5,'#9d9d7b')+oval(162,135,8,7,'#6a7772');
    } else {
      a+=boat(i%2?110:234,i%2?119:124,i%2?.85:1.23)+boat(i%2?177:181,110,.52);
      if(i>=2) {
        a+=line('M0 140H400M10 148H390',milk,5)+repeat(11,j=>rect(18+j*38,139,4,31,milk));
        const palm=(x,z)=>group(x,170,z,path('M-5 0Q16-67 0-113L6-112Q25-57 5 0Z','#965135')+repeat(8,j=>group(1,-113,.88,path('M0 0Q33-32 63 6Q30-2 0 4Z',j%2?'#266854':'#46895d'),j*45-12)));
        a+=palm(373,1.12)+palm(38,.83)+path('M66 150h108l-13 20H80Z','#c98347')+line('M120 150V74',milk,3)+path('M62 97Q119 44 181 97Z',coral)+path('M94 97Q120 43 149 97Z',milk);
      }else{
        a+=pine(366,141,1.5)+pine(327,141,.87,'#246961')+pine(34,122,1,'#347365')+
          path('M0 137Q49 120 102 147Q164 166 400 132V170H0Z',i?'#b19c57':'#95b66c')+
          bench(i?275:108,157,1.07);
      }
    }
  } else if(i<9) {
    a+=tree(60,124,1.6,leaf)+tree(324,118,1.23,leaf)+bush(72,132,1.55,'#68884b')+bush(329,131,1.6,'#849340')+
      path('M183 120 236 120 336 170 100 170Z','#edce9c');
    if(kind==='palace')a+=hanok(205,85,.75,stroke,'#ffd790');
    a+=hanok(i===5?243:198,i===8?139:132,[1.06,.8,.88,1.13,1.12][i-4],i===7?'#315979':'#334957',milk,i===5||i===6);
    if(kind==='persimmon') {
      a+=tree(58,156,1.9,'#c1873b')+line('M-15-1Q118 30 204 6M72 13Q83 31 126 44m40-34 29 21M130 13l11 10','#673f2d',7)+
        [[51,19],[93,48],[121,57],[142,34],[193,45],[180,11],[14,55],[47,70],[79,88]].map(([x,y])=>group(x,y,1,line('M0-13v10','#69472b',2)+oval(0,0,11,9,'#f36c29')+path('M-8-8l9 3 8-4-5 0-4-4-2 4Z','#406438')+line('M-6-2v3','#ffbe68',2))).join('')+
        bush(298,161,1.12,leaf);
    } else if(i===4){
      a+=tree(340,151,1.68,'#de632d')+tree(30,151,1.32,'#f1a137')+tree(383,142,1.24,'#b24b29')+
         repeat(17,j=>dot(78+j*16,146+8*Math.sin(8*j),2.1,j%3?'#c8652e':'#fbebbc'));
    } else {
      a+=pine(352,143,1.22)+tree(62,149,1.4,i===6?'#e68b89':leaf);
    }
  } else {
    a+=path('M0 136Q114 102 400 128V170H0Z',i===10?'#c0ab5f':'#9ab964')+
      repeat(6,j=>pine(20+66*j,114,.36+.39*(1+Math.cos(6*i+j)),leaf))+
      path('M103 170Q169 145 189 119H219Q226 146 299 170Z','#eacf98');
    if(kind==='art'){
      a+=tree(64,145,1.45,'#dc6b38')+tree(348,154,1.75,'#b5572c')+
        path('M166 144 182 39 257 96 204 100 198 79 223 97 235 108 172 62 197 145Z','#e7512c')+rect(143,143,120,8,stroke)+bench(292,150,.8);
    }else if(kind==='glass'||kind==='arboretum'){
      a+=path('M85 135V78L197 26 314 78V135Z','#b2ded4',milk,5)+
        repeat(9,j=>tree(112+j*22,134,.45+.23*Math.cos(j*8),j%2?dark:'#7b9a3f'))+
        repeat(9,j=>line('M'+(98+25*j)+' 134V79L197 26',milk,3))+line('M85 78H314M85 105H314',milk,4)+rect(177,88,40,46,stroke)+
        bush(95,140,1.4,leaf)+bush(305,140,1.3,dark);
    }else if(kind==='valley'){
      a+=cottage(143,114,.8,coral)+tree(325,149,1.36,dark)+pine(288,128,1.15,'#376c53')+bench(221,148,1.05);
    }else{
      a+=cottage(198,131,1.55,kind==='retro'?stroke:'#ac5133')+tree(105,143,1.37,leaf)+tree(297,145,1.6,leaf)+bush(276,145,1.11,'#417756')+
         repeat(9,j=>rect(145+j*12,81,12,15,j%2?milk:coral,2))+bench(79,151,.84);
      if(kind==='blooms')a+=repeat(20,j=>dot(289+29*Math.cos(j*6),69+23*Math.sin(j*3.4),5,'#ffb69a'));
    }
  }
  return a+framing(i);
}


const foods=['croissant','donut','bakery','tea','books','tart','sandwich','pasta','brunch','soup','coffee'];
function stillLife(kind) {
  const i=foods.indexOf(kind);
  const paper=['#f5d395','#f4c8b9','#e3ca94','#c0d5b7','#bed7d7','#fee3b1','#efb993','#f3cc99','#e5d89e','#f5c7a9','#d8c6b9'][i];
  const napkin=['#df7f55','#cc777d','#9f7747','#427768','#468497','#e79756','#ba5a44','#d68448','#a99f32','#d75e37','#9d6345'][i];
  const cup=(x,y,s)=>group(x,y,s,
    oval(5,6,55,55,'#98532d50')+dot(0,0,55,'#e5e2c9')+dot(-1,-1,50,milk)+dot(1,1,41,'#d0c3a0')+rect(20,-7,30,15,milk,6)+dot(0,0,36,'#fffef3')+
    dot(0,0,31,kind==='tea'?'#ad542d':'#7b402c')+dot(0,0,27,kind==='tea'?'#d3894a':'#b56736')+
    (i===3?dot(-7,-7,15,'#fccc59')+dot(-7,-7,12,'#f89a31'):
    repeat(3,j=>group(0,6-j*5,1-j*.22,path('M0 10C-55-23-5-13 0-4C9-13 46-23 0 10Z','#fae1af')))),24);
  const tart=(x,y,s)=>group(x,y,s,dot(1,4,34,'#984e2f')+dot(0,0,34,'#db8137')+dot(0,0,28,'#ffc347')+
    repeat(11,j=>dot(18*Math.cos(j*7),14*Math.sin(j*8),j%4+2,'#ae4d20')));
  const bread=(x,y,s,r)=>group(x,y,s,oval(0,3,57,24,'#9a512f')+oval(0,0,57,24,'#e48c3e')+
    repeat(4,j=>group(j*21-35,0,1,oval(0,0,4,16,'#ffce80'),27)),r);
  let a=rect(0,0,400,170,paper)+group(203,100,1,rect(-141,-99,280,194,napkin,4)+
    repeat(15,j=>rect(-135+j*19,-99,8,194,'#ffffff33'))+repeat(10,j=>rect(-141,-99+j*20,280,9,'#ffffff40')),-13)+
    oval(157,96,82,76,'#63351750')+dot(152,86,77,milk)+dot(152,86,65,'#dcdfc7')+dot(151,85,63,'#fbf3dc')+
    cup(283,80,.9);
  if(i===0) a+=group(151,78,1,
    path('M-59 48Q-81-14-33-30Q-2-64 32-30Q80-18 61 44Q36 58 19 8Q0-1-23 13Q-54 60-59 48Z','#a75828')+
    [-2,-1,0,1,2].map(j=>group(j*23,Math.abs(j)**2*9,1-Math.abs(j)*.13,path('M-24-32Q0-45 24-32L14 14Q1 24-14 14Z','#ea963c','#ae5729',3)+line('M-13-26Q0-33 13-26M-9-18Q0-22 10-18','#ffce68',4),j*22)).join(''),-15);
  else if(i===1) a+=repeat(3,j=>group([123,183,146][j],[66,67,115][j],1,dot(0,3,32,'#a8592c')+dot(0,0,32,'#e19643')+
    dot(0,0,28,['#894939','#eea0a0','#f2c473'][j])+dot(0,0,10,'#98542e')+dot(1,2,8,milk)+repeat(15,k=>group(20*Math.cos(k*2),20*Math.sin(k*2),1,rect(0,0,6,2,k%2?milk:'#f79074',1),k*38))));
  else if(i===2) a+=bread(131,77,1.08,-52)+bread(169,94,1.03,-52);
  else if(i===3) a+=cup(155,81,1.05)+line('M249 144l85-40','#704927',6)+oval(331,105,15,11,'#93653b');
  else if(i===4) a+=group(147,88,1,rect(-83,-55,164,114,'#214f5b',5)+rect(-78,-59,154,110,milk,5)+rect(-3,-59,5,111,'#ded5b7')+
    repeat(8,j=>rect(-66,-44+j*10,53,2,'#ac997a')+rect(10,-44+j*10,54,2,'#ac997a'))+rect(26,-61,10,51,coral),-11);
  else if(i===5) a+=tart(125,65,.85)+tart(181,72,.92)+tart(139,113,.91);
  else if(i===6) a+=group(142,85,1,repeat(2,j=>group(j*10,-16+j*33,1,rect(-50,-18,102,40,'#a25026',17)+rect(-48,-20,99,23,'#5e8739',12)+rect(-45,-28,94,20,'#c84c2e',9)+rect(-51,-37,103,31,'#ebb961',12)+line('M-39-29H37','#ffdb85',4))),-27);
  else if(i===7) a+=dot(153,86,51,'#b84f29')+repeat(20,j=>group(152,86,1,oval(j%8,0,42,17,'none')+line('M-41 0Q0 35 40 0Q13-34-40 0','#efae4f',3),j*23))+repeat(8,j=>group(153+39*Math.sin(j*5),80+30*Math.cos(j*5),1,oval(0,0,6,11,j%2?dark:'#e45e38'),j*23));
  else if(i===8) a+=group(137,75,1,rect(-38,-36,82,86,'#b86435',12)+rect(-34,-32,74,77,'#f4c67d',9),-12)+oval(160,92,41,35,'white')+dot(158,90,18,'#f6af20')+dot(152,84,4,'#ffdc5e');
  else if(i===9) a+=dot(152,85,53,'#e78c3c')+dot(152,85,44,'#f9b84c')+line('M123 92q14-33 48-11t-24 22q-13-31 25-9',milk,4)+bread(229,134,.6,7);
  else a+=cup(151,83,1.19)+repeat(9,j=>group(240+j*11,134+11*Math.sin(j*4),.68,oval(0,0,7,11,'#693f2a')+line('M-1-8V7','#c49c6b'),j*16));
  return a+group(367,180,1,line('M0 0Q12-48-23-96',dark,3)+
    repeat(8,j=>group(j%2?9-j:-6-j*2,-12-j*10,.92,oval(0,0,9,18,j%2?'#356f52':'#648554'),j%2?43:-50)));
}
// Restaurant tables: a hot main dish in the middle, side dishes and chopsticks on the right.
const feasts={
  grill:['#f3cfa6','#8f5d3b'],rolls:['#d5dfc0','#6f7f4c'],ribs:['#e9c8a4','#7b4a35'],duck:['#f6d9a2','#b0663a'],
  hotpot:['#cfe0dc','#3f7470'],chicken:['#f5dfae','#8a6a34'],eel:['#c9dde0','#476f7d'],clams:['#c6e5ea','#2f7f8d'],
  beef:['#f0d0c0','#5a3a34'],rings:['#e6d3b4','#6b4a5c'],skewer:['#f4d3a0','#9a4a35'],noodle:['#d3e3e6','#3b6472'],
  katsu:['#f3dfb6','#4f6b50'],pizza:['#f7d6b0','#a8553a'],taco:['#fbd9a0','#3c8576'],platter:['#efd3b2','#93482f'],hansang:['#dfe3d2','#5e6c58']
};
function feast(kind){
  const [paper,mat]=feasts[kind];
  const bowl=(x,y,r,rim,fill,top)=>group(x,y,1,oval(2,4,r,r,'#3a231645')+dot(0,0,r,rim)+dot(0,0,r*.8,fill)+top);
  const chives=(n,r,c='#3d7a4a')=>repeat(n,j=>line('M'+(r*Math.cos(j*2.4)*((j%3+1)/3)).toFixed(1)+' '+(r*Math.sin(j*2.4)*((j%3+1)/3)).toFixed(1)+'l'+(j%2?5:-4)+' '+(j%3?4:-5),c,2.4));
  const kimchi=repeat(5,j=>group(8*Math.cos(j*1.3),7*Math.sin(j*1.3),1,path('M-8-4Q0-11 8-3 4 7-6 5Z',j%2?'#d8492b':'#ee7a45'),j*50));
  const slab=(x,y,w,h,r,c1,c2,c3)=>group(x,y,1,rect(-w/2+1,-h/2+3,w,h,'#2a1a1266',h/2.6)+rect(-w/2,-h/2,w,h,c1,h/2.6)+rect(-w/2+3,-h*.16,w-6,h*.3,c2,3)+line('M'+(-w/2+7)+' '+(-h*.3)+'H'+(w/2-7),c3,2),r);
  const X=150,Y=85;
  let a=rect(0,0,400,170,paper)+group(200,88,1,rect(-172,-74,344,152,mat,10)+repeat(7,j=>rect(-172,-70+j*22,344,3,'#ffffff18')),-4);
  const embers=dot(X+3,Y+6,78,'#2a1a1240')+dot(X,Y,78,'#39474a')+dot(X,Y,70,'#7d2f1c')+repeat(26,j=>dot(X+60*Math.cos(j*2.1)*((j%5+1)/5),Y+60*Math.sin(j*2.1)*((j%5+1)/5),3+j%3,j%2?'#f08a3a':'#c84a22'));
  const bars=repeat(11,j=>{const y=-60+j*12,w=Math.sqrt(70*70-y*y);return line('M'+(X-w).toFixed(1)+' '+(Y+y)+'H'+(X+w).toFixed(1),'#c9cfca',2.6);})+line('M'+X+' '+(Y-70)+'V'+(Y+70),'#c9cfca',3);
  const pan=dot(X+3,Y+6,78,'#2a1a1240')+dot(X,Y,78,'#39474a')+dot(X,Y,69,'#56666a');
  const plate=(r=76)=>dot(X+3,Y+6,r,'#2a1a1240')+dot(X,Y,r,milk)+dot(X,Y,r*.84,'#ece5cf');
  if(kind==='grill') a+=embers+bars+repeat(4,j=>slab(X-26+j*17,Y-32+j*21,74,19,-24,'#d98c62','#f6d8bd','#b9603b'))+group(X-38,Y+36,1,oval(0,0,13,10,'#f4ecd4')+oval(0,0,7,5,'#d9c9a0'))+group(X+44,Y-34,1,oval(0,0,12,9,'#f4ecd4')+oval(0,0,6,4,'#d9c9a0'));
  else if(kind==='beef') a+=embers+bars+repeat(5,j=>group(X+[-30,18,-8,-34,24][j],Y+[-34,-30,2,36,32][j],1,rect(-23,-13,48,30,'#2a1a1255',9)+rect(-24,-16,48,30,'#b83a3a',9)+line('M-16-9q8 8 14 2t16 4M-14 3q10-6 16 2t12 0','#f7d3c8',2.6)+rect(-24,-16,6,30,'#f6e3d2',3),[-18,14,-4,10,-14][j]));
  else if(kind==='rings') a+=embers+bars+repeat(9,j=>{const r=j?41:0,t=j*.785;return group(X+r*Math.cos(t),Y+r*Math.sin(t),1,dot(1,3,15,'#2a1a1255')+dot(0,0,15,'#d98a4a')+dot(0,0,10,'#f0b877')+dot(0,0,5,'#8a4a24')+line('M-11-5q4-6 11-6','#f8d7a0',2.4),j*40);});
  else if(kind==='skewer') a+=rect(X-84,Y-54,172,120,'#2a1a1240',12)+rect(X-88,Y-60,172,120,'#39474a',12)+rect(X-79,Y-51,154,102,'#7d2f1c',7)+repeat(12,j=>line('M'+(X-72+j*13)+' '+(Y-51)+'V'+(Y+51),'#c9cfca',2.2))+repeat(5,j=>group(X,Y-38+j*19,1,line('M-74 0H70','#d9b98a',3.2)+repeat(6,k=>rect(-46+k*17,-7,14,14,k%2?'#a5512a':'#8a3d1f',4)+line('M'+(-43+k*17)+' -3h7','#e39a56',2))));
  else if(kind==='noodle') a+=dot(X+3,Y+6,78,'#2a1a1240')+dot(X,Y,78,'#f7f0dd')+dot(X,Y,68,'#e7d39a')+repeat(9,j=>line('M'+(X-50+j*3)+' '+(Y-22+j*6)+'q26-26 50 0t48-4','#fff6dc',5))+repeat(5,j=>group(X+34*Math.cos(j*1.26+.4),Y+34*Math.sin(j*1.26+.4),1,path('M0 12Q-17 4-14-7-8-16 0-16T14-7Q17 4 0 12Z','#d9b48f','#8f6b4a',2)+oval(0,-3,7,5,'#f8a65c'),j*60))+group(X,Y,1,chives(14,46,'#3f8a54'));
  else if(kind==='katsu') a+=plate()+group(X-4,Y+8,1,repeat(6,j=>group(-42+j*17,0,1,rect(-8,-26,16,56,'#2a1a1233',6)+rect(-9,-30,16,56,'#c98436',6)+rect(-6,-25,10,46,'#f3dcc0',4)+repeat(4,k=>dot(-8+(k%2)*14,-24+k*14,1.6,'#e9b566')))),-8)+group(X+40,Y-36,1,repeat(14,j=>line('M-16 '+(-9+j*1.4)+'q14-8 32 '+(j%4),'#bfe0a0',2)));
  else if(kind==='pizza') a+=dot(X+3,Y+6,76,'#2a1a1240')+dot(X,Y,76,'#d9973f')+dot(X,Y,66,'#f7cf6a')+dot(X,Y,62,'#f4b94e')+repeat(9,j=>dot(X+(j?40:0)*Math.cos(j*.785),Y+(j?40:0)*Math.sin(j*.785),10,'#c8432c'))+repeat(9,j=>dot(X+(j?40:0)*Math.cos(j*.785)-3,Y+(j?40:0)*Math.sin(j*.785)-3,2.6,'#e8755a'))+repeat(8,j=>group(X+24*Math.cos(j*.785+.4),Y+24*Math.sin(j*.785+.4),1,path('M-8 0Q0-8 8 0 0 7-8 0Z','#3f8a54'),j*50))+repeat(4,j=>line('M'+(X-76*Math.cos(j*.785)).toFixed(1)+' '+(Y-76*Math.sin(j*.785)).toFixed(1)+'L'+(X+76*Math.cos(j*.785)).toFixed(1)+' '+(Y+76*Math.sin(j*.785)).toFixed(1),'#b8772c',2));
  else if(kind==='rolls') a+=pan+repeat(9,j=>{const r=j?42:0,t=j*.785;return group(X+r*Math.cos(t),Y+r*Math.sin(t),1,dot(1,2,17,'#2a1a1255')+dot(0,0,17,'#f3cbb5')+line('M10 0A10 10 0 1 0 0 10A7 7 0 0 0 5-3A4 4 0 0 0-3-1','#cf6b51',3.4),j*60);});
  else if(kind==='ribs') a+=embers+bars+repeat(3,j=>group(X-6+j*8,Y-36+j*36,1,rect(-47,-10,92,26,'#2a1a1255',8)+rect(-46,-13,88,26,'#a04a26',8)+repeat(5,k=>line('M'+(-34+k*17)+' -9l8 18','#6d2c17',3))+line('M-36-7H30','#e08a4c',2.4)+rect(38,-6,24,11,milk,5),-14+j*8));
  else if(kind==='duck') a+=pan+dot(X,Y,60,'#a83a20')+repeat(16,j=>group(X+46*Math.cos(j*2.2)*((j%4+1)/4),Y+44*Math.sin(j*2.2)*((j%4+1)/4),1,path('M-14-6Q0-14 14-5 12 9-3 9-15 7-14-6Z',j%2?'#d9562f':'#ef7f45','#8d2c15',1.6),j*47))+group(X,Y,1,chives(18,50));
  else if(kind==='hotpot') a+=rect(X-96,Y-12,24,24,'#39474a',9)+rect(X+72,Y-12,24,24,'#39474a',9)+pan+dot(X,Y,62,'#c93f22')+dot(X,Y,56,'#e2582f')+repeat(7,j=>group(X+34*Math.cos(j*.9),Y+32*Math.sin(j*.9),1,j%3?rect(-15,-7,30,14,j%2?'#fbe9d2':'#f6d3a5',7):path('M-14-9H13V9H-14Z','#fff6e2','#e3cda6',2),j*41))+group(X,Y,1,dot(0,0,13,'#fff9e7')+dot(0,0,7,'#f7b32b')+chives(15,46));
  else if(kind==='chicken') a+=plate()+path('M'+(X-58)+' '+(Y+22)+'Q'+X+' '+(Y+62)+' '+(X+58)+' '+(Y+22)+'Q'+(X+30)+' '+(Y+4)+' '+X+' '+(Y+8)+'Q'+(X-34)+' '+(Y+2)+' '+(X-58)+' '+(Y+22)+'Z','#d9a441','#a8752a',3)+group(X,Y-10,1,oval(2,8,46,34,'#2a1a1240')+repeat(2,k=>group(k?31:-31,20,1,rect(-4,8,8,26,milk,4)+dot(-4,34,5,milk)+dot(4,34,5,milk)+path('M-13 12Q-17-16 0-19T13 12Q0 20-13 12Z','#e0913f','#8c451a',3),k?-52:52))+path('M-36 6Q-40-36 0-38T36 6Q30 30 0 31T-36 6Z','#c8702d','#8c451a',3)+path('M-35-4Q-52-18-46 6-42 16-32 10ZM35-4Q52-18 46 6 42 16 32 10Z','#dd8a3a','#8c451a',3)+line('M-15-26Q0-33 15-26M-20-14Q0-23 20-14','#f3b866',4)+line('M0-6V22','#a5571f',3));
  else if(kind==='eel') a+=rect(X-84,Y-54,172,120,'#2a1a1240',12)+rect(X-88,Y-60,172,120,'#39474a',12)+rect(X-79,Y-51,154,102,'#7d2f1c',7)+repeat(12,j=>line('M'+(X-72+j*13)+' '+(Y-51)+'V'+(Y+51),'#c9cfca',2.4))+repeat(3,j=>group(X-2,Y-32+j*32,1,rect(-64,-10,130,24,'#2a1a1255',10)+rect(-66,-13,130,24,'#8f4a20',10)+rect(-62,-9,122,7,'#d98b3d',4)+repeat(9,k=>line('M'+(-54+k*13.5)+' -11V9','#5f2c12',2.2)),j%2?2:-2))+repeat(12,j=>dot(X-56+j*10,Y-28+(j*31)%64,1.8,'#fbe9c8'));
  else if(kind==='clams') a+=embers+bars+repeat(6,j=>{const t=j*1.05-.3,r=j===5?0:42;return group(X+r*Math.cos(t*1.2),Y+r*Math.sin(t*1.2),1,path('M0 18Q-26 6-22-10-12-24 0-24T22-10Q26 6 0 18Z','#e9d5bb','#9c7a5b',2.4)+repeat(5,k=>line('M0 14L'+(-16+k*8)+' -16','#b99a78',1.8))+oval(0,-4,12,9,j%2?'#f6a45c':'#fbe3bb')+dot(3,-6,3,'#fffdf3'),j*52);});
  else if(kind==='taco') a+=plate()+repeat(3,j=>group(X-34+j*33,Y+2-(j%2)*12,1,oval(2,24,28,8,'#2a1a1233')+repeat(6,k=>dot(-20+k*8,-13-7*Math.sin((k+.5)*.55),8,['#5d9a48','#e2502f','#8a4a28'][k%3]))+path('M-29 20A29 31 0 0 1 29 20Z','#f2be57','#c98a2c',2.6)+dot(-9,6,2,'#d49a38')+dot(7,1,2,'#d49a38')+dot(11,12,2,'#d49a38'),-8+j*8));
  else if(kind==='platter') a+=rect(X-88,Y-54,182,122,'#2a1a1240',14)+rect(X-92,Y-60,182,122,'#a8683a',14)+repeat(4,j=>line('M'+(X-80)+' '+(Y-38+j*28)+'H'+(X+78),'#8c5229',2))+repeat(4,j=>group(X-56+j*20,Y-22,1,rect(-9,-29,18,56,'#7b2f1b',7)+rect(-5,-26,5,48,'#b4522c',3)+rect(-6,22,11,12,milk,4),6))+repeat(3,j=>group(X+52,Y-34+j*20,1,rect(-28,-7,56,15,'#a63f22',8)+line('M-20-2H18','#de7b4a',2.4),-8))+repeat(3,j=>group(X-56+j*29,Y+37,1,rect(-12,-11,24,22,'#f0b748',4)+rect(-12,-11,24,7,'#d8923a',3),j*7-6))+bowl(X+56,Y+34,20,'#f7f0dd','#6aa35a',chives(9,13,'#e9f0d0'));
  else a+=plate(60)+group(X,Y,1,repeat(8,j=>group(34*Math.cos(j*.785),33*Math.sin(j*.785),1,path('M-15 0Q0-13 15 0 0 12-15 0Z',j%2?'#f9b4a0':'#fbe3d6','#e08a74',1.5)+line('M-8-1Q0-7 8-1','#fffaf2',2),j*45))+dot(0,0,13,'#6fa05a')+chives(8,11,'#2f6d45'))+bowl(X-84,Y+44,23,'#f7f0dd','#d8492b',kimchi)+bowl(X-86,Y-40,23,'#f7f0dd','#8fb06a',chives(10,15,'#3b6f3c'))+bowl(X+78,Y+48,19,'#f7f0dd','#fbf6e6','');
  a+=bowl(270,48,25,'#f7f0dd','#fbe6cf',kimchi)+bowl(262,116,28,'#4b5a5c','#fffdf4',repeat(16,j=>oval(17*Math.cos(j*2.3)*((j%3+1)/3),16*Math.sin(j*2.3)*((j%3+1)/3),3.4,2,'#efe6cf')))+bowl(323,78,22,'#f7f0dd','#7da85f',chives(12,14,'#2f6a43'));
  return a+line('M352 148L372 26','#7a4a2c',5)+line('M364 150L384 30','#7a4a2c',5)+bowl(322,132,15,'#f7f0dd','#8a3d1f',dot(-3,-3,3,'#d28a5a'));
}
const artCache = new Map();
export function landscape(kind){
  if (!artCache.has(kind)) artCache.set(kind,svg(400,170,foods.includes(kind)?stillLife(kind):feasts[kind]?feast(kind):postcard(kind)));
  return artCache.get(kind);
}

