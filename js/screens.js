/* ===== Telas ===== */
const NAV=[["inicio","⌂ Início"],["todos","▤ Todos os Arquivos"],["img","❀ Imagens"],["vid","▶ Vídeos"],["aud","♫ Áudios"],["doc","≣ Documentos"],["colecoes","▣ Coleções"],["favoritos","★ Favoritos"],["recentes","◷ Adicionados Recentemente"],["config","⚙ Configurações"]];
function render(){
 const r=route(),col=db.cols.find(c=>"colecao-"+c.id==r);
 $("#nav").innerHTML=NAV.map(([k,l])=>`<a href="#${k}" class="${k==r||col&&k=="colecoes"?"on":""}">${l}</a>`).join("");
 const q=$("#q").value.trim().toLowerCase();
 let html;
 if(r=="inicio"&&!q) html=`<div class="title"><h1>Bem-vindo ao Florarium</h1>Seu jardim pessoal de mídias digitais.</div><div class="panel"><div class="grid">${Object.entries(TYPES).map(([k,t])=>`<a href="#${k}" class="card" style="color:inherit;text-decoration:none;border:1px solid var(--soft)"><b>${t[1]} ${t[0]}</b><span>${db.files.filter(x=>x.type==k).length} arquivo(s)</span></a>`).join("")}</div></div><h2>Adicionados recentemente</h2>${cards(recent().slice(0,4))}<h2>Coleções recentes</h2>${colCards()}<h2>Armazenamento</h2>${storage()}`;
 else if(r=="colecoes"&&!q) html=`<h2>Coleções</h2><p><button data-act="newcol">Nova coleção</button></p>${colCards()}`;
 else if(r=="config") html=`<h2>Configurações</h2><p>Visualização padrão: ${toggle()}</p>${storage()}<p>Arquivos, nomes, pastas e coleções ficam salvos neste navegador, neste aparelho. Guarde sempre uma cópia dos originais: limpar os dados do navegador apaga tudo.</p><button data-act="reset">Restaurar demonstração</button>`;
 else{
  let list=db.files, title=col?col.name:(NAV.find(n=>n[0]==r)||NAV[1])[1];
  if(q&&(r=="inicio"||r=="colecoes")) title="Resultados da pesquisa";
  if(col) list=list.filter(x=>x.cols.includes(col.id));
  if(TYPES[r]) list=list.filter(x=>x.type==r);
  if(r=="favoritos") list=list.filter(x=>x.fav);
  if(r=="recentes") list=recent().slice(0,12);
  const inFolders=r=="todos"&&!q;
  if(inFolders) list=list.filter(x=>x.folder==folder);
  if(kind&&!TYPES[r]) list=list.filter(x=>x.type==kind);
  list=list.filter(x=>x.name.toLowerCase().includes(q)).sort((a,b)=>sort=="name"?a.name.localeCompare(b.name):sort=="size"?b.size-a.size:b.date.localeCompare(a.date));
  const cur=db.folders.find(p=>p.id==folder);
  html=`<h2>${esc(title)}</h2><div class="bar">${toggle()}<select id="sort" aria-label="Ordenar">${opts([["date","Mais recentes"],["name","Nome"],["size","Maior tamanho"]],sort)}</select>${TYPES[r]?"":`<select id="kind" aria-label="Filtrar por categoria">${opts([["","Todas as categorias"],...Object.entries(TYPES).map(([k,t])=>[k,t[0]])],kind)}</select>`}${col?`<button data-act="rencol">Renomear coleção</button><button data-act="delcol">Excluir coleção</button>`:""}</div>`;
  if(inFolders){
   if(cur) html+=`<div class="row"><button data-folder="${cur.parent||""}">Voltar</button><b>${esc(cur.name)}</b><button data-act="renfolder">Renomear pasta</button><button data-act="delfolder">Excluir pasta</button></div><br>`;
   html+=`<div class="row">${db.folders.filter(p=>p.parent==folder).map(p=>`<button data-folder="${p.id}">🗀 ${esc(p.name)}</button>`).join("")}</div><br>`;
  }
  html+=cards(list,col?"Coleção vazia. Abra um arquivo e marque esta coleção.":undefined);
 }
 $("#view").innerHTML=html;
}
const toggle=()=>`<span><button data-mode="grid" class="${db.view=="grid"?"on":""}">Grade</button> <button data-mode="list" class="${db.view=="list"?"on":""}">Lista</button></span>`;
const opts=(a,v)=>a.map(([k,l])=>`<option value="${k}" ${k==v?"selected":""}>${l}</option>`).join("");
const commit=()=>{Repo.save(db);render()};

