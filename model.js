// フクアリ 1ブロック=1m モデル。x+ = 東, z+ = 南, y = 地面から
const MODEL = (() => {
// OpenStreetMapの屋根輪郭を長軸で真っすぐに直し、四隅を平均した半径(m)。0°=東西方向, 90°=南北方向, 5°刻み
const RO=[77.3, 77.5, 78.2, 79.4, 80.8, 82.9, 85.3, 88.3, 91.8, 95.1, 97.6, 99.2, 100.0, 99.7, 98.6, 97.1, 96.2, 95.4, 95.3], RI=[52.3, 52.4, 52.9, 53.8, 55.0, 56.4, 58.4, 60.8, 63.6, 67.1, 70.8, 73.6, 74.9, 74.7, 73.1, 72.0, 71.0, 70.4, 70.3];
const X0=-86,Z0=-104,NX=172,NY=27,NZ=209;
const M=[null,
 ['草ブロック','#6fa046'],['苔ブロック','#597a2c'],['白色のコンクリート','#e6eaeb'],['緑色のコンクリート','#4f6430'],
 ['石','#828282'],['滑らかな石','#a6a6a6'],['石のハーフブロック','#949494'],
 ['黄色のコンクリートのハーフブロック','#f1b31c'],['磨かれたブラックストーンのハーフブロック','#38343e'],['アカシアのハーフブロック','#c4682f'],
 ['石レンガ','#6b6a6b'],['白色のステンドグラス','#dfeef2'],['石レンガの塀','#8a898a'],['鉄格子','#74797a'],
 ['グロウストーン','#f0c878'],['黒色のコンクリート','#14161b'],['薄灰色のステンドグラス','#9fb1b5'],['シラカバのフェンス','#efe3b4'],
 ['空色のコンクリート','#2f93cc'],['安山岩','#87888a'],
 ['緑色の羊毛のハーフブロック','#546d1c'],['白色の羊毛のハーフブロック','#eaeded'],['樽','#7a5a34'],['トウヒのハーフブロック','#73553a']];
const P=[null,'ピッチ','ピッチ周り','1階の床','1階の柱と壁','2階デッキ','下段スタンド','上段スタンド','4階の来賓室など','屋根','柱とブレース','外階段','設備','1階の部屋','2階の売店とトイレ'];
const mat=new Uint8Array(NX*NY*NZ), shp=new Uint8Array(NX*NY*NZ), part=new Uint8Array(NX*NY*NZ);
const dep=new Uint8Array(NX*NZ); // 屋根の谷の深さ(3D表示の陰影用)
const id=(x,y,z)=>((z-Z0)*NX+(x-X0))*NY+y;
const set=(x,y,z,m,p,s=0)=>{const i=id(x,y,z);mat[i]=m;part[i]=p;shp[i]=s};
const has=(x,y,z)=>mat[id(x,y,z)];
const clr=(x,y,z)=>{const i=id(x,y,z);mat[i]=part[i]=shp[i]=0};
// 上面の高さh(床から, 0.5刻み)にハーフブロックを置く
const top=(x,h,z,m,p)=>{const y=Math.ceil(h);set(x,y,z,m,p,h%1?1:2)};
const rad=(R,t)=>{t=Math.abs(t);if(t>Math.PI/2)t=Math.PI-t;const d=t*36/Math.PI,i=Math.min(17,d|0),f=d-i;
  // 滑らかに補間
  const a=R[Math.abs(i-1)],b=R[i],c=R[i+1],e=R[i+2>18?36-i-2:i+2];
  return b+.5*f*(c-a+f*(2*a-5*b+4*c-e+f*(3*(b-c)+e-a)))};
const curve=R=>{const a=[];for(let k=0;k<240;k++){const t=k*Math.PI/120-Math.PI,r=rad(R,t);a.push([r*Math.cos(t),r*Math.sin(t)])}return a};
const near=(C,x,z)=>{let b=1e9,k=0,u=0;const n=C.length;
  for(let i=0;i<n;i++){const p=C[i],q=C[(i+1)%n],ex=q[0]-p[0],ez=q[1]-p[1];let v=((x-p[0])*ex+(z-p[1])*ez)/(ex*ex+ez*ez);v=v<0?0:v>1?1:v;
    const dx=x-p[0]-v*ex,dz=z-p[1]-v*ez,d=dx*dx+dz*dz;if(d<b){b=d;k=i;u=v}}
  return[Math.sqrt(b),k,u]};
const CO=curve(RO),CI=curve(RI),CM=curve(RO.map((r,i)=>(r+RI[i])/2));
const len=[0];CM.forEach((p,i)=>{const q=CM[(i+1)%240];len.push(len[i]+Math.hypot(q[0]-p[0],q[1]-p[1]))});
const PER=len[240], N=60, BAY=PER/N;
const at=(x,z)=>{const[,k,u]=near(CM,x,z);return len[k]+u*(len[k+1]-len[k])};
const hash=(x,z)=>{let h=(x*374761393+z*668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const FRONT=-3.3, DECK=27.3;
// ---- 下段の椅子の文字。ピッチから見て左から右。1文字10×10、間3、合計幅49。2〜11列目に入る
const FONT={K:`###....###
###...###.
###..###..
###.###...
######....
######....
###.###...
###..###..
###...###.
###....###`,A:`...####...
..######..
.###..###.
###....###
###....###
##########
##########
###....###
###....###
###....###`,N:`###....###
####...###
#####..###
######.###
###.######
###..#####
###...####
###....###
###....###
###....###`,O:`..######..
.########.
###....###
###....###
###....###
###....###
###....###
###....###
.########.
..######..`};
for(const k in FONT)FONT[k]=FONT[k].split('\n');
const WORD={main:'KANA',back:'NANO'};
// u: ピッチから見た左右(-24〜24), i: 列-1
const ink=(w,u,i)=>{const a=u+24;if(a<0||a>48||i<1||i>10||a%13>9)return false;return FONT[WORD[w][a/13|0]][10-i][a%13]==='#'};
// 1=文字(緑) 2=まわり1ブロックの縁(白) 0=地の色
const letter=(w,u,i)=>{if(ink(w,u,i))return 1;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if(ink(w,u+a,i+b))return 2;return 0};
const ridge=s=>23-2*(s/25)**2;
const dip=s=>s<2?0:s<20.5?3.6*(.25+.75*(s-2)/18.5):3.6*(25-s)/4.5;
const info={area:0,seats:0,corner:0};
// 外階段: 踊り場の中心(m)と下る向き
const ST=[];for(const[x,z]of[[77,34],[77,-34],[-77,34],[-77,-34],[22,95],[-22,95],[22,-95],[-22,-95]]){
  const a=at(x,z),b=at(x*(Math.abs(z)>90?1.1:1),z*(Math.abs(z)>90?1:1.1));let d=b-a;d-=Math.round(d/PER)*PER;ST.push([a,Math.sign(d)])}
const rel=(l,a)=>{let d=l-a;return d-Math.round(d/PER)*PER};
const cells=[];
for(let x=X0+1;x<X0+NX-1;x++)for(let z=Z0+1;z<Z0+NZ-1;z++){
  const cx=x+.5,cz=z;                       // 幅68は偶数、長さ105は奇数
  if(Math.hypot(cx/84,cz/102)>1.25)continue;
  const t=Math.atan2(cz,cx),r=Math.hypot(cx,cz),dI=near(CI,cx,cz)[0]*(r>rad(RI,t)?1:-1),dO=near(CO,cx,cz)[0]*(r>rad(RO,t)?1:-1);
  const s=dI<0?dI:dO>0?25+dO:25*dI/(dI-dO), l=at(cx,cz), f=l/BAY, b=Math.round(f), e=(f-b)*BAY; // e=柱通りからの距離
  cells.push([x,z,cx,cz,s,l,b,e]);
}
for(const[x,z,cx,cz,s,l,b,e]of cells){
  const ax=Math.abs(cx),az=Math.abs(cz),end=Math.abs(cz)/95>Math.abs(cx)/77,line=Math.abs(e)<.5,edge=Math.abs(e)<=.72;
  // ---- ピッチ
  if(s<FRONT){
    if(ax<=37&&az<=55){
      let m=Math.floor((cx+37)/6)&1?1:2;
      const on=(u,v)=>Math.abs(u-v)<.5, d=Math.hypot(cx,cz), g=52-az;
      const X=ax-.5;
      if(ax<34&&az<=52){ if(x===-34||x===33||az===52||z===0||Math.abs(d-9.15)<.5||d<.8||
        (X===20&&g<=16)||(g===16&&X<=20)||(X===9&&g<=5)||(g===5&&X<=9)||(g===11&&X===0)||
        (g>16&&Math.abs(Math.hypot(cx,g-11)-9.15)<.5)||Math.abs(Math.hypot(ax-33.5,g)-1.2)<.45)m=3; }
      set(x,0,z,m,1);
    } else set(x,0,z,4,2);
    continue;
  }
  if(s<DECK)info.area++;
  if(s<DECK)set(x,0,z,5,3);
  // ---- 下段 12列 (床から1.5〜7.0)
  if(s<9){
    const i=Math.min(11,Math.floor((s-FRONT)*12/(9-FRONT))),h=1.5+.5*i;
    const col=(!end&&[0,21,22][letter(cx<0?'main':'back',cx<0?-z:z,i)])||(line?7:8);
    if(!line)info.seats+=2;
    const y=Math.ceil(h);top(x,h,z,col,6);
    if(y-1>0)set(x,y-1,z,5,6);
    if(i===0)for(let k=1;k<y;k++)set(x,k,z,5,6);
    if(line&&s>5&&s<6.4)for(let k=1;k<y-1;k++)set(x,k,z,5,4);
  }
  // ---- 2階デッキ 床から7m
  if(s>=9&&s<DECK){
    set(x,7,z,6,5);
    if(edge&&s>=9.5&&s<10.5||edge&&s>=25.2&&s<26.2)for(let k=1;k<7;k++)set(x,k,z,5,4);
    if(s>=20.5&&s<21.5&&!((Math.abs(cx)<7)&&az>80))for(let k=1;k<7;k++)set(x,k,z,5,4);
    if(s>=DECK-1)set(x,8,z,14,5,3);
  }
  // ---- 上段 11列 (床から10.5〜15.5)
  const west=cx<0&&az<52;
  if(s>=9.6&&s<(west?23.6:22.6)){
    const vis=cz>0&&ax<8;
    let i=Math.floor(s-9.6);
    if(west&&i>=6){
      // メイン側: 6列の後ろが4階(ガラス張りの部屋)
      info.f4=(info.f4||0)+1;
      if(i===6){for(let k=13;k<=17;k++)set(x,k,z,k===13?5:k===17?6:17,8)}
      else{set(x,13,z,6,8);set(x,17,z,6,8);if(i===13||az>50.5)for(let k=14;k<=16;k++)set(x,k,z,5,8)}
    } else {
      const h=10.5+.5*Math.min(i,10),rear=i>=11,y=Math.ceil(h);
      const col=line||rear?7:8;
      if(vis&&i>=5&&!rear)top(x,h,z,7,7);else{if(!line&&!rear)info.seats+=2;top(x,h,z,col,7)}
      set(x,y-1,z,5,7);
      if(i===0){set(x,y-2,z,5,7)}
      if(i===12)set(x,y+1,z,14,7,3);
      // 柱通りの斜め梁
      if(line&&i>3)for(let k=y-2;k>=Math.max(8,y-4);k--)set(x,k,z,5,10);
    }
    if(vis&&i===6){ // 大型ビジョン 13.4×8.35m → 13×8
      if(x>=-7&&x<=5)for(let k=11;k<=18;k++)set(x,k,z,16,12);
    }
  }
  // デッキ上の柱: 前列と後列(屋根まで)
  if(edge&&s>=14.2&&s<15.2)for(let k=8;k<20&&!has(x,k,z);k++)set(x,k,z,5,10);
  const fold=Math.abs(((l/BAY+.5)%1)-.5)*2; // 0=柱通り(谷) 1=尾根
  const hr=s=>Math.round(ridge(s)-dip(s)*(1-fold));
  if(edge&&s>=20.4&&s<21.4){for(let k=8;k<hr(s);k++)if(!has(x,k,z)||part[id(x,k,z)]===7)set(x,k,z,5,10)}
}
// ---- 2階コンコースから上段への階段(2m幅・0.5m刻み) 20か所
const up=[];for(let k=0;k<N;k+=3)up.push(k);
for(const[x,z,cx,cz,s,l]of cells){
  if(s<9||s>=11.7)continue;
  for(const k of up){let d=rel(l,(k+.5)*BAY);if(d<-3.5||d>=5)continue;
    if(cx<0&&Math.abs(cz)<34&&false)continue;
    const h=Math.min(11,7.5+.5*Math.floor(d+3.5));
    for(let y=8;y<=13;y++){const i=id(x,y,z);if([8,9,10].includes(mat[i])&&shp[i])info.seats-=2;clr(x,y,z)}
    if(s<9.6)break;
    top(x,h,z,7,7);if(Math.ceil(h)-1>7)set(x,Math.ceil(h)-1,z,5,7);
    break}
}
// ---- 四隅の搬入口(選手・車両): 下段スタンドを幅6でまるごと切り、両側は壁、奥は2階デッキの下を通って外へ
let sp=[0,0],sb=9;for(let k=0;k<240;k++){const p=CI[k],q=CI[(k+1)%240];if(p[0]>20&&p[1]>20){const w=Math.abs(Math.abs(q[0]-p[0])-Math.abs(q[1]-p[1]));if(w<sb){sb=w;sp=[(p[0]+q[0])/2,(p[1]+q[1])/2]}}}
function slot(cx,cz){const a=Math.abs(cx)-sp[0],b=Math.abs(cz)-sp[1];return a+b<-14?99:Math.abs(a-b)/Math.SQRT2}
for(const[x,z,cx,cz,s]of cells){const v=slot(cx,cz);if(s<FRONT||s>=DECK||v>=4.3)continue;
  if(s<9){const y=Math.ceil(1.5+.5*Math.min(11,Math.floor((s-FRONT)*12/(9-FRONT))));
    for(let k=1;k<=y+1;k++){if(v<4.3&&mat[id(x,k,z)]===8)info.seats-=2;clr(x,k,z)}
    if(v>=3){for(let k=1;k<=y;k++)set(x,k,z,5,6);if(v<4)set(x,y+1,z,14,6,3)}
  }else{
    for(let k=1;k<=6;k++)clr(x,k,z);
    if(v>=3&&s<21.5&&!(s>=13&&s<15))for(let k=1;k<=6;k++)set(x,k,z,5,4);
    if(v>=3&&s>=13&&s<15)for(let k=4;k<=6;k++)set(x,k,z,5,4);
    if(v<4&&s<10&&!has(x,8,z))set(x,8,z,14,5,3);
  }
}
info.slot=sp;
// ---- 屋根
const RH=new Map;
for(const[x,z,cx,cz,s,l]of cells)if(s>=0&&s<25){
  const fold=Math.abs(((l/BAY+.5)%1)-.5)*2;RH.set(x*1000+z,Math.round(ridge(s)-dip(s)*(1-fold)))}
for(const[x,z,cx,cz,s,l]of cells){const h=RH.get(x*1000+z);if(h===undefined)continue;
  const south=cz>60&&Math.abs(cx)<43&&s>=2&&s<21;
  const m=s<2?11:s>=24?5:south?12:6;
  let lo=h;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const q=RH.get((x+a)*1000+z+b);if(q!==undefined&&q<lo-1)lo=q+1}
  for(let y=lo;y<=h;y++)set(x,y,z,m,9);
  dep[(z-Z0)*NX+x-X0]=Math.max(0,Math.round((ridge(s)-h)*10));
}
// ---- 照明: 屋根の内側の縁
for(const[x,z,cx,cz,s,l]of cells)if(s>=.6&&s<1.6){const e=Math.abs(rel(l,Math.round(l/BAY)*BAY));if(e<1.1&&Math.abs(cz)<62)set(x,24,z,15,12)}
// ---- V字ブレース: デッキ(柱通り±)から屋根の先端(尾根)へ
const pos=(l,s)=>{l=((l%PER)+PER)%PER;let k=0;while(len[k+1]<l)k++;const u=(l-len[k])/(len[k+1]-len[k]),lp=(C)=>[C[k][0]+u*(C[(k+1)%240][0]-C[k][0]),C[k][1]+u*(C[(k+1)%240][1]-C[k][1])];
  const a=lp(CI),b=lp(CO),w=s/25;return[a[0]+w*(b[0]-a[0]),a[1]+w*(b[1]-a[1])]};
for(let k=0;k<N;k++)for(const d of[-1,1]){
  for(let y=8;y<=20;y++){const w=(y-8)/12,[px,pz]=pos((k+d*.5*w)*BAY+d*.6*(1-w),25-.6*w),x=Math.floor(px),z=Math.round(pz);if(!has(x,y,z))set(x,y,z,13,10,3)}
}
// ---- 外階段 8か所 (幅4m, 高さ7m)
for(const[x,z,cx,cz,s,l]of cells)if(s>=DECK&&s<DECK+4.2){
  for(const[a,dir]of ST){const d=rel(l,a)*dir;if(d<-3||d>=15.5)continue;
    const h=d<2?7:7-.5*Math.floor(d-2+1);if(h<=0)break;
    info.area++;
    if(d<2){set(x,7,z,6,11);if(d<-2&&s>DECK+3.2)for(let k=1;k<7;k++)set(x,k,z,5,11)}
    else{top(x,h,z,7,11);const y=Math.ceil(h);for(let k=Math.max(1,y-2);k<y;k++)set(x,k,z,5,11)}
    if(s>=DECK+3.2||d<-2)set(x,Math.ceil(h)+1,z,14,11,3);
    break}
}
for(const[x,z,cx,cz,s,l]of cells)if(s>=DECK-1&&s<DECK)for(const[a,dir]of ST){const d=rel(l,a)*dir;if(d>=-2&&d<2)clr(x,8,z)}
// ---- 部屋。名前と広さは市と公園の資料、置き場所は推定。帯(sの範囲)と、壁ぎわの位置で区切る
const ROOMS=[];
const room=(n,f,side,u0,u1,s0,s1,kind,src)=>ROOMS.push({n,f,side,u0,u1,s0,s1,kind,src,area:0,sx:0,sz:0});
const row=(f,side,u,s0,s1,a)=>{for(const[n,w,kind,src]of a){if(n)room(n,f,side,u,u+w,s0,s1,kind,src);u+=w}};
row(1,'W',-52,6,13,[['ウォームアップ室1',12,'turf'],['更衣室1',8,'lock','20人'],['更衣室2',12,'lock','40人'],['シャワー室1',6,'shower','10人'],['監督室1',5,'meet'],['更衣室3',9,'lock','30人'],['審判員室',6,'meet'],['更衣室5',9,'lock','30人'],['監督室2',5,'meet'],['シャワー室2',6,'shower','10人'],['更衣室4',10,'lock','30人'],['更衣室6',8,'lock','20人'],['ウォームアップ室2',8,'turf']]);
row(1,'W',-52,15,20.5,[['会議室1',13,'meet','70㎡・36人'],['会議室2',15,'meet','84㎡・45人'],['会議室3',15,'meet','84㎡・45人'],['玄関',5,'hall'],['応接室',6,'sofa','13人'],['記者会見室',25,'press','136㎡・100人'],['運営本部室',18,'meet','80人'],['倉庫',7,'store']]);
row(1,'N',-38,15,20.5,[['多目的室',14,'meet'],['管理事務室',16,'meet']]);
row(1,'S',-38,15,20.5,[['カメラマン控室',15,'meet','45人'],['記者控室',15,'meet']]);
room('券売所1',1,'E',-14,-8,16,20.5,'hall');room('券売所2',1,'E',8,14,16,20.5,'hall');
for(const d of['W','E','N','S']){const t=d<'O'&&d!=='E'||d==='S'?22:28,q=d==='W'||d==='E'?28:22;
  room('トイレ',2,d,-q-5,-q+5,15.4,20.4,'wc');room('トイレ',2,d,q-5,q+5,15.4,20.4,'wc');
  room('グッズ売店',2,d,-12,-3,15.4,20.4,'shop');room('飲食売店',2,d,3,12,15.4,20.4,'shop')}
row(4,'W',-31,16.6,22.6,[['放送室1',9,'desk'],['放送室2',9,'desk'],['来賓室',26,'vip','80人'],['パントリー',5,'store'],['来賓用トイレ',6,'wc']]);
const BASE={1:0,2:7,4:13},TOP={1:7,2:12,4:17};
for(const[x,z,cx,cz,s]of cells){if(s<6||s>=23)continue;
  const ax=Math.abs(cx),az=Math.abs(cz),side=az/95>ax/77?(cz<0?'N':'S'):cx<0?'W':'E',u=side==='W'||side==='E'?z:x;
  if(slot(cx,cz)<4.3)continue;
  for(const r of ROOMS){if(r.side!==side||u<r.u0||u>r.u1||s<r.s0||s>=r.s1)continue;
    const y0=BASE[r.f],yt=TOP[r.f],pt=r.f===1?13:r.f===2?14:8,put=(k,m,sh=0)=>{if(!has(x,y0+k,z))set(x,y0+k,z,m,pt,sh)};
    const d=s-r.s0,D=r.s1-s,mid=Math.round((r.u0+r.u1)/2),v=u-r.u0,V=r.u1-u,inner=r.f===1&&r.s0===6; // inner=ピッチ側の部屋。扉は廊下側
    const doorWall=inner?D<=1:d<1,backWall=inner?d<1:false,side2=v===0||V===0;
    if(r.u0!==u||v===0){r.area++;r.sx+=cx;r.sz+=cz}
    if(r.f===4){ if(side2){for(let k=1;k<4;k++)if(k===3||Math.floor(d)!==3)put(k,11)} else furnish(); continue}
    if(doorWall||backWall||side2||r.f===2&&D<=1){
      const open=doorWall&&(r.kind==='shop'?!side2:r.kind==='hall'?Math.abs(u-mid)<2:u===mid)&&!side2;
      for(let k=1;k<yt-y0;k++){if(r.f===2&&k>3)break;if(open&&k<=2&&!(r.kind==='shop'&&k===1))continue;put(k,11)}
    } else furnish();
    if(r.f===2)put(4,7,1);
    function furnish(){
      const a=Math.floor(d),q=Math.floor(D);
      if(r.f!==2&&v%5===2&&(a===3))set(x,yt,z,15,pt);
      if(r.kind==='turf')set(x,y0,z,4,pt);
      else if(r.kind==='lock'){if(a===1||v===1||V===1){if(u!==mid){put(1,23);put(2,23)}}else if(a===3||a===4&&false)put(1,24,1)}
      else if(r.kind==='shower'){if(v%2===0&&a>=1&&a<=3)for(let k=1;k<=2;k++)put(k,3)}
      else if(r.kind==='meet'){const w=V>1&&v>1;if(w&&(a===2||a===(inner?4:3)))put(1,24,1)}
      else if(r.kind==='press'){if(v>=2&&v<=3&&a>0&&q>0)put(1,24,1);else if(v>=6&&V>1&&v%2===0&&a>0&&q>0)put(1,22,1)}
      else if(r.kind==='sofa'){if(q===0||v===1&&a>0)put(1,21,1);else if(a===2&&V>1)put(1,24,1)}
      else if(r.kind==='store'){if(q===0||a===0&&r.f===4)for(let k=1;k<=2;k++)put(k,23)}
      else if(r.kind==='desk'){if(a===0)put(1,24,1);else if(a===1&&v%2===0)put(1,22,1)}
      else if(r.kind==='wc'){if(q<=2&&v%2===0)for(let k=1;k<=2;k++)put(k,3)}
      else if(r.kind==='shop'){if(q<=1){put(1,23);put(2,23)}}
      else if(r.kind==='vip'){if(a===0||a===1){if(v%4!==0&&V>0)put(1,21,1)}else if(a===3&&v%6>1&&v%6<5)put(1,24,1);else if(q===0&&v>4&&V>4)put(1,24,2)}
    }
  }
}
// 4階へ上がる階段(2階デッキから、北のはし) と 玄関の外扉・券売所の窓・駐車場の白線
info.park=0;
for(const[x,z,cx,cz,s,l]of cells){
  if(cx<0&&s>=20.8&&s<22.6&&cz>=-50&&cz<=-40&&part[id(x,9,z)]!==10){const h=7.5+.5*(z+51);for(let y=8;y<=13;y++)clr(x,y,z);top(x,h,z,7,8);const y=Math.ceil(h);if(y>8)set(x,y-1,z,5,8)}
  if(s>=20.5&&s<21.5){if(cx<0&&Math.abs(z+6.5)<1.6)for(let k=1;k<=3;k++)clr(x,k,z);
    if(cx>0&&(Math.abs(Math.abs(z)-11)<2))clr(x,2,z)}
  if(s>=10.5&&s<15.5&&(cx>0?Math.abs(cz)<52:0)){const c=z+51;if(c%3===0&&!has(x,1,z)){set(x,0,z,3,13);if(s<11.5&&c>0)info.park++}}
}
for(const r of ROOMS){r.cx=r.sx/r.area;r.cz=r.sz/r.area;delete r.sx;delete r.sz}
// ---- ゴール 7.32×2.44 → 内のり8×2
for(const zz of[-52,52]){for(const x of[-5,4])for(let y=1;y<=3;y++)set(x,y,zz,18,12,3);for(let x=-4;x<=3;x++)set(x,3,zz,18,12,3)}
// ---- ベンチ(メイン=西)
for(const c of[-13,13])for(let z=c-5;z<=c+5;z++){set(-42,1,z,7,12,1);set(-43,1,z,17,12);set(-43,2,z,17,12);set(-42,3,z,17,12)}
// ---- 看板(東の外壁) とエレベーター(北)
for(const[x,z,cx,cz,s]of cells){ if(cx>0&&Math.abs(cz)<=8&&s>=22.6&&s<23.6)for(let y=13;y<=14;y++)set(x,y,z,19,12) }
{const z0=-Math.ceil(95.4+DECK-25);for(let x=8;x<=11;x++)for(let z=z0-3;z<=z0;z++){const w=x===8||x===11||z===z0-3||z===z0;for(let y=1;y<=11;y++)if(w&&!(x===9||x===10)||w&&z===z0-3&&y>2||w&&z===z0&&(y<8||y>9))set(x,y,z,17,12);if(w||1)set(x,11,z,11,12)}
 for(let x=9;x<=10;x++)clr(x,8,z0+0)}
let c1=1e9;for(const[x,z,cx,cz,s]of cells)if(s>=FRONT){c1=Math.min(c1,Math.hypot(Math.abs(cx)-34,Math.abs(cz)-52.5))}
info.corner=c1;
let x1=0,z1=0,y1=0;for(const c of cells)for(let y=0;y<NY;y++)if(has(c[0],y,c[1])&&c[4]>0){x1=Math.max(x1,Math.abs(c[2])+.5);z1=Math.max(z1,Math.abs(c[3])+.5);y1=Math.max(y1,y)}
info.size=[x1*2,z1*2,y1];
return{ROOMS,letter,dep,mat,shp,part,M,P,X0,Z0,NX,NY,NZ,id,info,BAY,PER,N};
})();
