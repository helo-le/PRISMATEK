
const $=s=>document.querySelector(s);
let P=[],C=[],cfg={},cat='',tab='prod',edit=null,keep=[],sel=0,busy=false;
function h(t,p={},...k){const e=Object.assign(document.createElement(t),p);e.append(...k.filter(x=>x!=null&&x!==false&&x!==''));return e}
const VIS={va:'Altura',vl:'Largura',ve:'Espessura',vt:'Tempo de máquina',vp:'Orçamento',vv:'Vídeo',vd:'Descrição'};
const num=v=>v===''||v==null?null:Number(v),brl=v=>Number(v).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const catName=id=>C.find(c=>c.id===id)?.nome||'Sem categoria',price=p=>p.vp!==false&&p.preco!=null?p.preco:null;
const src=m=>m.url||fileUrl(m.id),pub=p=>(p.media||[]).filter(m=>!m.video||p.vv!==false);
function media(m,controls){if(!m)return h('span',{textContent:'Sem foto'});if(m.video)return h('video',{src:src(m),controls,muted:!controls,preload:'metadata',playsInline:true});
 const i=h('img',{src:src(m),alt:'',loading:'lazy'});i.style.transform=`translate(${+m.x||0}%,${+m.y||0}%) scale(${+m.z||1}) rotate(${+m.r||0}deg)`;return i}
const wa=t=>'https://wa.me/'+(cfg.phone||'')+'?text='+encodeURIComponent(t),ig=()=>'https://instagram.com/'+encodeURIComponent(cfg.insta||'');
const out=(href,textContent,c='')=>h('a',{className:'btn '+c,href,textContent,target:'_blank',rel:'noopener'});
const quote=p=>`Olá! Gostaria de solicitar um orçamento do produto ${p.nome} (código ${p.cod??'-'}).\n${location.origin+location.pathname}#p-${p.id}`;
const contacts=(msg,long)=>[out(wa(msg),long?'Solicitar orçamento via WhatsApp':'Solicitar orçamento','pri'),cfg.insta&&out(ig(),'Instagram')];
function catalog(){const q=$('#q').value.toLowerCase(),mp=num($('#fp').value),mt=num($('#ft').value),ms=num($('#fs').value);
 const r=P.filter(p=>(p.nome+' '+(p.mat||'')+' '+(p.vd!==false&&p.desc||'')).toLowerCase().includes(q)&&(!cat||p.cat===cat)&&(mp==null||price(p)!=null&&price(p)<=mp)&&(mt==null||p.vt!==false&&p.tempo!=null&&p.tempo<=mt)&&(ms==null||(p.larg||p.alt)&&Math.max(p.larg||0,p.alt||0)<=ms));
 $('#count').textContent=!P.length?'Nenhum produto publicado ainda.':r.length?'':'Nada encontrado. Limpe algum filtro.';
 $('#grid').replaceChildren(...r.map(p=>h('article',{className:'card'},h('a',{href:'#p-'+p.id},h('div',{className:'ph'},media(pub(p)[0]),h('span',{className:'tag',textContent:catName(p.cat)})),h('div',{className:'i'},h('h3',{textContent:p.nome}),h('div',{className:'mut',textContent:p.vd!==false&&p.desc||''}))),
  h('div',{className:'row'},h('div',{},h('div',{className:'mut',textContent:price(p)!=null?'a partir de':''}),h('div',{className:'price',textContent:price(p)!=null?brl(p.preco):'Sob consulta'})),h('div',{className:'row'},...contacts(quote(p)))))))}
