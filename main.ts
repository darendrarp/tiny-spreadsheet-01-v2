// Tiny spreadsheet evaluator (kit SPEC.md); errors throw {e:code}.
import*as F from'node:fs'
const{MAKEFUN_INPUT_DIR:I='/input',MAKEFUN_OUTPUT_DIR:O='/output'}=process.env,{min,max,floor,trunc,sign,pow}=Math
const ES='#DIV/0! #VALUE! #REF! #NAME? #N/A #NUM! #CIRC!'.split(' '),E=i=>({e:ES[i]}),ie=v=>v&&v.e,T=v=>(typeof v)[0],th=v=>{throw v},X=i=>th(E(i)),Z=x=>isFinite(x)?x:X(5),cst=s=>s[0]=="'"?s.slice(1):s=='TRUE'||s=='FALSE'?s=='TRUE':/^-?\d+(\.\d+)?$/.test(s)?+s:s
const solve=text=>{const fl=[],at={}
let m,u;const N=v=>v==null?0:T(v)=='n'?v:T(v)=='b'?v?1:0:T(v)=='s'?(m=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/.exec(v))?+m[1]/(m[2]?100:1):X(1):th(v),S=v=>v==null?'':T(v)=='s'?v:T(v)=='b'?v?'TRUE':'FALSE':T(v)=='n'?''+(+v.toPrecision(15)):th(v),B=v=>v==null?false:T(v)=='b'?v:T(v)=='n'?v!=0:T(v)=='s'?((u=v.toUpperCase())=='TRUE'||u=='FALSE'?u=='TRUE':X(1)):th(v),J=v=>'nsb'.indexOf(T(v))
// Coercions throw on error; order number < text < boolean. AW: mode 0 numbers, 1 text, 2 count.
const Q=(a,b)=>{a??=[0,'',false][J(b)];b??=[0,'',false][J(a)];const d=J(a)-J(b);if(d)return d<0?-1:1;if(T(a)=='s')a=a.toLowerCase(),b=b.toLowerCase();return a<b?-1:+(a>b)},V=(c,r)=>{const x=at[r*32+c];if(!x)return null;if(x.z)return E(6);if(x.v==null)try{x.v=x.f()??0}catch(e){x.v=e}return x.v},U=a=>trunc(N(a[0]())),R=(a,b,c,d)=>{const o=[];for(let r=b;r<=d;r++)for(let e=a;e<=c;e++)o.push(V(e,r));return o},H=q=>R(q[1],q[2],q[3],q[4]),AW=(ag,mode)=>{let n=0,s='';const o=[]
for(const a of ag){const q=a[1];let vs;if(q)vs=H(q);else try{vs=[a[0]()]}catch(e){vs=[e]}
for(const v of vs){if(mode==2){if(q)n+=T(v)=='n';else try{N(v);n+=v!=null}catch{}}else if(mode==1)s+=S(v);else if(q){if(ie(v))th(v);if(T(v)=='n')o.push(v)}else o.push(N(v))}}
return mode==2?n:mode==1?s:o},K=(v,li,t)=>{let fd=-1;for(let k=0;k<li.length;k++){const x=li[k];if(x==null||ie(x)||J(x)!=J(v))continue;const o=Q(x,v);if(!t){if(!o)return k}else if(t==1?o<=0:o>=0)fd=k;else break}return fd},G=(ag,m)=>{const L=ag.length,v=ag[0][0]();if(ie(v))th(v);if(v==null)X(4);const q=ag[1][1];if(!q)X(1);if(m){const cn=U(ag[2]),ap=L==4?B(ag[3][0]()):true;if(cn<1)X(1);if(cn>q[3]-q[1]+1)X(2);const k=K(v,R(q[1],q[2],q[1],q[4]),ap?1:0);return k<0?X(4):V(q[1]+cn-1,q[2]+k)}const t=L==3?sign(U(ag[2])):1;if(q[2]!=q[4]&&q[1]!=q[3])X(4);const k=K(v,H(q),t);return k<0?X(4):k+1}
const C=(w,ag)=>{const L=ag.length,X1=()=>X(1),AG=f=>()=>f(AW(ag,0)),C23=L<2||L>3,SD=lf=>!L||L>2?X1:()=>{const t=S(ag[0][0]()),n=L==2?U(ag[1]):1;if(n<0)X(1);return t.slice(lf?0:-n||t.length,lf?n:undefined)},PT=k=>L!=1?X1:()=>{const n=floor(N(ag[0][0]()));if(n<61||n>2958465)X(5);const d=new Date((n-25569)*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k]}
const FT={SUM:()=>AG(x=>Z(x.reduce((s,v)=>s+v,0))),AVERAGE:()=>AG(x=>!x.length?X(0):Z(x.reduce((s,v)=>s+v,0)/x.length)),MIN:()=>AG(x=>!x.length?0:min(...x)),MAX:()=>AG(x=>!x.length?0:max(...x)),
COUNT:()=>()=>AW(ag,2),CONCAT:()=>()=>AW(ag,1),
IF:()=>C23?X1:()=>B(ag[0][0]())?ag[1][0]():L==3?ag[2][0]():false,
VLOOKUP:()=>L<3||L>4?X1:()=>G(ag,1),MATCH:()=>C23?X1:()=>G(ag,0),
INDEX:()=>C23||!ag[0][1]?X1:()=>{const q=ag[0][1];let rw=U(ag[1]),cn=L==3?U(ag[2]):q[2]==q[4]&&q[3]>q[1]?rw:1;if(L<3&&cn==rw)rw=1;if(rw<1||cn<1)X(1);if(rw>q[4]-q[2]+1||cn>q[3]-q[1]+1)X(2);return V(q[1]+cn-1,q[2]+rw-1)},
LEFT:()=>SD(1),RIGHT:()=>SD(0),LEN:()=>L!=1?X1:()=>S(ag[0][0]()).length,
DATE:()=>L!=3?X1:()=>{const p=ag.map(U);if(p[0]<1900||p[0]>9999)X(5);const s=Date.UTC(p[0],p[1]-1,p[2])/864e5+25569;return s>=61&&s<=2958465?s:X(5)},
YEAR:()=>PT(0),MONTH:()=>PT(1),DAY:()=>PT(2)}
return FT[w]?FT[w]():()=>X(3)}
// Binary ops: coerce left before evaluating right (first error wins).
const W=(op,lf,rf)=>{const a=lf()
if(op=='&')return S(a)+S(rf())
if('=<>'.includes(op[0])){if(ie(a))th(a);const b=rf();if(ie(b))th(b);const o=Q(a,b);return!!([22,49,42][o+1]>>['=','<>','<','>','<=','>='].indexOf(op)&1)}
const x=N(a),y=N(rf());if(op=='/')return y?Z(x/y):X(0)
if(op=='^'){if(!x&&y<=0)X(y?0:5);const p=pow(x,y);return p!=p?X(5):Z(p)}
return Z(op=='+'?x+y:op=='-'?x-y:x*y)}
// Parser: primaries yield [fn,rect]; referenced rects go to rf.
const ps=s=>{let i=0;const rf=[],sk=()=>{while(s[i]==' '||s[i]=='\t')i++},eat=v=>(sk(),s.startsWith(v,i)&&(i+=v.length,1)),cc=x=>[x.charCodeAt()-64,+x.slice(1)]
function pr(){const m=/^\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![\w.(])|([A-Za-z_][\w.]*))/.exec(s.slice(i));if(m)i+=m[0].length
if(!m){eat('(');const e=ex(1);return eat(')'),e}
if(m[1]!=null||m[2]!=null){const v=m[1]!=null?+m[1]:m[2].slice(1,-1).replaceAll('""','"');return[()=>v,null]}
if(m[3]!=null){const p=m[3].replaceAll('$','').split(':'),a=cc(p[0]),b=p[1]?cc(p[1]):a,q=[2,min(a[0],b[0]),min(a[1],b[1]),max(a[0],b[0]),max(a[1],b[1])];rf.push(q);return[p[1]?()=>X(1):()=>V(a[0],a[1]),q]}
const w=m[4].toUpperCase();if(eat('(')){const ag=[];if(!eat(')')){do ag.push(ex(1));while(eat(','));eat(')')}return[C(w,ag),null]}return[w=='TRUE'||w=='FALSE'?()=>w=='TRUE':()=>X(3),null]}
const PR={'=':1,'<>':1,'<':1,'>':1,'<=':1,'>=':1,'&':2,'+':3,'-':3,'*':4,'/':4,'^':5},ex=p=>{let a;sk();const c=s[i];if('-+'.includes(c)){i++;const r=ex(6);a=[c=='+'?r[0]:()=>-N(r[0]())||0,null]}else a=pr();while(eat('%')){const l=a;a=[()=>N(l[0]())/100,null]}for(;;){sk();const t=s.slice(i,i+2),o=PR[t]?t:PR[s[i]]&&s[i];if(!o||PR[o]<p)return a;i+=o.length;const r=ex(PR[o]+1),l=a;a=[()=>W(o,l[0],r[0]),null]}}
return[ex(1)[0],rf]}
for(const line of text.split('\n'))if(line){const[ref,ct]=line.split('\t'),c=ref.charCodeAt()-64,r=+ref.slice(1),fo=ct[0]=='='
let f,rf=[];if(fo)try{[f,rf]=ps(ct.slice(1))}catch{f=()=>X(1)}
const ce={ref,c,r,f,rf,v:fo?undefined:cst(ct)};at[r*32+c]=ce;if(fo)fl.push(ce)}
// A cell reaching itself through named cells is circular (#CIRC!, z).
for(const f of fl){f.d=[];for(const n of f.rf)for(const g of fl)if(g.c>=n[1]&&g.c<=n[3]&&g.r>=n[2]&&g.r<=n[4])f.d.push(g)}
let gn=0;const cyc=(v,w)=>w.d.some(u=>u==v||u.g!=gn&&(u.g=gn,cyc(v,u)))
for(const f of fl){gn++;if(cyc(f,f))f.z=1}
return fl.map(f=>{const v=V(f.c,f.r);return`${f.ref}\t${ie(v)?v.e:T(v)=='b'?v?'TRUE':'FALSE':T(v)=='s'?JSON.stringify(v):''+(v||0)}\n`}).join('')}
for(const id of F.readdirSync(I)){const d=O+'/'+id;F.mkdirSync(d,{recursive:true});F.writeFileSync(d+'/values.txt',solve(F.readFileSync(I+'/'+id+'/workbook.txt','utf8')))}
