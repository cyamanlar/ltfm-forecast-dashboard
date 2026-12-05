/* LTFM · Weather in daily life. Self-contained module: mounts into #impact.
   window.LTFMImpact.setLocked(bool) switches the Tomorrow view on/off. */
(function(){
const LAT=41.2753,LON=28.7519;
const MODELS=[['ecmwf_ifs025','ECMWF'],['icon_seamless','ICON'],['gfs_seamless','GFS'],['meteofrance_seamless','Météo-France'],['ukmo_seamless','UKMO']];
const FC='https://api.open-meteo.com/v1/forecast?latitude='+LAT+'&longitude='+LON+'&hourly=temperature_2m,apparent_temperature,precipitation,precipitation_probability,relative_humidity_2m,wind_speed_10m,wind_gusts_10m,wind_direction_10m,cloud_cover,shortwave_radiation&models='+MODELS.map(m=>m[0]).join(',')+'&wind_speed_unit=kn&timezone=Europe%2FIstanbul&forecast_days=3';
const AQ='https://air-quality-api.open-meteo.com/v1/air-quality?latitude='+LAT+'&longitude='+LON+'&hourly=dust,pm10,pm2_5,european_aqi,uv_index&timezone=Europe%2FIstanbul&forecast_days=3';
const CK='ltfm-impact-cache-v1',DK='ltfm-impact-day';
const fin=x=>typeof x==='number'&&isFinite(x);
const med=a=>{a=a.filter(fin).sort((x,y)=>x-y);if(!a.length)return null;const m=a.length>>1;return a.length%2?a[m]:(a[m-1]+a[m])/2;};
const mean=a=>{a=a.filter(fin);return a.length?a.reduce((s,x)=>s+x,0)/a.length:null;};
const mx=a=>{a=a.filter(fin);return a.length?Math.max(...a):null;};
const mn=a=>{a=a.filter(fin);return a.length?Math.min(...a):null;};
const r0=x=>fin(x)?Math.round(x):'–';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const C16=['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'];
const LOCAL={NE:'poyraz',NNE:'poyraz',ENE:'poyraz',SW:'lodos',SSW:'lodos',WSW:'lodos',NW:'karayel',SE:'keşişleme',N:'yıldız',S:'kıble'};

const CSS=`
.imp{--i-ink:#1c2b36;--i-mut:#4a5d6a;--i-navy:#1f5f8b;--i-line:#c9d6de;--i-soft:#eef4f8;--i-sky:#dcebf3;--i-sea:#2f6f8f;--i-accent:#c8553d;--i-warn:#b07a00;
 background:#fff;border:1px solid var(--i-line);border-radius:14px;overflow:hidden;margin:14px 0;display:block;color:var(--i-ink)}
.imp *{box-sizing:border-box}
.imp-scene{background:var(--i-sky);position:relative;min-height:100%}
.imp-scene{height:230px}.imp-scene svg{display:block;width:100%;height:100%}
.imp-body{padding:18px 20px 14px;display:flex;flex-direction:column;gap:12px}
.imp-top{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap}
.imp-eyebrow{letter-spacing:.12em;text-transform:uppercase;font-size:11.5px;font-weight:800;color:var(--i-navy);font-family:system-ui,-apple-system,"Segoe UI",sans-serif}
.imp h2{font-size:1.3rem;margin:3px 0 0;font-weight:700;line-height:1.2}
.imp-sum{font-size:16px;font-weight:600;margin-top:6px;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;color:var(--i-ink)}.imp-sub{font-size:13px;color:var(--i-mut);margin-top:3px;font-family:system-ui,-apple-system,"Segoe UI",sans-serif}
.imp-seg{display:inline-flex;border:1px solid var(--i-line);border-radius:8px;overflow:hidden;font-family:system-ui,-apple-system,"Segoe UI",sans-serif}
.imp-seg button{border:0;border-radius:0;background:#fff;color:var(--i-ink);padding:7px 14px;font-size:13px;font-weight:600;min-height:34px}
.imp-seg button+button{border-left:1px solid var(--i-line)}
.imp-seg button[aria-pressed=true]{background:var(--i-navy);color:#fff}
.imp-seg button:disabled{color:#9aa8b1;background:#f6f8fa;cursor:not-allowed;opacity:1}
.imp-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:0;padding:0;list-style:none}
.imp-tile{all:unset;box-sizing:border-box;display:grid;grid-template-columns:34px 1fr;gap:2px 10px;align-items:center;width:100%;padding:10px 12px;border:1px solid var(--i-line);border-radius:10px;background:#fff;cursor:pointer;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;transition:border-color .15s,background .15s}
.imp-tile:hover{border-color:var(--i-navy);background:#fafcfd}
.imp-tile:focus-visible{outline:3px solid #f2a900;outline-offset:2px}
.imp-tile[aria-expanded=true]{border-color:var(--i-navy);background:var(--i-soft)}
.imp-tile.attn{box-shadow:inset 3px 0 0 var(--i-warn)}
.imp-ico{grid-row:span 2;width:34px;height:34px;border-radius:8px;background:var(--i-soft);display:grid;place-items:center;color:var(--i-navy)}
.imp-tile.attn .imp-ico{background:#fff6dc;color:var(--i-warn)}
.imp-lbl{font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:var(--i-mut);font-weight:700}
.imp-val{font-size:15px;font-weight:700;line-height:1.25;color:var(--i-ink)}
.imp-detail{border-top:1px solid var(--i-line);padding-top:10px;font-size:14px;line-height:1.5;font-family:system-ui,-apple-system,"Segoe UI",sans-serif}
.imp-detail h3{font-family:Georgia,"Times New Roman",serif;font-size:1rem;margin:0 0 4px}
.imp-detail p{margin:0 0 6px}
.imp-rule{color:var(--i-mut);font-size:12.5px}
.imp-foot{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;font-size:12px;color:var(--i-mut);font-family:system-ui,-apple-system,"Segoe UI",sans-serif;margin-top:auto}
.imp-foot a{color:var(--i-navy)}
.imp-agree{display:inline-flex;align-items:center;gap:6px}
.imp-dots{display:inline-flex;gap:3px}.imp-dots i{width:8px;height:8px;border-radius:50%;background:#c9d6de;display:inline-block}.imp-dots i.on{background:var(--i-navy)}
.imp-lock{font-size:13px;color:var(--i-mut);font-family:system-ui,-apple-system,"Segoe UI",sans-serif}
.imp-skel{height:52px;border-radius:10px;background:linear-gradient(90deg,#eef3f6,#f7fafb,#eef3f6);background-size:200% 100%;animation:impsh 1.4s infinite}
@keyframes impsh{to{background-position:-200% 0}}
@media (max-width:820px){.imp-scene{height:180px}.imp-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:340px){.imp-grid{grid-template-columns:1fr}}
@media (prefers-reduced-motion:reduce){.imp *{animation:none!important;transition:none!important}}
@media print{.imp{display:none}}
`;

/* line icons, 24 px, stroke = currentColor */
const IC={
 wear:'<path d="M12 4a2 2 0 1 1 2 2c-1 .4-2 1-2 2v1M3 18l9-6 9 6H3z"/>',
 air:'<path d="M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7"/>',
 rain:'<path d="M3 12a9 9 0 0 1 18 0H3zM12 12v7a2 2 0 0 1-4 0"/>',
 dry:'<path d="M2 6c6 3 14 3 20 0M7 7.5V18h5V8.2M14 8.2V15h4V7.5"/>',
 hair:'<path d="M6 20c0-8 1-14 6-14s6 6 6 14M9 9c1 2 4 2 6 0"/>',
 plane:'<path d="M2 16l20-8-3 9-6-2-3 4v-5l7-5-9 5z"/>'
};
const icon=k=>'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+IC[k]+'</svg>';

/* ---------- data ---------- */
let D=null,root=null,page=false,locked=true,day=0,open=null,status='',busy=false;
function series(v){return MODELS.map(([id])=>(D.fc.hourly[v+'_'+id]||[]).map(x=>fin(x)?x:null));}
function hoursOf(d,h0,h1){return D.fc.hourly.time.map((t,i)=>[t,i]).filter(([t])=>t.slice(0,10)===d&&+t.slice(11,13)>=h0&&+t.slice(11,13)<=h1).map(x=>x[1]);}
function medAt(v,idx){const s=series(v);return idx.map(i=>med(s.map(m=>m[i])));}
function aqAt(v,d){const a=D.aq&&D.aq.hourly;if(!a||!a[v])return [];return a.time.map((t,i)=>[t,a[v][i]]).filter(([t])=>t.slice(0,10)===d&&+t.slice(11,13)>=8&&+t.slice(11,13)<=20).map(x=>x[1]);}
function compute(d){const I=hoursOf(d,8,20);if(I.length<6)return null;
 const feel=medAt('apparent_temperature',I),gust=medAt('wind_gusts_10m',I),ws=medAt('wind_speed_10m',I);
 const pr=series('precipitation'),valid=pr.map(m=>I.some(i=>fin(m[i]))),wet=pr.map(m=>I.reduce((s,i)=>s+(fin(m[i])?m[i]:0),0));
 const have=valid.filter(Boolean).length,nWet=wet.filter((x,k)=>valid[k]&&x>=0.5).length;
 const mid=hoursOf(d,12,15),wd=series('wind_direction_10m'),wdv=mid.flatMap(i=>wd.map(m=>m[i])).filter(fin);let dir=null;
 if(wdv.length){const x=mean(wdv.map(a=>Math.cos(a*Math.PI/180))),y=mean(wdv.map(a=>Math.sin(a*Math.PI/180)));dir=(Math.atan2(y,x)*180/Math.PI+360)%360;}
 return {d,tmin:mn(medAt('temperature_2m',I)),tmax:mx(medAt('temperature_2m',I)),feelMin:mn(feel),feelMax:mx(feel),gust:mx(gust),wind:mean(ws),rh:mean(medAt('relative_humidity_2m',I)),cloud:mean(medAt('cloud_cover',I)),sw:mean(medAt('shortwave_radiation',I)),pp:mx(medAt('precipitation_probability',I)),rain:med(wet.filter((x,k)=>valid[k])),nWet,have,dir,windMid:mean(medAt('wind_speed_10m',mid)),
  dust:mx(aqAt('dust',d)),pm10:mx(aqAt('pm10',d)),pm25:mx(aqAt('pm2_5',d)),aqi:mx(aqAt('european_aqi',d)),uv:mx(aqAt('uv_index',d))};}

/* ---------- six decisions ---------- */
const x_s=(sahara,lvl)=>sahara?', with Saharan dust':lvl>=2?', with dusty air':'';
function decide(w){
 const rainy=w.nWet>=Math.ceil(w.have/2)||(fin(w.pp)&&w.pp>=50),snowy=rainy&&fin(w.tmin)&&w.tmin<=1.5,split=w.nWet>0&&w.nWet<w.have,stormy=fin(w.gust)&&w.gust>=30;
 const f=w.feelMin,wear=[];
 if(!fin(f))wear.push('a jacket');else if(f<=0)wear.push('warm coat','hat','gloves','scarf');else if(f<=7)wear.push('warm coat','scarf');else if(f<=13)wear.push('jacket','sweater');else if(f<=18)wear.push('light jacket');else wear.push('t-shirt');
 if(rainy)wear.push(stormy?'hooded raincoat':'umbrella');if((fin(w.rain)&&w.rain>=5)||snowy)wear.push('boots');if(fin(w.uv)&&w.uv>=3&&fin(w.cloud)&&w.cloud<50)wear.push('sunglasses');
 const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
 const lvl=!fin(w.aqi)?0:w.aqi<=40?0:w.aqi<=60?1:w.aqi<=80?2:3,sahara=fin(w.dust)&&w.dust>=50;
 const sun=Math.min(1,(w.sw||0)/350),breeze=fin(w.wind)?Math.max(0,1-Math.abs(w.wind-10)/12):0,dryA=fin(w.rh)?Math.max(0,Math.min(1,(90-w.rh)/40)):0;
 let score=Math.round(100*(0.45*sun+0.25*breeze+0.3*dryA));if(rainy)score=Math.min(score,15);if(stormy)score=Math.min(score,40);
 const hl=fin(w.rh)&&w.rh>=85&&(w.gust||0)>=20?3:fin(w.rh)&&w.rh>=80?2:(w.gust||0)>=25?2:fin(w.rh)&&w.rh>=70?1:0;
 const north=fin(w.dir)?Math.cos(w.dir*Math.PI/180)>=0:true,cmp=fin(w.dir)?C16[Math.round(w.dir/22.5)%16]:'',ln=LOCAL[cmp]||'',calm=!fin(w.windMid)||w.windMid<5;
 const feelW=!fin(f)?'':f<=0?'Freezing':f<=7?'Cold':f<=13?'Cool':f<=18?'Mild':'Warm';
 const mood=feelW+(snowy?', with sleet or snow':rainy?(stormy?', wet and windy':' and wet'):stormy?' and windy':(fin(w.cloud)&&w.cloud<40)?' and sunny':' and dry')+(x_s(sahara,lvl));
 const todo=cap((wear[0]||'a jacket')+' on')+(rainy?(stormy?', hood up':', umbrella in your bag'):'')+(lvl>=2||sahara?', mask in your pocket':'')+'.';
 const summary=(feelW?mood+'. ':'')+todo;
 return {summary,rainy,snowy,stormy,split,north,calm,wear,lvl,sahara,score,hl,tiles:[
  {k:'wear',lbl:'Outfit',val:cap(wear.slice(0,3).join(', '))+(wear.length>3?' +'+(wear.length-3):''),attn:fin(f)&&f<=0,
   h:'What to wear',p:'It will feel like <b>'+r0(w.feelMin)+' to '+r0(w.feelMax)+' °C</b> between 08 and 20 h'+(stormy?', with gusts up to '+r0(w.gust)+' kt':'')+'. Suggested: '+esc(wear.join(', '))+'.'+(snowy?' Air near freezing: rain may turn to sleet or snow.':''),
   rule:'Feels-like ≤ 0 °C: coat, hat, gloves, scarf · ≤ 7: coat and scarf · ≤ 13: jacket and sweater · ≤ 18: light jacket. Rain adds an umbrella, or a hood when gusts reach 30 kt.'},
  {k:'air',lbl:'Air',val:['Fresh air, no mask','Sensitive lungs? Bring a mask','Mask up outdoors','Mask on, stay in more'][lvl]+(sahara?' · Saharan dust':''),attn:lvl>=2||sahara,
   h:'Air and dust',p:'European air-quality index up to <b>'+r0(w.aqi)+'</b> ('+['good to fair','moderate','poor','very poor'][lvl]+'). Saharan dust '+r0(w.dust)+' µg/m³, PM10 '+r0(w.pm10)+', PM2.5 '+r0(w.pm25)+' µg/m³.'+(sahara?' Dust from North Africa usually arrives with a lodos.':''),
   rule:'Index ≤ 40 no mask · 41–60 sensitive groups · 61–80 FFP2 outdoors · above 80 limit time outside. Dust ≥ 50 µg/m³ is flagged. Source: CAMS air-quality forecast.'},
  {k:'rain',lbl:'Umbrella',val:rainy?(stormy?'Rain + wind: hood up':'Bring an umbrella'):split?'Pack a small one, just in case':'Leave it at home',attn:rainy,
   h:'Umbrella',p:'<b>'+w.nWet+' of '+w.have+'</b> models give rain between 08 and 20 h'+(fin(w.pp)?'; highest chance '+r0(w.pp)+'%':'')+(fin(w.rain)?'; median amount '+(Math.round(w.rain*10)/10)+' mm':'')+'. '+(split?'The models disagree, so the answer is less certain.':'The models agree.'),
   rule:'Umbrella when at least half of the models give ≥ 0.5 mm in the daytime, or the chance of rain reaches 50%.'},
  {k:'dry',lbl:'Laundry',val:(score>=60?'Hang it outside':score>=35?'Balcony, under cover':'Use the dryer')+' · '+score+'/100',attn:score<35,
   h:'Laundry',p:'Drying score <b>'+score+'/100</b>: sunshine '+r0(w.sw)+' W/m², wind '+r0(w.wind)+' kt, humidity '+r0(w.rh)+'%.'+(stormy?' Strong gusts: peg everything twice.':''),
   rule:'45% sunshine + 25% moderate breeze (best near 10 kt) + 30% dry air. Rain caps the score at 15, gusts ≥ 30 kt at 40.'},
  {k:'hair',lbl:'Hair',val:['Good hair day','A little frizz','Frizz alert','Beanie day'][hl],attn:hl>=2,
   h:'Humidity and hair',p:'Daytime humidity <b>'+r0(w.rh)+'%</b>, gusts up to <b>'+r0(w.gust)+' kt</b>.',
   rule:'Humidity ≥ 85% with gusts ≥ 20 kt: hat day · ≥ 80% or gusts ≥ 25 kt: frizz likely · ≥ 70%: slight frizz.'},
  {k:'plane',lbl:'Planes',val:calm?'Calm: either runway direction':north?'Take-offs over the Black Sea':'Take-offs towards the city',attn:false,
   h:'Runways at LTFM',p:'Wind at 12–15 h from <b>'+(fin(w.dir)?Math.round(w.dir)+'° '+cmp:'–')+'</b>'+(ln?' ('+ln+')':'')+', about '+r0(w.windMid)+' kt. Aircraft take off and land into the wind; LTFM’s runways run roughly north–south.',
   rule:'Wind with a northerly component: take-offs to the north, over the Black Sea. Southerly: towards the city. Below 5 kt the tower may choose either.'}
 ]};}

/* ---------- editorial scene that follows the forecast ---------- */
function scene(w,x){
 const cloudy=fin(w.cloud)&&w.cloud>=55,overcast=fin(w.cloud)&&w.cloud>=85,cold=fin(w.feelMin)&&w.feelMin<=7,warm=fin(w.feelMin)&&w.feelMin>18,windy=(w.gust||0)>=22,dusty=x.lvl>=1||x.sahara,sunny=!cloudy;
 const sky=x.rainy?'#c9dbe6':overcast?'#d3e1ea':'#cfe8f5',sky2=x.rainy?'#e3ecf1':'#eef7fb';
 const FAR='#a7c3d4',MID='#86a9bf',NEAR='#5f86a0',INK='#1c2b36',CORAL='#e4572e',SUN='#ffc94a',SKIN='#e3b08f';
 const lean=windy?-7:0;
 let s='<svg viewBox="0 0 800 240" preserveAspectRatio="xMidYMax slice" role="img" aria-label="'+esc(sceneLabel(w,x))+'"><defs><linearGradient id="impSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+sky+'"/><stop offset="1" stop-color="'+sky2+'"/></linearGradient></defs>';
 s+='<rect width="800" height="240" fill="url(#impSky)"/>';
 if(sunny)s+='<circle cx="664" cy="78" r="22" fill="'+SUN+'"/><circle cx="664" cy="78" r="32" fill="'+SUN+'" opacity=".25"/>';
 if(cloudy)s+='<g fill="#fff" transform="translate(0 44)" opacity="'+(overcast?.95:.85)+'"><path d="M80 52a20 20 0 0 1 38-6 15 15 0 0 1 25 14H80z"/><path d="M560 40a22 22 0 0 1 42-7 16 16 0 0 1 27 15h-69z"/><path d="M330 30a16 16 0 0 1 30-5 12 12 0 0 1 20 11h-50z"/>'+(overcast?'<path d="M700 70a18 18 0 0 1 34-6 13 13 0 0 1 22 12h-56z"/><path d="M200 70a14 14 0 0 1 26-4 10 10 0 0 1 17 9h-43z"/>':'')+'</g>';
 // plane + trail
 const pd=x.north?-1:1,px=x.north?170:372;
 s+='<path d="M'+(px-pd*70)+' 92q'+(pd*35)+' -6 '+(pd*62)+' -24" stroke="'+INK+'" stroke-width="1.2" stroke-dasharray="3 5" fill="none" opacity=".4"/>';
 s+='<g transform="translate('+px+' 64) scale('+(-pd)+' 1) rotate(-16)" fill="'+INK+'"><path d="M-20 0h32l9-3-9-3h-32z"/><path d="M-4 -3l-7-11h6l11 11z"/><path d="M-4 0l-7 10h6l11-10z"/><path d="M-20 -3l-5-7h4l6 7z"/></g>';
 // seagulls
 s+='<g stroke="'+INK+'" stroke-width="1.8" fill="none" stroke-linecap="round"><path d="M430 60q5-5 9 0q4-5 9 0"/><path d="M462 74q4-4 7 0q3-4 7 0"/><path d="M160 96q4-4 7 0q3-4 7 0"/></g>';
 // far Asian shore
 s+='<path d="M0 150q90-14 190-6t210 2 220-8 180 6v12H0z" fill="'+FAR+'"/>';
 // Bosphorus Bridge
 s+='<g fill="'+MID+'"><rect x="508" y="66" width="7" height="88"/><rect x="520" y="66" width="7" height="88"/><rect x="508" y="80" width="19" height="3"/><rect x="738" y="66" width="7" height="88"/><rect x="750" y="66" width="7" height="88"/><rect x="738" y="80" width="19" height="3"/><rect x="440" y="124" width="360" height="5"/></g>';
 s+='<g stroke="'+MID+'" fill="none"><path d="M517 66Q632 136 747 66" stroke-width="2.2"/><path d="M517 66Q480 100 440 120M747 66Q775 92 800 104" stroke-width="2.2"/><g stroke-width="1">'+Array.from({length:19},(_,i)=>{const X=529+i*11.5,t=(X-517)/230,Y=66*(1-t)*(1-t)+136*2*t*(1-t)+66*t*t;return '<path d="M'+X+' '+(Y.toFixed(1))+'V124"/>';}).join('')+'</g></g>';
 // mosque (domes + four minarets)
 s+='<g fill="'+MID+'"><path d="M40 150v-22h140v22z"/><path d="M70 128a40 40 0 0 1 80 0z"/><path d="M52 132a16 16 0 0 1 32 0zM136 132a16 16 0 0 1 32 0z"/><rect x="108" y="82" width="4" height="10"/>'+[34,58,162,186].map((m,i)=>'<rect x="'+(m-2.5)+'" y="'+(i%3?72:84)+'" width="5" height="'+(i%3?78:66)+'"/><path d="M'+(m-3)+' '+(i%3?72:84)+'l3-14 3 14z"/><rect x="'+(m-4)+'" y="'+(i%3?96:104)+'" width="8" height="2.5"/>').join('')+'</g>';
 // Galata hill, houses and tower
 s+='<path d="M200 156q60-40 130-6v8H200z" fill="'+NEAR+'"/>';
 s+='<g fill="'+NEAR+'">'+[[214,140,14,16],[232,132,12,24],[300,134,14,22],[316,140,12,16]].map(r=>'<rect x="'+r[0]+'" y="'+r[1]+'" width="'+r[2]+'" height="'+r[3]+'"/>').join('')+'</g>';
 s+='<g><rect x="254" y="72" width="26" height="62" fill="#e9dfcf"/><rect x="254" y="72" width="26" height="62" fill="'+NEAR+'" opacity=".25"/><rect x="250" y="70" width="34" height="5" fill="#cdbfa8"/><g fill="'+NEAR+'"><rect x="259" y="80" width="4" height="8" rx="2"/><rect x="265" y="80" width="4" height="8" rx="2"/><rect x="271" y="80" width="4" height="8" rx="2"/><rect x="263" y="102" width="4" height="9" rx="2"/><rect x="263" y="120" width="4" height="9" rx="2"/></g><path d="M252 70l15-34 15 34z" fill="'+NEAR+'"/><path d="M267 36v-6" stroke="'+NEAR+'" stroke-width="2"/></g>';
 // sea
 s+='<rect y="154" width="800" height="56" fill="'+(x.rainy?'#3a7392':'#2a7fa8')+'"/><g stroke="#fff" stroke-width="1.6" opacity=".35" stroke-linecap="round"><path d="M30 172h50M140 186h70M560 178h60M680 192h50M420 196h40"/></g>';
 // Maiden's Tower
 s+='<g transform="translate(640 158)"><path d="M-22 10q22-8 44 0z" fill="'+NEAR+'"/><rect x="-12" y="-6" width="24" height="12" fill="#f1ece3"/><rect x="-4" y="-26" width="8" height="20" fill="#f1ece3"/><path d="M-6 -26l6-10 6 10z" fill="'+NEAR+'"/></g>';
 // city-lines ferry
 s+='<g transform="translate(400 160)"><path d="M0 14h96l-10 12H8z" fill="#fff"/><rect x="14" y="4" width="66" height="10" fill="#fff"/><rect x="24" y="-4" width="40" height="8" fill="#fff"/><rect x="40" y="-14" width="9" height="10" fill="'+SUN+'"/><rect x="40" y="-16" width="9" height="3" fill="'+INK+'"/><g fill="'+NEAR+'">'+[18,28,38,48,58,68].map(a=>'<rect x="'+a+'" y="6" width="6" height="4" rx="1"/>').join('')+'</g><path d="M0 26h96" stroke="#fff" stroke-width="1.5" opacity=".5"/></g>';
 // quay
 s+='<rect y="208" width="800" height="32" fill="'+INK+'"/><rect y="206" width="800" height="3" fill="#3a4b57"/>';
 // lamp post
 s+='<g fill="'+INK+'"><rect x="196" y="150" width="4" height="58"/><path d="M190 150h16l-3-8h-10z"/></g>'+(x.rainy||overcast?'<circle cx="198" cy="153" r="6" fill="'+SUN+'" opacity=".5"/>':'');
 // laundry line on balcony posts
 s+='<g transform="translate(560 168)"><path d="M0 40V0M86 40V0" stroke="'+INK+'" stroke-width="3"/><path d="M0 3q43 '+(windy?5:11)+' 86 0" stroke="'+INK+'" stroke-width="1.3" fill="none"/>';
 if(!x.rainy){const sw=windy?-18:4;s+='<g transform="translate(14 7) rotate('+sw+')"><path d="M0 0h18l4 7-5 1v13H1V8l-5-1z" fill="#fff"/></g><g transform="translate(42 9) rotate('+(windy?-16:-3)+')"><rect width="15" height="20" rx="2" fill="'+CORAL+'"/></g><g transform="translate(64 8) rotate('+(windy?-20:2)+')"><path d="M0 0h12v22l-6-5-6 5z" fill="'+SUN+'"/></g>';}
 else s+='<g fill="#fff" opacity=".6"><rect x="30" y="6" width="3" height="5"/><rect x="56" y="7" width="3" height="5"/></g>';
 s+='</g>';
 // Istanbul cat on the quay
 s+='<g transform="translate(320 208)" fill="#e8a35a"><ellipse cx="0" cy="-9" rx="11" ry="9"/><circle cx="9" cy="-20" r="7"/><path d="M4 -25l2-7 4 5zM11 -26l4-6 1 7z"/><path d="M-10 -6q-12 2-8-12" stroke="#e8a35a" stroke-width="3.5" fill="none" stroke-linecap="round"/><circle cx="11" cy="-21" r="1.1" fill="'+INK+'"/></g>';
 // student
 const coatC=x.stormy&&x.rainy?SUN:cold?'#1f5f8b':warm?'#ffffff':'#3f8fbf';
 s+='<g transform="translate(410 208) scale(1.12) rotate('+lean+' 0 0)">';
 s+='<rect x="-8" y="-28" width="7" height="28" rx="2" fill="'+(warm?'#2f5f8a':INK)+'"/><rect x="1" y="-28" width="7" height="28" rx="2" fill="'+(warm?'#2f5f8a':INK)+'"/><ellipse cx="-5" cy="-1" rx="6" ry="2.5" fill="#fff"/><ellipse cx="5" cy="-1" rx="6" ry="2.5" fill="#fff"/>';
 s+='<rect x="10" y="-60" width="10" height="26" rx="4" fill="'+SUN+'"/>';
 s+=warm?'<path d="M-13 -62q13-7 26 0l2 26h-30z" fill="'+coatC+'" stroke="#d5e1e8"/><path d="M-13 -58l-6 18M13 -58l5 18" stroke="'+SKIN+'" stroke-width="5" stroke-linecap="round"/>':'<path d="M-14 -62q14-8 28 0l3 36h-34z" fill="'+coatC+'"/><path d="M0 -62v36" stroke="#000" stroke-opacity=".15"/>';
 s+='<rect x="-3" y="-70" width="6" height="6" fill="'+SKIN+'"/><circle cx="0" cy="-77" r="9" fill="'+SKIN+'"/><path d="M-9 -78q0-11 9-11t9 9q-6-4-10-3t-8 5z" fill="#3b2a20"/>';
 if(x.stormy&&x.rainy)s+='<path d="M-11 -74q-1-17 11-17t11 17l-3 0q0-12-8-12t-8 12z" fill="'+SUN+'"/>';
 else if(cold)s+='<path d="M-10 -79q0-12 10-12t10 12z" fill="'+CORAL+'"/><circle cx="0" cy="-92" r="3" fill="'+CORAL+'"/><rect x="-9" y="-67" width="18" height="6" rx="2" fill="'+CORAL+'"/><rect x="3" y="-63" width="5" height="15" rx="1" fill="'+CORAL+'"/>';
 else s+='<path d="M-10 -78a10 10 0 0 1 20 0" stroke="'+INK+'" stroke-width="2.2" fill="none"/><rect x="-12" y="-80" width="4" height="7" rx="2" fill="'+INK+'"/><rect x="8" y="-80" width="4" height="7" rx="2" fill="'+INK+'"/>';
 if(sunny&&!cold)s+='<rect x="-6" y="-80" width="12" height="3.5" rx="1.5" fill="'+INK+'"/>';
 if(x.lvl>=2||x.sahara)s+='<path d="M-7 -75h14v4q-7 5-14 0z" fill="#fff" stroke="#c9d6de"/>';
 if(x.rainy&&!x.stormy)s+='<path d="M-12 -46l-6-50" stroke="'+INK+'" stroke-width="2"/><path d="M-50 -94q32-34 64 0q-8-6-16 0q-8-6-16 0q-8-6-16 0q-8-6-16 0z" fill="'+CORAL+'" transform="rotate(-8 -18 -96)"/>';
 s+='</g>';
 // weather on top
 if(dusty)s+='<rect width="800" height="240" fill="#d9b98a" opacity="'+(x.sahara?.28:.13)+'"/>';
 if(x.rainy&&!x.snowy)s+='<g stroke="#46708a" stroke-width="1.4" opacity=".5" stroke-linecap="round">'+Array.from({length:70},(_,i)=>{const a=(i*113)%800,b=(i*37)%200;return '<path d="M'+a+' '+b+'l'+(windy?-8:-3)+' 13"/>';}).join('')+'</g>';
 if(x.snowy)s+='<g fill="#fff">'+Array.from({length:80},(_,i)=>'<circle cx="'+((i*113)%800)+'" cy="'+((i*41)%205)+'" r="'+(1.4+(i%3)*.7)+'"/>').join('')+'</g>';
 if(windy)s+='<g stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".85"><path d="M300 112q22-7 44 0t44 0"/><path d="M60 120q18-6 36 0t34 0"/><path d="M640 104q18-6 36 0t34 0"/></g>';
 return s+'</svg>';}
function sceneLabel(w,x){return 'Drawing of the Istanbul waterfront with the Bosphorus Bridge, Galata Tower, a mosque, the Maiden’s Tower and a city ferry. A student with a backpack stands on the quay next to a cat, wearing '+x.wear.slice(0,3).join(', ')+(x.rainy?', in the rain':'')+(x.stormy?' and strong wind':'')+'. A plane takes off towards the '+(x.north?'north':'south')+'.';}

/* ---------- render ---------- */
function days(){return D?[...new Set(D.fc.hourly.time.map(t=>t.slice(0,10)))]:[];}
function render(){if(!root)return;
 if(locked&&day>0)day=0;
 const ds=days(),d=ds[day],w=D&&d?compute(d):null,x=w?decide(w):null;
 const dname=d?new Date(d+'T12:00:00').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'}):'';
 const title=w?(day===0?'Today':'Tomorrow')+' in Istanbul · '+dname:'Your day in Istanbul';
 const seg='<div class="imp-seg" role="group" aria-label="Day"><button type="button" data-day="0" aria-pressed="'+(day===0)+'">Today</button><button type="button" data-day="1" aria-pressed="'+(day===1)+'"'+(locked?' disabled title="Opens after you submit your forecast"':'')+'>Tomorrow'+(locked?' · after you submit':'')+'</button></div>';
 let grid;
 if(!w)grid='<div class="imp-grid">'+'<div class="imp-skel"></div>'.repeat(6)+'</div>';
 else grid='<div class="imp-grid">'+x.tiles.map((t,i)=>'<button type="button" class="imp-tile'+(t.attn?' attn':'')+'" data-i="'+i+'" aria-expanded="'+(open===i)+'" aria-controls="impDetail"><span class="imp-ico">'+icon(t.k)+'</span><span class="imp-lbl">'+t.lbl+'</span><span class="imp-val">'+esc(t.val)+'</span></button>').join('')+'</div>';
 const det=w&&open!==null&&x.tiles[open]?'<div class="imp-detail" id="impDetail" role="region" aria-label="'+x.tiles[open].h+'"><h3>'+x.tiles[open].h+'</h3><p>'+x.tiles[open].p+'</p><p class="imp-rule">How it is decided: '+x.tiles[open].rule+'</p></div>':'<div id="impDetail" hidden></div>';
 const agree=w?'<span class="imp-agree" title="Models giving daytime rain"><span class="imp-dots">'+Array.from({length:w.have},(_,i)=>'<i class="'+(i<w.nWet?'on':'')+'"></i>').join('')+'</span>'+w.nWet+' of '+w.have+' models wet</span>':'';
 const foot='<div class="imp-foot"><span>'+agree+(agree?' · ':'')+'Median of '+MODELS.length+' models and CAMS air quality, 08–20 h · '+esc(status)+'</span><span>Everyday guidance only'+(page?'':' · <a href="corner.html'+(locked?'':'?open=1')+'" target="_blank" rel="noopener">open on its own page</a>')+'</span></div>';
 root.innerHTML='<div class="imp-scene" style="background:'+(x?(x.rainy?'#cfdde5':(fin(w.cloud)&&w.cloud>=85)?'#d6e2e9':'#dcebf3'):'#dcebf3')+'">'+(w?scene(w,x):'')+'</div><div class="imp-body"><div class="imp-top"><div><div class="imp-eyebrow">Weather in daily life · LTFM forecast</div><h2>'+esc(title)+'</h2>'+(x?'<div class="imp-sum">'+esc(x.summary)+'</div>':'')+'<div class="imp-sub">Tap a card to see the numbers behind it.</div></div>'+seg+'</div>'+grid+det+(locked?'<div class="imp-lock">Tomorrow’s view opens after you submit, like the model numbers.</div>':'')+foot+'</div>';
}
function onClick(e){const b=e.target.closest('button');if(!b||!root.contains(b))return;
 if(b.dataset.day!==undefined){if(b.disabled)return;day=+b.dataset.day;try{localStorage.setItem(DK,String(day));}catch(_){}render();return;}
 if(b.dataset.i!==undefined){const i=+b.dataset.i;open=open===i?null:i;render();const t=root.querySelector('.imp-tile[data-i="'+i+'"]');if(t)t.focus();}}

async function getJSON(u,tries){for(let i=0;i<tries;i++){try{const r=await fetch(u);if(r.ok)return await r.json();}catch(_){}if(i<tries-1)await new Promise(z=>setTimeout(z,1500*(i+1)));}throw new Error('unreachable');}
async function load(){if(busy)return;busy=true;status='loading…';render();
 const stamp=()=>new Date().toLocaleString('en-GB',{timeZone:'Europe/Istanbul',hour:'2-digit',minute:'2-digit',day:'numeric',month:'short'});
 try{const [a,b]=await Promise.all([getJSON(FC,3),getJSON(AQ,2).catch(()=>null)]);D={fc:a,aq:b};status='updated '+stamp();try{localStorage.setItem(CK,JSON.stringify({fc:a,aq:b,at:stamp()}));}catch(_){}}
 catch(_){let c=null;try{c=JSON.parse(localStorage.getItem(CK));}catch(__){}
  if(!c){const sn=document.getElementById('impSnap');try{c=sn&&JSON.parse(sn.textContent);}catch(__){}}
  if(c&&c.fc){D={fc:c.fc,aq:c.aq};status='saved data from '+c.at;}else status='sources busy, try again in a minute';}
 busy=false;render();}

function mount(el,opts){root=el;page=!!(opts&&opts.page);locked=opts&&'locked' in opts?!!opts.locked:true;
 try{const s=localStorage.getItem(DK);if(s!==null)day=+s;}catch(_){}
 if(!document.getElementById('impCss')){const st=document.createElement('style');st.id='impCss';st.textContent=CSS;document.head.appendChild(st);}
 el.classList.add('imp');el.setAttribute('aria-label','Weather in daily life');el.addEventListener('click',onClick);render();load();}
window.LTFMImpact={mount,setLocked(v){v=!!v;if(v!==locked){locked=v;if(!v&&day===0){try{if(localStorage.getItem(DK)===null)day=1;}catch(_){day=1;}}render();}},reload:load};
})();