function detail(p){const d=$('#detail');if(!p){d.replaceChildren(h('p',{textContent:'Produto não encontrado.'}),h('a',{className:'btn',href:'#produtos',textContent:'← Voltar ao portfólio'}));return}
 const list=pub(p),stage=h('div',{className:'ph card'}),show=i=>{const m=list[i],el=media(m,true);if(m&&!m.video){el.className='zoom';el.tabIndex=0;el.alt='Ampliar foto de '+p.nome;el.onclick=()=>zoom(list,m);el.onkeydown=e=>{if(e.key==='Enter')zoom(list,m)}}stage.replaceChildren(el,h('span',{className:'tag',textContent:m&&!m.video?'Toque na foto para ampliar':''}))};show(0);
 const specs=[p.va!==false&&p.alt!=null&&['Altura total',p.alt+' cm'],p.vl!==false&&p.larg!=null&&['Largura total',p.larg+' cm'],p.ve!==false&&p.esp!=null&&['Espessura da chapa',p.esp+' mm'],p.vt!==false&&p.tempo!=null&&['Tempo de máquina',p.tempo+' min'],p.mat&&['Materiais',p.mat],...(p.extra||'').split('\n').filter(Boolean).map(l=>{const[a,...b]=l.split(':');return b.length?[a,b.join(':')]:['Detalhe',a]})].filter(Boolean);
 d.replaceChildren(h('div',{className:'row',style:'justify-content:space-between;margin-top:20px'},h('a',{className:'btn',href:'#produtos',textContent:'← Voltar ao portfólio'}),h('span',{className:'mut',textContent:'Código: '+(p.cod??'-')})),
  h('div',{className:'two'},h('div',{},stage,h('div',{className:'row',style:'margin-top:10px'},...(list.length>1?list.map((m,i)=>h('button',{className:'th ph',ariaLabel:'Mídia '+(i+1),onclick:()=>show(i)},media(m))):[])),h('div',{className:'box'},h('h3',{textContent:'Qualidade garantida'}),h('div',{className:'mut',textContent:'Cada peça passa por um processo de corte de alta precisão.'}))),
  h('div',{className:'box',style:'margin:0'},h('div',{className:'sub',textContent:catName(p.cat)}),h('h1',{textContent:p.nome}),price(p)!=null&&h('div',{className:'spec'},'Orçamento sugerido',h('span',{className:'price',textContent:brl(p.preco)})),p.vd!==false&&p.desc&&h('p',{textContent:p.desc}),h('h3',{textContent:'Especificações técnicas'}),...specs.map(([a,b])=>h('div',{className:'spec'},h('span',{textContent:a}),h('b',{textContent:b}))),h('div',{className:'row'},...contacts(quote(p),true)))))}
function zoom(list,m){const d=$('#lb'),f=list.filter(x=>!x.video);let i=f.indexOf(m);const img=h('img',{alt:'Foto ampliada'}),go=n=>{i=(i+n+f.length)%f.length;img.src=src(f[i])};go(0);
 d.replaceChildren(img,h('div',{className:'row'},f.length>1&&h('button',{textContent:'← Anterior',onclick:()=>go(-1)}),h('button',{textContent:'Fechar',onclick:()=>d.close()}),f.length>1&&h('button',{textContent:'Próxima →',onclick:()=>go(1)})));d.showModal()}
function draw(){if($('#grid')){$('#chips').replaceChildren(...[{id:'',nome:'Todos'},...C].map(c=>h('button',{textContent:c.nome,className:c.id===cat?'on':'',onclick:()=>{cat=c.id;draw()}})));
 $('#social').replaceChildren(...contacts('Olá! Gostaria de solicitar um orçamento.').filter(Boolean));catalog();if(location.hash.startsWith('#p-'))route()}window.onData?.()}
function route(){if(!$('#grid'))return;const k=location.hash.slice(1),det=k.startsWith('p-');$('#detail').hidden=!det;$('#home').hidden=det;$('#lb').close();
 if(det)detail(P.find(p=>p.id===k.slice(2)));else{$('#detail').replaceChildren();if(['produtos','contato'].includes(k))$('#'+k).scrollIntoView();else scrollTo(0,0)}}
addEventListener('hashchange',route);
for(const i of['q','fp','ft','fs'])if($('#'+i))$('#'+i).oninput=catalog;
const docs=s=>s.docs.map(d=>({id:d.id,...d.data()})),fail=()=>{if($('#count'))$('#count').textContent='Erro ao carregar. Recarregue a página.'};
db.collection('produtos').onSnapshot(s=>{P=docs(s).sort((a,b)=>b.at-a.at);draw()},fail);
db.collection('categorias').onSnapshot(s=>{C=docs(s).sort((a,b)=>a.nome.localeCompare(b.nome));draw()},fail);
db.doc('config/loja').onSnapshot(s=>{cfg=s.data()||{};if($('#phone')&&!$('#conf').contains(document.activeElement)){$('#phone').value=cfg.phone||'';$('#insta').value=cfg.insta||''}draw()},fail);
