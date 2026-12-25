const sb=supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY),listeners=[];
const check=r=>{if(r.error)throw r.error;return r.data};
const fileUrl=id=>sb.storage.from('midia').getPublicUrl(id).data.publicUrl;
const reload=()=>listeners.forEach(f=>f());
function watch(load,err){const f=()=>load().catch(err);listeners.push(f);f()}
function docRef(col,id){return{
 async set(data){check(await sb.from('docs').upsert({col,id,data}));reload()},
 async delete(){check(await sb.from('docs').delete().match({col,id}));reload()},
 onSnapshot(cb,err){watch(async()=>{const r=check(await sb.from('docs').select('data').match({col,id}).maybeSingle());cb({data:()=>r?.data})},err)}}}
const db={doc:p=>docRef(...p.split('/')),collection:col=>({doc:()=>docRef(col,crypto.randomUUID()),
 onSnapshot(cb,err){watch(async()=>{const r=check(await sb.from('docs').select('id,data').eq('col',col));cb({docs:r.map(x=>({id:x.id,data:()=>x.data}))})},err)}})};
const assets={async upload(file){const id=crypto.randomUUID()+'.'+file.name.split('.').pop().toLowerCase();check(await sb.storage.from('midia').upload(id,file,{contentType:file.type}));return{id}},
 async delete(id){check(await sb.storage.from('midia').remove([id]))}};
sb.channel('docs').on('postgres_changes',{event:'*',schema:'public',table:'docs'},reload).subscribe();
document.addEventListener('visibilitychange',()=>{if(!document.hidden)reload()});
