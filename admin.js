const form=$('#form'),F=form.elements,opened=new Set();
$('#vis').append(...Object.entries(VIS).map(([name,t])=>h('label',{className:'c'},h('input',{type:'checkbox',name,checked:true}),t)));
const say=t=>$('#msg').textContent=t;
async function run(fn,ok){try{await fn();say(ok)}catch(e){say('Não foi possível concluir: '+e.message)}}
function twice(label,fn){const b=h('button',{type:'button',textContent:label});b.onclick=()=>{if(b.dataset.ok)return fn();b.dataset.ok=1;b.textContent='Confirmar exclusão';setTimeout(()=>{delete b.dataset.ok;b.textContent=label},3000)};return b}
function adminDraw(){for(const b of $('#tabs').children){const t=b.dataset.t;b.className=t===tab?'on':'';b.textContent={prod:`Produtos (${P.length})`,cats:`Categorias (${C.length})`,conf:'Contatos'}[t];$('#'+t).hidden=t!==tab||!form.hidden}
 const q=$('#aq').value.toLowerCase();
 $('#list').replaceChildren(...P.filter(p=>p.nome.toLowerCase().includes(q)).map(p=>h('article',{className:'card'},h('div',{className:'ph'},media((p.media||[])[0]),h('span',{className:'tag',textContent:catName(p.cat)})),h('div',{className:'i'},h('h3',{textContent:p.nome}),h('div',{className:'mut',textContent:`Código ${p.cod??'-'}, ${p.tempo??'-'} min`}),h('div',{className:'price',textContent:p.preco!=null?brl(p.preco):'Sem preço'})),
  h('div',{className:'row'},h('button',{textContent:'✎ Editar',onclick:()=>open(p)}),twice('Excluir',()=>run(async()=>{await db.doc('produtos/'+p.id).delete();for(const m of p.media||[])await assets.delete(m.id)},'Produto excluído.'))))));
 $('#cattitle').textContent=`Categorias cadastradas (${C.length})`;
 $('#catlist').replaceChildren(...C.map(c=>{const items=P.filter(p=>p.cat===c.id),del=twice('Excluir',()=>items.length?say('Há produtos nesta categoria. Mova-os antes.'):run(()=>db.doc('categorias/'+c.id).delete(),'Categoria excluída.'));del.addEventListener('click',e=>e.preventDefault());
  const d=h('details',{className:'card',style:'margin-bottom:12px',open:opened.has(c.id)},h('summary',{className:'cathead'},h('span',{textContent:'▸'}),h('div',{},h('h3',{textContent:c.nome}),h('div',{className:'mut',textContent:c.desc||''})),h('span',{className:'mut',textContent:items.length+(items.length===1?' produto':' produtos')}),del),
   h('ul',{},...(items.length?items.map(p=>h('li',{},h('button',{type:'button',textContent:p.nome,onclick:()=>{tab='prod';open(p)}}))):[h('li',{textContent:'Nenhum produto vinculado.'})])));
  d.ontoggle=()=>d.open?opened.add(c.id):opened.delete(c.id);return d}))}
function thumbs(){$('#thumbs').replaceChildren(...keep.map((m,i)=>h('button',{type:'button',className:'th ph'+(i===sel?' on':''),ariaLabel:i?'Mídia '+(i+1):'Capa',onclick:()=>{sel=i;thumbs()}},media(m),!i&&h('span',{className:'tag',textContent:'Capa'}))));
 const m=keep[sel];$('#adj').hidden=!m;if(!m)return;$('#prev').replaceChildren(media(m,true));
 for(const r of form.querySelectorAll('[data-k]')){r.value=m[r.dataset.k]??(r.dataset.k==='z'?1:0);r.disabled=!!m.video}}
