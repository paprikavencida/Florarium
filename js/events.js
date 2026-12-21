/* ===== Eventos ===== */
document.addEventListener("click",e=>{
 const t=e.target.closest("button");if(!t)return;
 const {file,folder:fo,mode,act}=t.dataset,col=db.cols.find(c=>"colecao-"+c.id==route()),cur=db.folders.find(p=>p.id==folder);
 if(file) details(db.files.find(x=>x.id==file));
 if(fo!==undefined){folder=fo||null;render()}
 if(mode){db.view=mode;commit()}
 if(act=="close")dlg.close();
 if(act=="newcol")ask("Nova coleção","",v=>db.cols.unshift({id:"c"+ ++db.seq,name:v}));
 if(act=="rencol")ask("Renomear coleção",col.name,v=>col.name=v);
 if(act=="delcol")sure("Excluir a coleção? Os arquivos serão mantidos.",()=>{db.cols=db.cols.filter(c=>c!=col);db.files.forEach(x=>x.cols=x.cols.filter(i=>i!=col.id));location.hash="colecoes"});
 if(act=="renfolder")ask("Renomear pasta",cur.name,v=>cur.name=v);
 if(act=="delfolder")sure("Excluir a pasta? O conteúdo sobe um nível.",()=>{[...db.files].forEach(x=>{if(x.folder==cur.id)x.folder=cur.parent});db.folders.forEach(p=>{if(p.parent==cur.id)p.parent=cur.parent});db.folders=db.folders.filter(p=>p!=cur);folder=cur.parent});
 if(act=="reset")sure("Apagar todos os seus arquivos e restaurar a demonstração?",()=>{db=seed();folder=null;for(const k in urls)delete urls[k];Blobs.run("readwrite",s=>s.clear()).catch(()=>{})});
});
$("#view").onchange=e=>{if(e.target.id=="sort")sort=e.target.value;if(e.target.id=="kind")kind=e.target.value;render()};
$("#q").oninput=render;
$("#newf").onclick=()=>ask("Nova pasta","",v=>{db.folders.push({id:"p"+ ++db.seq,name:v,parent:folder});location.hash="todos"});
$("#up").onclick=()=>$("#file").click();
$("#file").onchange=e=>{
 for(const file of e.target.files){
  const m=file.type.split("/")[0],id=++db.seq;
  urls[id]=URL.createObjectURL(file);
  Blobs.run("readwrite",s=>s.put(file,id)).catch(()=>modal("Arquivo não salvo",`<p>O navegador não conseguiu guardar “${esc(file.name)}”. Ele ficará disponível só até fechar a página. Verifique o espaço livre e se a janela não é anônima.</p>`));
  db.files.push({id,name:file.name,type:{image:"img",video:"vid",audio:"aud"}[m]||"doc",size:file.size,date:new Date().toLocaleDateString("sv"),fav:false,cols:[],folder:route()=="todos"?folder:null});
 }
 e.target.value="";$("#q").value="";kind="";
 if(route()=="todos")commit();else{Repo.save(db);location.hash="recentes";render()}
};
addEventListener("hashchange",()=>{kind="";$("#q").value="";render()});
render();
restore();
navigator.storage?.persist?.().catch(()=>{});
