const defaults=[
 {id:"fortnite",name:"Fortnite",url:"https://www.fortnite.com/",emoji:"🎯",type:"games",desc:"Página oficial"},
 {id:"crazygames",name:"CrazyGames",url:"https://www.crazygames.com/",emoji:"🕹️",type:"games",desc:"Juegos web"},
 {id:"poki",name:"Poki",url:"https://poki.com/",emoji:"🎮",type:"games",desc:"Juegos web"},
 {id:"nowgg",name:"now.gg",url:"https://now.gg/",emoji:"☁️",type:"games",desc:"Juegos en navegador"},
 {id:"youtube",name:"YouTube",url:"https://www.youtube.com/",emoji:"▶️",type:"apps",desc:"Vídeos"},
 {id:"xbox",name:"Xbox",url:"https://www.xbox.com/",emoji:"❎",type:"apps",desc:"Web oficial"}
];
let items=JSON.parse(localStorage.getItem("xboxHomeItems")||"null")||defaults;
let section="home", selected=0, editId=null, pad=null, lastMove=0, lastAction=0;
const $=id=>document.getElementById(id);
function save(){localStorage.setItem("xboxHomeItems",JSON.stringify(items));render()}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function tileHTML(x){return `<button class="tile" data-id="${esc(x.id)}"><span class="emoji">${esc(x.emoji||"🎮")}</span><strong>${esc(x.name)}</strong><small>${esc(x.desc||new URL(x.url).hostname)}</small><button class="remove" data-remove="${esc(x.id)}" aria-label="Eliminar">×</button></button>`}
function render(){
 $("homeTiles").innerHTML=items.slice(0,4).map(tileHTML).join("");
 $("gameTiles").innerHTML=items.filter(x=>x.type==="games").map(tileHTML).join("")||'<p class="hint">Todavía no hay juegos. Pulsa Añadir.</p>';
 $("appTiles").innerHTML=items.filter(x=>x.type==="apps").map(tileHTML).join("")||'<p class="hint">Todavía no hay aplicaciones. Pulsa Añadir.</p>';
 document.querySelectorAll(".tile").forEach(b=>b.addEventListener("click",e=>{if(e.target.closest("[data-remove]"))return;openTile(b.dataset.id)}));
 document.querySelectorAll("[data-remove]").forEach(b=>b.addEventListener("click",e=>{e.stopPropagation();items=items.filter(x=>x.id!==b.dataset.remove);save();toast("Acceso eliminado")}));
 highlight();
}
function toast(t){$("toast").textContent=t;$("toast").classList.add("show");setTimeout(()=>$("toast").classList.remove("show"),1800)}
function showSection(s){section=s;document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id===s));document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b.dataset.section===s));selected=0;highlight()}
function currentTiles(){let p=section==="home"?items.slice(0,4):items.filter(x=>x.type===section);return p}
function highlight(){document.querySelectorAll(".tile").forEach(b=>b.classList.remove("selected"));let list=[...document.querySelectorAll("#"+section+" .tile")];if(list.length)list[Math.min(selected,list.length-1)]?.classList.add("selected")}
function move(dx,dy){let list=[...document.querySelectorAll("#"+section+" .tile")];if(!list.length)return;let cols=innerWidth<=560?2:Math.max(1,Math.floor(document.querySelector("#"+section+" .tiles")?.clientWidth/150)||2);selected=(selected+dy*cols+dx+list.length)%list.length;highlight()}
function openTile(id){let x=items.find(x=>x.id===id);if(!x)return;window.open(x.url,"_blank","noopener");}
function nextSection(dir){let order=["home","games","apps","settings"];showSection(order[(order.indexOf(section)+dir+order.length)%order.length])}
function add(type){editId=null;$("dialogTitle").textContent="Añadir acceso";$("tileName").value="";$("tileUrl").value="";$("tileEmoji").value="🎮";$("tileType").value=type;$("tileDialog").showModal()}
$("addGame").onclick=()=>add("games");$("addApp").onclick=()=>add("apps");
$("tileForm").addEventListener("submit",e=>{if(e.submitter?.id!=="saveTile")return;e.preventDefault();let name=$("tileName").value.trim(),url=$("tileUrl").value.trim();try{let u=new URL(url);if(!["http:","https:"].includes(u.protocol))throw 0;items.push({id:"custom-"+Date.now(),name,url:u.href,emoji:$("tileEmoji").value||"🎮",type:$("tileType").value,desc:u.hostname});save();$("tileDialog").close();toast("Acceso añadido")}catch{toast("Escribe una dirección web válida") }});
$("reset").onclick=()=>{items=defaults.slice();save();toast("Tarjetas restauradas")};
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>showSection(b.dataset.section));
document.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>showSection(b.dataset.go));
function tick(){let d=new Date();$("clock").textContent=d.toLocaleTimeString("es-CL",{hour:"2-digit",minute:"2-digit"})}tick();setInterval(tick,30000);
function activate(){if(section==="settings")return;let list=[...document.querySelectorAll("#"+section+" .tile")];let b=list[Math.min(selected,list.length-1)];if(b)openTile(b.dataset.id)}
function back(){if(section!=="home")showSection("home");else toast("Estás en Inicio")}
window.addEventListener("keydown",e=>{if(e.key==="ArrowRight")move(1,0);else if(e.key==="ArrowLeft")move(-1,0);else if(e.key==="ArrowDown")move(0,1);else if(e.key==="ArrowUp")move(0,-1);else if(e.key==="Enter"||e.key===" ")activate();else if(e.key==="Escape"||e.key==="Backspace")back()});
function poll(){
 if(!navigator.getGamepads){requestAnimationFrame(poll);return}
 const pads=navigator.getGamepads();pad=[...pads].find(Boolean)||null;
 if(pad){$("padStatus").classList.add("connected");$("padStatus").innerHTML="<i></i> Mando conectado";$("padName").textContent=pad.id||"Mando Bluetooth";$("padButtons").textContent=pad.buttons.length+" botones";
  const now=Date.now(), axes=pad.axes||[], b=pad.buttons||[];
  if(now-lastMove>180){if(b[14]?.pressed||axes[0]<-.55) {move(-1,0);lastMove=now}else if(b[15]?.pressed||axes[0]>.55){move(1,0);lastMove=now}else if(b[12]?.pressed||axes[1]<-.55){move(0,-1);lastMove=now}else if(b[13]?.pressed||axes[1]>.55){move(0,1);lastMove=now}}
  if(now-lastAction>260){if(b[0]?.pressed){activate();lastAction=now}else if(b[1]?.pressed){back();lastAction=now}else if(b[4]?.pressed){nextSection(-1);lastAction=now}else if(b[5]?.pressed){nextSection(1);lastAction=now}}
 }else{$("padStatus").classList.remove("connected");$("padStatus").innerHTML="<i></i> Mando no conectado";$("padName").textContent="Esperando mando…";$("padButtons").textContent="0 botones"}
 requestAnimationFrame(poll)
}
window.addEventListener("gamepadconnected",e=>toast("Mando detectado"));window.addEventListener("gamepaddisconnected",()=>toast("Mando desconectado"));render();poll();
if("serviceWorker" in navigator && location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").catch(()=>{});
