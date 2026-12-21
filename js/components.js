/* ===== Utilitários e componentes ===== */
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const size=b=>b>=1048576?(b/1048576).toLocaleString("pt-BR",{maximumFractionDigits:1})+" MB":Math.ceil(b/1024)+" KB";
const ext=n=>n.includes(".")?n.split(".").pop().toUpperCase():"—";
const date=d=>d.split("-").reverse().join("/");
const route=()=>location.hash.slice(1)||"inicio";
const thumb=x=>`<div class="thumb">${urls[x.id]&&x.type=="img"?`<img src="${urls[x.id]}" alt="">`:urls[x.id]&&x.type=="vid"?`<video src="${urls[x.id]}" muted></video>`:TYPES[x.type][1]}</div>`;
const card=x=>`<button class="card" data-file="${x.id}">${thumb(x)}<div><b title="${esc(x.name)}">${x.fav?"★ ":""}${esc(x.name)}</b><span>${ext(x.name)}, ${size(x.size)}</span></div>${db.view=="list"?`<span>${date(x.date)}</span>`:""}</button>`;
const cards=(list,empty="Nenhum arquivo aqui. Envie um arquivo ou ajuste a pesquisa.")=>list.length?`<div class="${db.view=="list"?"list":"grid"}">${list.map(card).join("")}</div>`:`<p>${empty}</p>`;
const colCards=()=>`<div class="grid">${db.cols.map(c=>`<a href="#colecao-${c.id}" class="folder" style="color:inherit;text-decoration:none"><span class="tag"><b>${esc(c.name)}</b><br>${db.files.filter(x=>x.cols.includes(c.id)).length} arquivo(s)</span></a>`).join("")}</div>`;
const recent=()=>[...db.files].sort((a,b)=>b.date.localeCompare(a.date));
function storage(){
 const total=db.files.reduce((s,x)=>s+x.size,0),quota=Math.max(1024**3,total);
 const colors=["--deep","--ocean","--soft","--dark"];
 const sum=k=>db.files.filter(x=>x.type==k).reduce((s,x)=>s+x.size,0);
 return `<p>${size(total)} usados de ${size(quota)} (cota simulada)</p><div class="meter">${Object.keys(TYPES).map((k,i)=>`<div style="width:${sum(k)/quota*100}%;background:var(${colors[i]})"></div>`).join("")}</div><p>${Object.entries(TYPES).map(([k,t])=>`${t[1]} ${t[0]}: ${size(sum(k))}`).join(" &nbsp; ")}</p>`;
}

