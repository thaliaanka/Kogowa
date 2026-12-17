const custom=document.createElement('main')
custom.id='customize';custom.hidden=true
main.after(custom)
const basePrice=855 // cents, before selected extras
const options=[
 [['Basic',255],['Takis',255],['Corn flakes',255]],
 [['Poultry',255],['Beef',255],['Cheese',255]],
 [['Mayo',255],['Ketchup',255],['Garlic',255]],
 [['Onion',100],['Garlic topping',100],['Jalapeños',200]]
]
let customLayout,loading
async function mountCustom(){
 const embedded=document.querySelector('#custom-art')
 const markup=embedded?embedded.textContent:await window.loadKogowaArt('custom')
 custom.innerHTML=markup
 window.loadPhotos(custom)
 const svg=custom.querySelector('svg'),root=svg.firstElementChild,L=[...root.children]
 const stage=[...L[11].children],order=[...L[12].children]
 for(let i=13;i<=20;i++)setShown(L[i],false)
 const saved=readLocal('kogowa-builder',{})
 let qty=saved.qty||1,type=saved.type||'Corndog'
 // Migrate old sauce indexes by name. Mustard is no longer offered.
 const empty=()=>[[],[],[],[]]
 let picks=empty(),previous=null
 if(Array.isArray(saved.picks)&&saved.picks.length===4){
  const old=saved.picks
  const mapped=saved.version===2?old:[[old[0]],[old[1]],(old[2]||[]).map(i=>[1,2,-1][i]),old[3]]
  picks=empty().map((_,r)=>[0,1,2].filter(i=>mapped[r]?.includes(i)))
  if(saved.version===2&&Array.isArray(saved.previous))previous=saved.previous
 }
 function change(fn){fn();draw()}
 function toggleBuild(restore){
  if(restore&&previous){picks=previous;previous=null}
  else if(!restore&&picks.some(list=>list.length)){previous=picks;picks=empty()}
  draw()
 }
 const area=(x,y,w,h,title,fn)=>{
  const el=document.createElementNS(ns,'rect')
  for(const [attr,value] of Object.entries({x,y,width:w,height:h,rx:22,fill:'transparent'}))el.setAttribute(attr,value)
  root.append(el);action(el,title,fn);el.classList.add('custom-area');return el
 }
 const text=(x,y,size,color,anchor='middle')=>{
  const node=document.createElementNS(ns,'text')
  for(const [a,b] of Object.entries({x,y,'font-size':size,fill:color,'text-anchor':anchor}))node.setAttribute(a,b)
  node.classList.add('custom-text');root.append(node);return node
 }
 const rows=[],controls=[],controlsForPlus=[]
 const selected=(r,j)=>picks[r].includes(j)
 const choose=(r,j)=>change(()=>{
   previous=null
   const others=r===0?[]:picks[r].filter(i=>i!==j)
   picks[r]=selected(r,j)?others:[...others,j].sort()
 })
 const badges=[]
 function shape(parent,tag,attrs){
  const node=document.createElementNS(ns,tag)
  for(const [key,value] of Object.entries(attrs))node.setAttribute(key,value)
  node.style.pointerEvents='none'
  parent.append(node)
  return node
 }
 function drizzle(parent,x,y,scale,color){
  const g=shape(parent,'g',{transform:'translate('+x+' '+y+') scale('+scale+')'})
  const d='M-55 0 Q150 46 33 76 Q-149 125 -36 158 Q148 205 24 245 Q-140 289 -26 322 Q145 368 34 406 L-35 431'
  for(const [stroke,width] of [['#953c26',34],[color,27]])shape(g,'path',{d,stroke,'stroke-width':width,'stroke-linecap':'round',fill:'none'})
  return g
 }
 // Replace only the outdated SVG labels and sauce pictures.
 for(const i of [25,29,40,44,48,59,61,64,66,70,73])L[i].style.display='none'
 L[35].children[2].style.display='none'
 const colors=['#ffe8bd','#ff4053','#fffaf0']
 const labels=['Basic','Takis','Corn.F','Poultry','Beef','Cheese','Mayo','Ketchup','Garlic']
 options.forEach((list,r)=>{
  const y=[1557,1876,2211,2545][r],start=r<2?146:140
  rows[r]=list.map(([label,cents],j)=>{
   const x=start+j*193
   if(r<3){
    const caption=text(x+80,y+145,17,'#63226e', 'middle')
    caption.textContent=labels[r*3+j]+' '+(cents/100).toFixed(2)+'$'
    controlsForPlus.push(caption)
   }
   if(r===2)controlsForPlus.push(drizzle(root,x+80,y+13,.235,colors[j]))
   const badge=shape(root,'g',{})
   const cx=x+(r===3&&j===2?153:149),cy=y+5
   shape(badge,'circle',{cx,cy,r:25,fill:'#243c77'})
   shape(badge,'rect',{x:cx-16,y:cy-3,width:32,height:6,rx:3,fill:'white'})
   badges.push(badge);controlsForPlus.push(badge)
   const button=area(x,y,162,162,label+' $'+(cents/100).toFixed(2),()=>choose(r,j))
   button.classList.add('choice')
   const plus=area(start+j*193+128,y-28,61,61,'Toggle '+label,()=>choose(r,j))
   plus.removeAttribute('tabindex');plus.setAttribute('aria-hidden','true')
   controlsForPlus.push(plus)
   return button
  })
  for(const d of [-1,1]){
   const arrow=area(d<0?53:696,y+22,90,115,(d<0?'Previous ':'Next ')+['coating','stuffing','sauce','topping'][r],()=>change(()=>{
    const curr=picks[r].at(-1)??(d>0?-1:0)
    previous=null
    picks[r]=[(curr+d+3)%3]
   }))
   rows[r].push(arrow)
  }
 })
 const price=text(1645,2523,58,'#c3292a','end'),count=text(1412,2648,45,'white')
 const typeLabel=text(1277,1496,34,'#233b77')
 controls.push(price,count,typeLabel)
 order[4].style.display=order[5].style.display=order[2].style.display=order[6].style.display=L[10].style.display='none'
 controls.push(area(1168,1430,252,94,'Switch corndog or hotdog',()=>change(()=>{type=type==='Corndog'?'Hotdog':'Corndog'})))
 for(const i of [7,8])order[i].style.display='none'
 shape(L[12],'rect',{x:1298,y:2590,width:233,height:82,rx:41,fill:'#ffb505'})
 shape(L[12],'rect',{x:1376,y:2597,width:72,height:68,fill:'#243c77'})
 controls.push(text(1335,2644,39,'#c3292a'),text(1490,2644,39,'#c3292a'))
 controls.at(-2).textContent='−'
 controls.at(-1).textContent='+'
 const before=area(1188,1530,107,92,'Undo customization',()=>toggleBuild(false))
 const after=area(1295,1530,106,92,'Redo customization',()=>toggleBuild(true))
 controls.push(before,after)
 order[1].style.display='none'
 const addLabel=text(1118,2644,37,'white')
 addLabel.textContent='Add to cart'
 controls.push(addLabel)
 for(const delta of [-1,1])controls.push(area(delta===1?1450:1279,2580,96,108,delta===1?'Increase custom quantity':'Decrease custom quantity',()=>change(()=>qty=Math.max(1,Math.min(99,qty+delta)))))
 let orderKey
 controls.push(area(958,2551,314,162,'Add custom order to cart',()=>addToCart(orderKey,qty)))
 const namesFor=r=>options[r].filter((_,j)=>selected(r,j)).map(o=>o[0])
 const basic=shape(L[11],'g',{})
 for(let i=0;i<30;i++)shape(basic,'circle',{cx:1230+(i%5)*28,cy:1830+Math.floor(i/5)*52,r:5,fill:'#d6882d'})
 const sauceLayers=colors.map((color,j)=>drizzle(L[11],1296+(j-1)*12,1770+j*40,.89,color))
 const fillings=[[-75,1880,'#ffc6ab'],[80,2010,'#aa523c']].map(([dx,cy,fill])=>{
  const g=shape(L[11],'g',{})
  const cx=1297+dx
  shape(g,'circle',{cx,cy,r:49,fill:'#ffb51c',stroke:'#922d26','stroke-width':5})
  shape(g,'circle',{cx,cy,r:34,fill,stroke:'#922d26','stroke-width':4})
  for(const [x,y] of [[-13,-10],[8,12],[14,-9]])shape(g,'circle',{cx:cx+x,cy:cy+y,r:5,fill:'#7e3728'})
  return g
 })
 const cheese=shape(L[11],'path',{d:'M1207 2170 Q1230 2130 1295 2142 Q1385 2126 1385 2181 Q1381 2208 1352 2180 Q1344 2179 1344 2214 Q1328 2240 1318 2216 L1318 2191 Q1298 2169 1298 2228 Q1281 2260 1266 2224 L1263 2188 Q1246 2161 1236 2197 Q1202 2210 1207 2170Z',fill:'#ffba11',stroke:'#ad522b','stroke-width':6})
 const peppers=shape(L[11],'g',{})
 for(const [cx,cy] of [[1235,1850],[1360,1960],[1268,2110]]){
  shape(peppers,'circle',{cx,cy,r:36,fill:'#95bd41',stroke:'#325a26','stroke-width':9})
  for(const [x,y] of [[-14,-8],[13,-9],[0,13]])shape(peppers,'ellipse',{cx:cx+x,cy:cy+y,rx:8,ry:9,fill:'#ffefa7'})
 }
 function visible(layer,on){layer.style.visibility=on?'visible':'hidden'}
 function draw(){
  visible(basic,selected(0,0))
  visible(cheese,selected(1,2))
  visible(peppers,selected(3,2))
  sauceLayers.forEach((n,i)=>visible(n,selected(2,i)))
  fillings.forEach((n,i)=>visible(n,selected(1,i)))
  before.setAttribute('aria-disabled',String(!picks.some(row=>row.length)))
  after.setAttribute('aria-disabled',String(!previous))
  const selectedNames=options.map((_,i)=>namesFor(i))
  let cents=basePrice
  options.forEach((list,r)=>list.forEach(([,cost],j)=>{
   const active=selected(r,j)
   rows[r][j].setAttribute('aria-pressed',String(active))
   visible(badges[r*3+j],active)
   if(active)cents+=cost
  }))
  typeLabel.textContent=type.toUpperCase()+' ▾'
  count.textContent=qty;price.textContent=(qty*cents/100).toFixed(2)+' $'
  orderKey='Custom '+type+' · '+(selectedNames.flat().join(', ')||'Plain')+' · $'+(cents/100).toFixed(2)
  const show=[true,true,selected(0,1),selected(0,2),false,false,selected(3,1),...Array(4).fill(selected(3,0))]
  stage.forEach((node,i)=>visible(node,show[i]))
  writeLocal('kogowa-builder',{version:2,qty,type,picks,previous})
 }
 action(L[90],'Explore Sweet Section',()=>location.hash='sweets')
 L[91].style.pointerEvents='none'
 const jump=()=>L[8].scrollIntoView({block:'start'})
 for(const i of [89,92])action(L[i],'Customize your bite',jump)
 const positions=new Map()
 function move(nodes,x,y,k=1,ky=k){
   for(const n of nodes){
    const el=typeof n==='number'?L[n]:n
    if(!positions.has(el))positions.set(el,wrap(el))
    positions.get(el).setAttribute('transform','translate('+x+' '+y+') scale('+k+' '+ky+')')
   }
 }
 customLayout=()=>{
  positions.forEach(g=>g.removeAttribute('transform'))
  const small=innerWidth<960,W=small?840:1728,H=small?4063:3603
  svg.setAttribute('viewBox',[0,0,W,H].join(' '));svg.style.aspectRatio=W+'/'+H
  root.style.clipPath=small?'none':''
  if(!small)return
  const k=840/1728
  move([0],0,0,k,1.2)
  move([3,4,5,87,88,89,92],0,89,k)
  move([6],0,0,k,1.38);move([19],-50,-16,1.36);move([20],-1255,0,1.25)
  move([13],-1230,-1,1.25);move([14,15,16,17,18],-392,56,.91)
  move([1,2],-360,-475,1,1.14)
  move([7,8],-304,-310,.82)
  move([...range(21,84),86,...range(97,101),...rows.flat(),...controlsForPlus],0,-565)
  move([9,10,11,12,85,...controls],-874,765)
  move([93,94,95,90,91,96],0,2311,k)
 }
 draw();customLayout()
 // Group the exported artwork with the generated controls in each ingredient row.
 const sections=rows.map(row=>[...row])
 const extras=[...range(21,84),86,...range(97,101)].map(i=>L[i])
 for(const node of [...extras,...controlsForPlus]){
   if(!node || node.style.display==='none')continue
   const box=node.getBBox()
   // Convert local coordinates to the original artboard before mobile offsets.
   const parent=positions.get(node)||node
   const matrix=parent.parentNode.getCTM()?.inverse().multiply(node.getCTM())
   const point=new DOMPoint(box.x+box.width/2,box.y+box.height/2)
   const center=matrix?point.matrixTransform(matrix).y:point.y
   const row=Math.max(0,Math.min(3,Math.round((center-1638)/330)))
   sections[row].push(node)
 }
 sections.forEach(section=>revealSection(section,positions))
 revealSection([L[11],L[9],L[85]],positions)
 revealSection([L[12],...controls],positions)
 for(const i of [7,8,90,91,92,93,94,95,96])revealSection([L[i]],positions)
}
const sweets=document.createElement('section')
sweets.className='sweet-picks'
sweets.hidden=true
sweets.innerHTML='<h1 class="display">Sweet Section</h1><h2>Sweet drinks</h2><div></div><a href="#customize">Back to customization</a>'
custom.after(sweets)
for(const name of ['Fiesta','Soda Snap','Zest Fest']){
 const item=document.createElement('article')
 item.innerHTML='<h3 class="display"></h3><p></p><button class="btn btn--red">Add to cart</button>'
 const photo=new Image()
 photo.alt=''
 photo.loading='lazy'
 photo.src='assets/menu/'+{Fiesta:'5fa33fbcd2cd928e','Soda Snap':'a3e04780ff932878','Zest Fest':'b4b38166fd72e39d'}[name]+'.webp'
 item.prepend(photo)
 item.querySelector('h3').textContent=name
 item.querySelector('p').textContent=money(prices[name])
 item.querySelector('button').onclick=()=>addToCart(name,1)
 sweets.querySelector('div').append(item)
}
let lastMenuY=0,lastCustomY=0

