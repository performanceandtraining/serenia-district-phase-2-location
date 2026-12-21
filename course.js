'use strict';
(()=>{
const D=JSON.parse(document.getElementById('course-data').textContent), app=document.getElementById('app');
function el(tag,text,cls){const n=document.createElement(tag);if(text!==undefined&&text!==null)n.textContent=text;if(cls)n.className=cls;return n;}
function put(parent,...nodes){nodes.forEach(n=>parent.append(n));return parent;}
function button(text,fn){const b=el('button',text);b.type='button';b.onclick=fn;return b;}
function link(text,url){const a=el('a',text);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;}
function heading(label,title){put(app,el('div',label,'eyebrow'),el('h1',title));}
function section(title){const s=el('section',null,'section');put(s,el('h2',title));app.append(s);return s;}
function notes(parent,items){(items||[]).forEach(x=>parent.append(el('p',x,'note')));}
function sources(){if(!D.notes?.length&&!D.sources?.length)return;const box=el('details');box.append(el('summary','Sources and notes'));notes(box,D.notes);const ul=el('ul');(D.sources||[]).forEach(s=>{const li=el('li');li.append(link(s.label,s.url));ul.append(li);});box.append(ul);app.append(box);}
function amenities(){
 heading(D.project,'Amenities');app.append(el('p','Select View image to see an amenity render.','muted'));
 const list=el('ul',null,'amenities'), dialog=el('dialog');dialog.setAttribute('aria-labelledby','image-title');
 const title=el('h2');title.id='image-title';const close=button('Close',()=>dialog.close());const head=put(el('header'),title,close),img=el('img'),cap=el('p'),counter=el('span',null,'status');counter.setAttribute('aria-live','polite');
 let current=null,index=0,opener=null;
 function display(){const asset=current.images[index];img.src=asset.src;img.alt=asset.alt;cap.textContent=[asset.kind||'Artist render',asset.caption].filter(Boolean).join(' · ');counter.textContent=`${index+1} of ${current.images.length}`;prev.disabled=index===0;next.disabled=index===current.images.length-1;nav.hidden=current.images.length<2;}
 const prev=button('Previous',()=>{index--;display();}),next=button('Next',()=>{index++;display();}),nav=put(el('div',null,'bar'),prev,counter,next);
 put(dialog,head,img,cap,nav);dialog.addEventListener('close',()=>{img.removeAttribute('src');opener?.focus({preventScroll:true});});
 D.items.slice().sort((a,b)=>a.name.localeCompare(b.name,'en',{sensitivity:'base'})).forEach(item=>{const li=el('li');li.append(el('span',item.name));if(item.images.length){const b=button('View image',()=>{current=item;index=0;opener=b;title.textContent=item.name;display();dialog.showModal();close.focus();});b.setAttribute('aria-label',`View image: ${item.name}`);li.append(b);}list.append(li);});put(app,list,dialog);sources();
}
function table(parent,caption,headers,rows,cls){const wrap=el('div',null,'table-scroll');wrap.tabIndex=0;wrap.setAttribute('role','region');wrap.setAttribute('aria-label',caption);const t=el('table',null,cls);t.append(el('caption',caption));const head=el('tr');headers.forEach(h=>{const th=el('th',h);th.scope='col';head.append(th);});t.append(put(el('thead'),head));const body=el('tbody');rows.forEach(row=>{const tr=el('tr');if(row.total)tr.className='total';row.cells.forEach((c,i)=>{const td=el(i===0?'th':'td');if(i===0)td.scope='row';if(typeof c==='object'){td.textContent=c.text;if(c.note)td.append(el('span',c.note,'cell-note'));if(c.numeric)td.className='number';}else td.textContent=c;tr.append(td);});body.append(tr);});put(t,body);put(wrap,t);parent.append(wrap);}
function pricing(){D.notes=[...new Set([...(D.notes||[]),...D.units.flatMap(u=>[u.area_note,u.rate_note,u.price_note]).filter(Boolean)])];heading(D.project,D.pricing_title||'Pricing');notes(app,[D.checked_label]);table(app,'Unit pricing',['Unit type','Number of units','Area (sq. ft.)',D.rate_heading||'Price per sq. ft. (AED)','Starting price (AED)'],D.units.map(u=>({cells:[{text:u.name,note:u.scope},u.count_label,{text:u.area_label},{text:u.rate_label,numeric:true},{text:u.price_label,numeric:true}]})),'pricing-table');
 const plan=section(D.plan_title||'Payment plan');notes(plan,D.plan_notes);table(plan,'Property-price instalments',['Instalment / stage','Payment (%)','Due date / trigger'],D.schedule.map(s=>({cells:[s.stage,s.percent_label,s.due]})).concat([{total:true,cells:['Total','100%','Property price only']}]),'plan-table');
 if(D.fees.length)table(plan,'Additional sourced fees',['Fee','Rate / amount','Due date / trigger'],D.fees.map(f=>({cells:[f.name,f.rate_label,f.due]})),'plan-table');
 const ex=section('Payment example');ex.append(el('p',D.example_label));table(ex,'Illustrative payments (AED)',['Instalment / stage','Due date / trigger','Payment (%)','Amount (AED)'],D.schedule.map(s=>({cells:[s.stage,s.due,s.percent_label,{text:s.amount_label,numeric:true}]})).concat([{total:true,cells:['Property-price total','','100%',{text:D.example_price_label,numeric:true}]}]),'example-table');
 if(D.fees.length)table(ex,'Example fees, separate from property price',['Fee','Due date / trigger','Amount (AED)'],D.fees.map(f=>({cells:[f.name,f.due,{text:f.amount_label,numeric:true}]})),'plan-table');notes(ex,D.example_notes);
 const box=el('section',null,'callout');put(box,el('h2','Resale policy'));D.resale.forEach(s=>box.append(el('p',s)));app.append(box);notes(app,['Prices and payment plans are subject to change.']);sources();
}
function location(){
 D.notes=[...new Set([...(D.notes||[]),D.travel_context,D.origin.label,D.neighbors_summary,D.education_summary].filter(Boolean))];heading(D.project,D.area);notes(app,[D.intro]);
 const tabs=el('div',null,'bar');tabs.setAttribute('aria-label','Map categories');
 const layout=el('div',null,'map-layout'),side=el('div',null,'map-side'),stage=el('div',null,'map-stage'),mapbox=el('div');mapbox.id='map';mapbox.setAttribute('aria-label',`${D.area} interactive map`);
 const tools=el('div',null,'bar map-tools');put(stage,tools,mapbox);put(layout,side,stage);put(app,tabs,layout);
 const detail=el('section',null,'map-detail');detail.setAttribute('aria-live','polite');detail.append(el('p','Choose a category, then select a place. Destination selections reveal the pin automatically.','muted'));app.append(detail);
 let selected=null,showAll=false,category='landmarks';const layers=new Map(),tabButtons=new Map();
 let map=null,areaLayer=null;const roadLabels=new Map();
 if(window.L){
 map=L.map(mapbox,{scrollWheelZoom:true,fadeAnimation:false}).setView([D.origin.coordinates[1],D.origin.coordinates[0]],14);
 mapbox.insertAdjacentHTML('afterbegin','<svg width="0" height="0" aria-hidden="true" style="position:absolute"><filter id="quiet-basemap-palette" color-interpolation-filters="sRGB"><feComponentTransfer><feFuncR type="table" tableValues="0 .25 .50 .70 1"/><feFuncG type="table" tableValues="0 .25 .50 .82 1"/><feFuncB type="table" tableValues="0 .25 .50 .91 1"/></feComponentTransfer></filter></svg>');map.getPane('tilePane').style.filter='url("#quiet-basemap-palette")';
 const tile=L.tileLayer('https://services.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}',{attribution:'Esri, HERE, Garmin, OpenStreetMap contributors, and the GIS user community',maxNativeZoom:16,maxZoom:19}).addTo(map);
 let err=null;tile.on('tileerror',()=>{if(!err){err=el('p','Background map tiles could not load. Text and map features remain available.','map-error');stage.append(err);}});tile.on('tileload',()=>{err?.remove();err=null;});
 map.createPane('areas');map.getPane('areas').style.zIndex=350;map.createPane('roads');map.getPane('roads').style.zIndex=420;
 areaLayer=L.geoJSON(D.boundary,{pane:'areas',style:{color:'#2385cf',weight:3,fillColor:'#4baaf4',fillOpacity:.14}}).addTo(map);areaLayer.bindTooltip('Jumeirah Heights · approximate outline',{sticky:true});map.fitBounds(areaLayer.getBounds(),{padding:[35,35],animate:false});map.attributionControl.addAttribution('<a href="https://www.openstreetmap.org/copyright">Area and road geometry © OpenStreetMap contributors</a>');
 L.marker([D.origin.coordinates[1],D.origin.coordinates[0]],{icon:L.divIcon({className:'origin-marker',iconSize:[14,14]}),keyboard:true,autoPanOnFocus:false,zIndexOffset:1000}).addTo(map).bindTooltip(D.origin.label,{direction:'top'}).bindPopup(el('span',D.origin.label),{autoPan:false});
 const palette={neighboring_areas:'#877d9c',roads:'#2679b6',landmarks:'#387ec6',healthcare:'#c65472',education:'#327b61'};
 D.features.forEach(f=>{const layer=L.geoJSON(f.geometry,{pane:f.category==='roads'?'roads':'areas',style:{color:palette[f.category],weight:2,fillOpacity:.08},pointToLayer:(_,ll)=>L.marker(ll,{icon:L.divIcon({className:`feature-marker ${f.category}`,iconSize:[16,16]}),keyboard:true,autoPanOnFocus:false})});
 layer.on('click',()=>choose(f));layer.eachLayer(l=>{if(f.category!=='roads')l.bindTooltip(el('span',f.name));if(f.geometry.type==='Point')l.bindPopup(el('span',[f.name,f.proximity].filter(Boolean).join(' · ')),{autoPan:false,maxWidth:180});});layers.set(f.id,layer);});
 window.courseMap=map;
 }else stage.append(el('p','Map library unavailable. All location details remain accessible below.','map-error'));
 function sync(){
 D.features.forEach(f=>{const layer=layers.get(f.id);if(!layer)return;const on=f.category===category&&(f.category!=='roads'||showAll||selected===f.id);if(on&&!map.hasLayer(layer))layer.addTo(map);if(!on&&map.hasLayer(layer))map.removeLayer(layer);
 if(f.category==='roads'){
 const highlighted=showAll||selected===f.id;layer.setStyle({color:'#2679b6',opacity:highlighted?1:.28,weight:selected===f.id?6:highlighted?4:2});const lines=f.geometry.type==='MultiLineString'?f.geometry.coordinates:[f.geometry.coordinates];let best=null,bestLength=-1;lines.forEach(pts=>{let length=0;for(let i=1;i<pts.length;i++)length+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);if(length>bestLength){best=pts;bestLength=length;}});if(roadLabels.has(f.id)){map.removeLayer(roadLabels.get(f.id));roadLabels.delete(f.id);}if(on&&highlighted&&best){const point=best[Math.floor(best.length/2)],label=L.tooltip({permanent:true,direction:'center',className:'road-label'}).setLatLng([point[1],point[0]]).setContent(el('span',f.name)).addTo(map);roadLabels.set(f.id,label);}
 }else if(f.category==='neighboring_areas')layer.setStyle({weight:selected===f.id?4:2,fillOpacity:selected===f.id?.2:.06,color:selected===f.id?'#75539a':'#8d819d'});
 });all.setAttribute('aria-pressed',String(showAll));side.querySelectorAll('button[data-id]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.id===selected)));
 }
 function choose(f){map?.closePopup();if(selected===f.id){selected=null;sync();detail.replaceChildren(el('p','Select a place or road to see its details.','muted'));return;}selected=f.id;if(category!==f.category)setCategory(f.category);sync();if(map&&f.geometry.type==='Point'){const ll=L.latLng(f.geometry.coordinates[1],f.geometry.coordinates[0]);const pixel=map.latLngToContainerPoint(ll),size=map.getSize();if(pixel.x<115||pixel.x>size.x-115||pixel.y<105||pixel.y>size.y-45)map.stop().fitBounds(L.latLngBounds([[D.origin.coordinates[1],D.origin.coordinates[0]],ll]),{paddingTopLeft:[115,105],paddingBottomRight:[115,45],maxZoom:Math.min(map.getZoom(),14),animate:false});layers.get(f.id).eachLayer(l=>l.openPopup?.());}detail.replaceChildren(el('h3',f.name));if(f.proximity)detail.append(el('p',f.proximity));if(f.category!=='roads')notes(detail,f.details);
 if(map){const view=button('View on map',()=>map.fitBounds(layers.get(f.id).getBounds(),{padding:[40,40],maxZoom:f.geometry.type==='Point'?16:15,animate:false}));detail.append(view);}if(f.url)detail.append(link('Open directions',f.url));
 }
 function setCategory(key){if(selected&&D.features.find(f=>f.id===selected)?.category!==key){selected=null;map?.closePopup();detail.replaceChildren(el('p','Select a place or road to see its details.','muted'));}category=key;tabButtons.forEach((b,k)=>{b.setAttribute('aria-pressed',String(k===key));});side.replaceChildren(el('h3',({roads:'Roads',landmarks:'Landmarks',neighboring_areas:'Neighbouring areas',healthcare:'Healthcare',education:'Nearby schools'})[key]));
 D.features.filter(f=>f.category===key).forEach(f=>{const b=button(f.name,()=>choose(f));b.className='place';b.dataset.id=f.id;b.setAttribute('aria-pressed',String(selected===f.id));if(f.proximity)b.append(el('span',f.proximity,'note'));side.append(b);});sync();
 }
 const all=button('Show all roads',()=>{if(category!=='roads')setCategory('roads');showAll=!showAll;sync();});all.setAttribute('aria-pressed','false');
 const reset=button('Reset view',()=>{selected=null;showAll=false;map?.closePopup();setCategory('landmarks');sync();if(map)map.stop().fitBounds(areaLayer.getBounds(),{padding:[35,35],animate:false});detail.replaceChildren(el('p','Choose a category, then select a place. Destination selections reveal the pin automatically.','muted'));});
 const fit=button('Fit all locations',()=>{if(map){const group=L.featureGroup([areaLayer,...layers.values()]);map.stop().fitBounds(group.getBounds(),{padding:[35,35],animate:false});}});put(tools,all,reset,fit);tools.append(el('span','Public vehicle access: not independently verified.','status'));
 [['roads','Roads'],['landmarks','Landmarks'],['neighboring_areas','Neighbouring areas'],['healthcare','Healthcare'],['education','Education']].forEach(([key,label])=>{const b=button(label,()=>setCategory(key));b.setAttribute('aria-pressed','false');tabs.append(b);tabButtons.set(key,b);});setCategory('landmarks');sync();
 if(map)new ResizeObserver(()=>map.invalidateSize({pan:false})).observe(mapbox);
 const schools=section('Education'),grid=el('div',null,'school-grid');D.features.filter(f=>f.category==='education').forEach(f=>{const card=el('article',null,'school');put(card,el('h3',f.name),el('p',f.proximity));f.details.forEach(t=>card.append(el('p',t)));grid.append(card);});schools.append(grid);
 const sell=section(`How to sell ${D.area}`),sg=el('div',null,'sell-grid');[['positioning','Positioning'],['rental_performance','Rental performance'],['resale_performance','Resale performance']].forEach(([key,label])=>{const col=el('section');col.append(el('h3',label));const ul=el('ul');D.how_to_sell[key].forEach(t=>ul.append(el('li',t)));col.append(ul);sg.append(col);});sell.append(sg);if(D.how_to_sell.one_line_pitch){const pitch=el('div',null,'callout');put(pitch,el('h3','One-line agent pitch'),el('p',D.how_to_sell.one_line_pitch));sell.append(pitch);}if(D.google_maps_url){const more=section('Interested to learn more?');more.append(link(D.google_maps_label,D.google_maps_url));}sources();
 // Expose map only for repeatable local verification, not parent-window integration.
 window.courseMap=map;
}
({amenities,pricing,location}[D.kind])();
})();
