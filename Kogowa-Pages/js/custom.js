const custom=document.createElement('main')
custom.id='customize';custom.hidden=true
main.after(custom)
const options=[
 [['Basic',100],['Takis',400],['Corn flakes',200]],
 [['Poultry',255],['Beef',255],['Cheese',200]],
 [['Ketchup',100],['Garlic',100],['Mustard',100]],
 [['Onion',100],['Corn',100],['Jalapeños',200]]
]
let customLayout,loading
async function mountCustom(){
 const embedded=document.querySelector('#custom-art')
 const markup=embedded?embedded.textContent:await fetch('assets/menu/custom.svg').then(r=>{if(!r.ok)throw Error();return r.text()})
 custom.innerHTML=markup
 const svg=custom.querySelector('svg'),root=svg.firstElementChild,L=[...root.children]
 const stage=[...L[11].children],order=[...L[12].children]
 for(let i=13;i<=20;i++)setShown(L[i],false)
 const saved=readLocal('kogowa-builder',{})
 let qty=saved.qty||1,type=saved.type||'Corndog'
 let picks=saved.picks||[0,0,[0,1,2],[0,1]]
 const undo=[],redo=[]
 const state=()=>JSON.stringify({qty,type,picks})
 function restoreBuilder(value){({qty,type,picks}=JSON.parse(value));draw()}
 function change(fn){undo.push(state());redo.length=0;fn();draw()}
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
 const selected=(r,j)=>r<2?picks[r]===j:picks[r].includes(j)
 const choose=(r,j)=>change(()=>{
   if(r<2)picks[r]=selected(r,j)?0:j
   else picks[r]=selected(r,j)?picks[r].filter(v=>v!==j):[...picks[r],j].sort()
 })
 options.forEach((list,r)=>{
  const y=[1557,1876,2211,2545][r],start=r<2?146:140
  rows[r]=list.map(([label,cents],j)=>{
   const button=area(start+j*193,y,162,162,label+' $'+(cents/100).toFixed(2),()=>choose(r,j))
   button.classList.add('choice')
   const plus=area(start+j*193+128,y-28,61,61,'Toggle '+label,()=>choose(r,j))
   plus.removeAttribute('tabindex');plus.setAttribute('aria-hidden','true')
   controlsForPlus.push(plus)
   return button
  })
  for(const d of [-1,1]){
   const arrow=area(d<0?53:696,y+22,90,115,(d<0?'Previous ':'Next ')+['coating','stuffing','sauce','topping'][r],()=>change(()=>{
    const curr=r<2?picks[r]:(picks[r].at(-1)??-1)
    const next=(curr+d+3)%3
    picks[r]=r<2?next:[next]
   }))
   rows[r].push(arrow)
  }
 })
 const price=text(1645,2523,58,'#c3292a','end'),count=text(1411,2652,53,'white')
 const typeLabel=text(1277,1496,34,'#233b77')
 const summary=text(1300,1585,25,'#233b77')
 const extras=text(1300,1626,23,'#233b77')
 controls.push(price,count,typeLabel,summary,extras)
 order[4].style.display=order[5].style.display=order[2].style.display=order[6].style.display=L[10].style.display='none'
 controls.push(area(1168,1430,252,94,'Switch corndog or hotdog',()=>change(()=>{type=type==='Corndog'?'Hotdog':'Corndog'})))
 controls.push(area(1188,1530,107,92,'Undo customization',()=>{if(undo.length){redo.push(state());restoreBuilder(undo.pop())}}))
 controls.push(area(1295,1530,106,92,'Redo customization',()=>{if(redo.length){undo.push(state());restoreBuilder(redo.pop())}}))
 // Keep the ingredient summary clear of the original undo and redo icons.
 summary.setAttribute('y',1650);extras.setAttribute('y',1684)
 for(const delta of [-1,1])controls.push(area(delta===1?1450:1279,2580,96,108,delta===1?'Increase custom quantity':'Decrease custom quantity',()=>change(()=>qty=Math.max(1,Math.min(99,qty+delta)))))

 let orderKey
 controls.push(area(958,2551,314,162,'Add custom order to cart',()=>addToCart(orderKey,qty)))
 const namesFor=r=>options[r].filter((_,j)=>selected(r,j)).map(o=>o[0])
 const cheese=document.createElementNS(ns,'path')
 cheese.setAttribute('d','M1236 2155 Q1298 2112 1362 2155 Q1378 2181 1354 2191 Q1342 2183 1337 2203 L1337 2230 Q1323 2256 1310 2230 L1308 2197 Q1302 2181 1290 2197 L1288 2211 Q1276 2238 1262 2211 L1258 2187 Q1232 2200 1236 2155Z')
 cheese.setAttribute('fill','#ffba11')
 cheese.setAttribute('stroke','#ab4525')
 cheese.setAttribute('stroke-width','6')
 L[11].append(cheese)
 function draw(){
  cheese.style.display=selected(1,2)?'':'none'
  const selectedNames=options.map((_,i)=>namesFor(i))
  let cents=0
  options.forEach((list,r)=>list.forEach(([,cost],j)=>{
   const active=selected(r,j)
   rows[r][j].setAttribute('aria-pressed',String(active))
   if(active)cents+=cost
  }))
  typeLabel.textContent=type.toUpperCase()+' ▾'
  count.textContent=qty;price.textContent=(qty*cents/100).toFixed(2)+' $'
  summary.textContent=selectedNames.slice(0,2).flat().join(' • ')
  extras.textContent=selectedNames.slice(2).flat().join(' • ')
  extras.setAttribute('font-size',extras.textContent.length>42?18:23)
  orderKey='Custom '+type+' · '+selectedNames.flat().join(', ')+' · $'+(cents/100).toFixed(2)
  const show=[true,true,picks[0]===1,picks[0]===2,selected(2,2),selected(2,0),selected(3,1),...Array(4).fill(selected(3,0))]
  stage.forEach((n,i)=>n.style.visibility=show[i]?'visible':'hidden')
  writeLocal('kogowa-builder',{qty,type,picks})
 }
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
}
let lastMenuY=0
async function route(){
 const cooking=location.hash==='#customize'
 const menuLink=document.querySelector('.nav__links a[href="#menu"]')
 const customizeLink=document.querySelector('.nav__links a[href="#customize"]')
 menuLink.classList.toggle('is-active',!cooking)
 customizeLink.classList.toggle('is-active',cooking)
 if(cooking){menuLink.removeAttribute('aria-current');customizeLink.setAttribute('aria-current','page')}
 else{customizeLink.removeAttribute('aria-current');menuLink.setAttribute('aria-current','page')}
 if(cooking&&!main.hidden)lastMenuY=scrollY
 main.hidden=cooking;custom.hidden=!cooking
 document.title=cooking?'Kogowa | Customize':'Kogowa | Menu'
 if(cooking){
  if(!customLayout)custom.innerHTML='<div class="loading">Let’s cook…</div>'
  try{await (loading??=mountCustom());customLayout()}catch(e){loading=null;custom.innerHTML='<a href="#menu">Return to the menu</a>';console.error(e)}
 }
 scrollTo({top:cooking?0:lastMenuY,behavior:'instant'})
}
if('scrollRestoration' in history)history.scrollRestoration='manual'
addEventListener('hashchange',route)
matchMedia('(width < 960px)').addEventListener('change',()=>customLayout?.())
route()