for(const r of form.querySelectorAll('[data-k]'))r.oninput=()=>{keep[sel][r.dataset.k]=+r.value;$('#prev').replaceChildren(media(keep[sel]))};
$('#rot').onclick=()=>{keep[sel].r=((keep[sel].r||0)+90)%360;thumbs()};
$('#cover').onclick=()=>{keep.unshift(...keep.splice(sel,1));sel=0;thumbs()};
$('#rm').onclick=()=>{keep.splice(sel,1);sel=0;thumbs()};
$('#files').onchange=e=>{for(const file of e.target.files)keep.push({file,url:URL.createObjectURL(file),video:file.type.startsWith('video')});e.target.value='';thumbs()};
function options(){const v=F.cat.value;F.cat.replaceChildren(h('option',{value:'',textContent:'Escolha'}),...C.map(c=>h('option',{value:c.id,textContent:c.nome})));F.cat.value=v}
function open(p){if(busy)return;edit=p;form.reset();options();say('');keep=(p?.media||[]).map(m=>({...m}));sel=0;
 for(const k of['cod','nome','cat','desc','alt','larg','esp','tempo','preco','mat','extra'])F[k].value=p?.[k]??'';
 if(!p)F.cod.value=Math.max(0,...P.map(x=>x.cod||0))+1;for(const k in VIS)F[k].checked=p?.[k]!==false;
 $('#ftitle').textContent=p?'Editando: '+p.nome:'Novo produto';form.hidden=false;thumbs();adminDraw()}
function close(){form.hidden=true;edit=null;keep=[];adminDraw()}
$('#new').onclick=()=>open(null);$('#cancel').onclick=()=>{if(!busy)close()};
form.onsubmit=async e=>{e.preventDefault();if(busy)return;const cod=+F.cod.value,old=edit;
 if(P.some(p=>p.cod===cod&&p.id!==old?.id))return say('Já existe um produto com esse código.');
 busy=true;$('#save').disabled=true;say('Enviando…');
 await run(async()=>{const added=[],list=[];
  try{for(const{file,url,...m}of keep){if(file){const a=await assets.upload(file);added.push(a.id);m.id=a.id}list.push(m)}
   const data={cod,media:list,at:old?.at||Date.now()};for(const k of['nome','cat','desc','mat','extra'])data[k]=F[k].value;for(const k of['alt','larg','esp','tempo','preco'])data[k]=num(F[k].value);for(const k in VIS)data[k]=F[k].checked;
   await(old?db.doc('produtos/'+old.id):db.collection('produtos').doc()).set(data)}catch(x){for(const id of added)await assets.delete(id);throw x}
  close();for(const m of old?.media||[])if(!list.some(n=>n.id===m.id))await assets.delete(m.id)},'Produto salvo.');
 busy=false;$('#save').disabled=false};
$('#tabs').onclick=e=>{if(e.target.dataset.t&&!busy){tab=e.target.dataset.t;close()}};$('#aq').oninput=adminDraw;
$('#catform').onsubmit=e=>{e.preventDefault();const n=$('#newcat').value.trim();if(!n||C.some(c=>c.nome.toLowerCase()===n.toLowerCase()))return say('Digite um nome que ainda não exista.');run(async()=>{await db.collection('categorias').doc().set({nome:n,desc:$('#newdesc').value.trim()});$('#catform').reset()},'Categoria criada.')};
$('#saveconf').onclick=()=>run(()=>db.doc('config/loja').set({phone:$('#phone').value.replace(/\D/g,''),insta:$('#insta').value.trim().replace('@','')}),'Contatos salvos.');
window.onData=()=>{options();adminDraw()};
async function gate(){const{data}=await sb.auth.getSession();let ok=false;if(data.session){ok=(await sb.rpc('is_admin')).data===true;if(!ok)$('#lmsg').textContent='Esta conta não é de administrador.'}
 $('#login').hidden=ok;$('#admin').hidden=!ok;$('#logout').hidden=!data.session;if(ok)adminDraw()}
$('#login').onsubmit=async e=>{e.preventDefault();const{error}=await sb.auth.signInWithPassword({email:$('#email').value,password:$('#pass').value});$('#lmsg').textContent=error?'E-mail ou senha incorretos.':'';gate()};
$('#logout').onclick=async()=>{await sb.auth.signOut();location.reload()};gate();