async function route(){
 const sweet=location.hash==='#sweets'
 const returning=!sweets.hidden
 if(sweet&&!custom.hidden)lastCustomY=scrollY
 sweets.hidden=!sweet
 const cooking=location.hash==='#customize'
 const menuLink=document.querySelector('.nav__links a[href="#menu"]')
 const customizeLink=document.querySelector('.nav__links a[href="#customize"]')
 menuLink.classList.toggle('is-active',!cooking&&!sweet)
 customizeLink.classList.toggle('is-active',cooking)
 if(cooking){menuLink.removeAttribute('aria-current');customizeLink.setAttribute('aria-current','page')}
 else{customizeLink.removeAttribute('aria-current');menuLink.setAttribute('aria-current','page')}
 if((sweet||cooking)&&!main.hidden)lastMenuY=scrollY
 main.hidden=cooking||sweet;custom.hidden=!cooking
 if(!cooking)window.loadPhotos(main)
 if(sweet){
  menuLink.removeAttribute('aria-current')
  document.title='Kogowa | Sweet Section'
  scrollTo({top:0,behavior:'instant'})
  return
 }
 document.title=cooking?'Kogowa | Customize':'Kogowa | Menu'
 if(cooking){
  if(!customLayout)custom.innerHTML='<div class="loading">Let’s cook…</div>'
  try{await (loading??=mountCustom());customLayout()}catch(e){loading=null;custom.innerHTML='<a href="#menu">Return to the menu</a>';console.error(e)}
 }
 scrollTo({top:cooking?(returning?lastCustomY:0):lastMenuY,behavior:'instant'})
}
if('scrollRestoration' in history)history.scrollRestoration='manual'
addEventListener('hashchange',route)
matchMedia('(width < 960px)').addEventListener('change',()=>customLayout?.())
route()
