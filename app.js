const $ = id => document.getElementById(id);
const MAX_RANGE=20;
let tracks=[], running=false, angle=0, timer=null, selected=null, historyRows=[], logRows=[];
const initial=[
 {id:"SIM-01",kind:"Quadcopter",r:5.5,b:35,alt:110,speed:72,dr:.025,db:.35},
 {id:"SIM-02",kind:"Fixed-wing",r:12,b:210,alt:850,speed:145,dr:-.018,db:-.22},
 {id:"SIM-03",kind:"Unknown",r:8.5,b:300,alt:160,speed:48,dr:.012,db:.28},
 {id:"SIM-04",kind:"Bird-like",r:3.2,b:125,alt:55,speed:22,dr:-.014,db:.16}
];
function reset(){tracks=initial.map(x=>({...x,age:0}));historyRows=[];selected=null;logRows=[];$("eventLog").innerHTML="";log("Simulation reset. Synthetic tracks loaded.");render();}
function radius(){return Number($("radius").value)||8}
function station(){return {lat:Number($("stationLat").value)||0,lon:Number($("stationLon").value)||0}}
function coords(t){const s=station(),rad=t.b*Math.PI/180,n=t.r*Math.cos(rad),e=t.r*Math.sin(rad);return {lat:s.lat+n/111.32,lon:s.lon+e/(111.32*Math.max(.01,Math.cos(s.lat*Math.PI/180)))}}
function record(t){const p=coords(t);return {time:new Date().toISOString(),id:t.id,class:t.kind,range_km:t.r.toFixed(2),altitude_m:t.alt,speed_kmh:t.speed,latitude:p.lat.toFixed(6),longitude:p.lon.toFixed(6),bearing_deg:Math.round(t.b)}}
function log(msg){const stamp=new Date().toLocaleTimeString();logRows.unshift({stamp,msg});$("eventLog").innerHTML=logRows.slice(0,30).map(x=>`<p>[${x.stamp}] ${x.msg}</p>`).join("")}
function tick(){angle=(angle+2.6)%360;tracks.forEach(t=>{t.age++;t.r+=t.dr;if(t.r>MAX_RANGE||t.r<1.2)t.dr*=-1;t.r=Math.max(1.2,Math.min(MAX_RANGE,t.r));t.b=(t.b+t.db+360)%360;t.alt=Math.max(20,t.alt+Math.round(Math.random()*8-4));if(t.age%2===0)historyRows.push(record(t));});render()}
function start(){running=!running;$("startBtn").textContent=running?"Ⅱ Pause simulation":"▶ Start simulation";$("liveState").textContent=running?"● LIVE":"PAUSED";$("liveState").classList.toggle("running",running);if(running){log("Simulation started. All tracks are synthetic.");timer=setInterval(tick,500)}else{clearInterval(timer);timer=null}}
function addTrack(){const n=tracks.length+1;tracks.push({id:`SIM-${String(n).padStart(2,"0")}`,kind:["Quadcopter","Fixed-wing","Unknown","Bird-like"][Math.floor(Math.random()*4)],r:2.5+Math.random()*16,b:Math.random()*360,alt:40+Math.round(Math.random()*1160),speed:15+Math.round(Math.random()*165),dr:Math.random()*.06-.03,db:Math.random()*.7-.35,age:0});log(`${tracks.at(-1).id} added to synthetic scenario.`);render()}
function render(){const inZone=tracks.filter(t=>t.r<=radius());$("trackCount").textContent=tracks.length;$("alertCount").textContent=inZone.length;$("nearest").textContent=tracks.length?Math.min(...tracks.map(t=>t.r)).toFixed(1)+" km":"—";$("trackPill").textContent=tracks.length+" TRACKS";$("radiusValue").textContent=radius()+" km";
$("trackList").innerHTML=tracks.map(t=>`<div class="track ${selected===t.id?"selected":""}" data-id="${t.id}"><div class="track-id">${t.id}</div><div><div class="track-name">${t.kind}</div><div class="track-meta">${t.alt} m altitude · ${t.speed} km/h</div></div><div class="track-range">${t.r.toFixed(1)} km<small class="status-tag">${t.r<=radius()?"ZONE ALERT":"MONITORING"}</small></div></div>`).join("");
document.querySelectorAll(".track").forEach(el=>el.addEventListener("click",()=>{selected=el.dataset.id;render()}));
if(selected){const t=tracks.find(x=>x.id===selected);if(t){const p=coords(t);$("details").classList.remove("empty");$("details").innerHTML=`<div><strong>ID</strong> ${t.id} &nbsp; <strong>CLASS</strong> ${t.kind}</div><div><strong>LATITUDE</strong> ${p.lat.toFixed(6)}°</div><div><strong>LONGITUDE</strong> ${p.lon.toFixed(6)}°</div><div><strong>DISTANCE</strong> ${t.r.toFixed(2)} km</div><div><strong>ALTITUDE</strong> ${t.alt} m</div><div><strong>SPEED</strong> ${t.speed} km/h</div><div><strong>BEARING</strong> ${Math.round(t.b)}°</div><div><strong>STATUS</strong> ${t.r<=radius()?"INSIDE DEMO ALERT ZONE":"NORMAL MONITORING"}</div>`}}else{$("details").classList.add("empty");$("details").textContent="Tap an object above to inspect its simulated data."}
drawRadar();checkAlerts()}
let lastAlert={};
function checkAlerts(){tracks.filter(t=>t.r<=radius()).forEach(t=>{if(Date.now()-(lastAlert[t.id]||0)>10000){log(`${t.id} inside demo alert zone (${t.r.toFixed(1)} km)`);lastAlert[t.id]=Date.now()}})}
function drawRadar(){const c=$("radar"),rect=c.getBoundingClientRect(),dpr=window.devicePixelRatio||1,w=rect.width,h=rect.height;if(!w||!h)return;c.width=w*dpr;c.height=h*dpr;const x=c.getContext("2d");x.scale(dpr,dpr);const cx=w/2,cy=h/2,R=Math.min(w,h)*.43;
for(let i=1;i<=4;i++){x.beginPath();x.arc(cx,cy,R*i/4,0,Math.PI*2);x.strokeStyle="#174b4c";x.lineWidth=1;x.stroke();x.fillStyle="#54817f";x.font="9px monospace";x.fillText(`${MAX_RANGE*i/4}`,cx+4,cy-R*i/4+11)}
x.strokeStyle="#174b4c";x.beginPath();x.moveTo(cx-R,cy);x.lineTo(cx+R,cy);x.moveTo(cx,cy-R);x.lineTo(cx,cy+R);x.stroke();
x.beginPath();x.arc(cx,cy,R*Math.min(1,radius()/MAX_RANGE),0,Math.PI*2);x.strokeStyle="#946b38";x.setLineDash([5,5]);x.stroke();x.setLineDash([]);
const a=angle*Math.PI/180;x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+R*Math.sin(a),cy-R*Math.cos(a));x.strokeStyle="#42e6a4";x.lineWidth=2;x.stroke();
tracks.forEach(t=>{const rr=R*t.r/MAX_RANGE,px=cx+rr*Math.sin(t.b*Math.PI/180),py=cy-rr*Math.cos(t.b*Math.PI/180),alert=t.r<=radius();x.beginPath();x.arc(px,py,selected===t.id?6:4.5,0,Math.PI*2);x.fillStyle=alert?"#ffbd65":"#42e6a4";x.fill();x.strokeStyle="#d8fff2";x.stroke();x.fillStyle=alert?"#ffbd65":"#62e6d0";x.font="bold 9px monospace";x.fillText(t.id,px+8,py-8)});
x.fillStyle="#7ca0ad";x.font="10px monospace";x.fillText("N ↑",10,15);x.fillText("20 KM",w-48,15)}
function exportCSV(){const rows=historyRows.length?historyRows:tracks.map(record);if(!rows.length)return;const keys=Object.keys(rows[0]),csv=[keys.join(","),...rows.map(r=>keys.map(k=>`"${String(r[k]).replaceAll('"','""')}"`).join(","))].join("\n"),blob=new Blob([csv],{type:"text/csv"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="airspace_simulation_log.csv";a.click();URL.revokeObjectURL(url);log(`Exported ${rows.length} synthetic records to CSV.`)}
$("startBtn").addEventListener("click",start);$("addBtn").addEventListener("click",addTrack);$("resetBtn").addEventListener("click",()=>{if(running)start();reset()});$("radius").addEventListener("input",render);$("stationLat").addEventListener("change",render);$("stationLon").addEventListener("change",render);$("exportBtn").addEventListener("click",exportCSV);$("clearLog").addEventListener("click",()=>{logRows=[];$("eventLog").innerHTML='<p class="muted">Event log cleared.</p>'});
setInterval(()=>$("clock").textContent=new Date().toLocaleTimeString(),1000);
window.addEventListener("resize",drawRadar);
if("serviceWorker" in navigator && location.protocol!=="file:"){navigator.serviceWorker.register("./sw.js").catch(()=>{});}
reset();