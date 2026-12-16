const main=document.querySelector('main'), art=main.querySelector('svg')
const layers=[...art.firstElementChild.children]
const part=i=>[...layers[i].querySelectorAll('[data-part]')]
const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>i+a)
const select=ids=>ids.map(i=>typeof i==='number'?layers[i]:i)
const sides=part(165), drinks=part(183)
const cards=[]
function card(name,x,y,w,h,ids){
 const nodes=select(ids)
 cards.push({name,x,y,w,h,nodes})
}
const mains=['Kogo Cheese','Potato Boom','Original Bite','Grillicious','Korean Wings','Fried Chicken']
mains.forEach((name,i)=>{
 const j=i%3*2+Math.floor(i/3)
 card(name,150+i%3*502,1285+Math.floor(i/3)*505,420,505,
 [10+j,16+j,22+j,[33,32,34,29,30,31][i],...[ [28,35,42],[37,39],[40],[36,44],[38,41],[43] ][i]])
})
;['Aqua Pop','Fiesta','Soda Snap'].forEach((name,i)=>{
 const ids=[[1,2,3,4,5,6,23,24],[0,8,10,11,13,15,17,18,22,25],[7,9,12,14,16,19,20,21,26]][i]
 card(name,14+580*i,2598,542,800,ids.map(j=>drinks[j]))
})
;['Garlic','Curry Mayo','Avocado','Cheddar','Chili Sauce','Ketchup','Golden Kick','Smoky Boom'].forEach((name,i)=>{
 const j=[0,5,6,7,1,2,3,4][i]
 card(name,84+i%4*390,3610+Math.floor(i/4)*460,390,505,
 [i?48+i:56,58+j,66+j,...[range(76,80),[74,101],range(102,106),range(107,111),range(91,95),range(81,85),[75,...range(97,100)],range(86,90)][i],[57,112,113,114,115,116,164,117][i],[178,175,176,177,182,179,180,181][i]])
})
;['French Fries','Ceasar Salad','Coleslaw','Mozzarella Sticks','Nuggets'].forEach((name,i)=>{
 const j=[0,1,4,2,3][i]
 card(name,[170,660,1155,420,917][i],i<3?4760:5210,420,490,
 [120+j,126+j,[146,131,134,132,133][i],135+j,141+j,[140,147,148,149,150][i],...[ [sides[0],sides[3],96],[sides[1],166],[sides[2],167],[169],[168] ][i]])
})
card('Zest Fest',0,0,542,800,[184])
const zest=layers[184]
const juice=zest.querySelector('[data-juice]')
let nextDrinks=false
// Preserve Figma's stacking order and transforms while positioning each layer.
const ns=art.namespaceURI
function wrap(node){
 const g=document.createElementNS(ns,'g')
 node.before(g);g.append(node);return g
}
const groups=new Map()
function place(ids,x,y,s=1,sy=s){
 for(const n of select(ids)){
 if(!groups.has(n))groups.set(n,wrap(n))
 groups.get(n).setAttribute('transform',`translate(${x} ${y}) scale(${s} ${sy})`)
 }
}
const footer=[...layers[174].children]
const arrow=layers[183].lastElementChild
function setShown(n,shown){
 n.style.visibility=shown?'':'hidden'
 n.setAttribute('aria-hidden',String(!shown))
 for(const b of n.querySelectorAll('[role=button]'))b.setAttribute('tabindex',shown?'0':'-1')
}
function layout(){
 groups.forEach(g=>g.removeAttribute('transform'))
 for(let i=156;i<=163;i++)setShown(layers[i],false)
 const compact=innerWidth<960
 const width=compact?840:1728,height=compact?10530:6898
 art.setAttribute('viewBox',`0 0 ${width} ${height}`)
 art.style.aspectRatio=width+' / '+height
 art.firstElementChild.style.clipPath=compact?'none':''
 layers[183].style.clipPath=compact?'none':''
 arrow.style.display=compact?'none':''
 for(let i=6;i<9;i++){
   const nodes=cards[i].nodes
   nodes.forEach(n=>setShown(n,compact||!nextDrinks||i!==6))
   if(!compact&&nextDrinks&&i>6)place(nodes,-580,0)
 }
 setShown(zest,compact||nextDrinks)
 place([184],compact?-1023:2,compact?4855:2566)
 if(!compact){
  if(nextDrinks)place([arrow],1728,0,-1,1)
  return
 }
 const scale=840/1728
 place([0],0,0,scale,2)
 place([2,3,5,6,7,173],0,89,scale)
 place([155],0,0,scale,1.38)
 place([162],-50,-16,1.36)
 place([163],-1240,-1,1.25)
 place([156],-1218,-1,1.25)
 place([158,157,159,160,161],-378,56,.91)
 place([8],-444,560-1106*1.36,1,1.36)
 place([9],-444,-540)
 place([4],0,2275-2335*2.97,scale,2.97)
 place([45,46,47],-444,-59)
 place([1],-900,1360)
 place([arrow],-900,1450)
 place([48],0,5700-3493*1.86,scale,1.86)
 place([118],-444,2165)
 place([119],-444,7850-4436*1.2,1,1.2)
 place([125],-444,3180)
 cards.forEach(({x,y,nodes},i)=>{
 if(i===22)return
 let a,b,s=1
 if(i<6){a=i%2*420;b=755+Math.floor(i/2)*500}
 else if(i<9){a=149;b=2470+(i-6)*800}
 else if(i<17){a=30+(i-9)%2*390;b=5810+Math.floor((i-9)/2)*502}
 else{a=i===21?210:(i-17)%2*420;b=7950+Math.floor((i-17)/2)*510}
 place(nodes,a-x*s,b-y*s,s)
 })
 place([151,152,153,154,170,171,172],0,9506-5758*scale,scale)
 const foot=(ids,x,y,k,ky=k)=>place(ids.map(i=>footer[i]),x,y,k,ky)
 foot([0],0,9920-6617*2.2,scale,2.2)
 foot([7],0,9506-5758*scale,scale)
 foot([16],-57,9960-6703*.84,.84)
 foot([10,11,12,13,14],-245,9965-6690*1.04,1.04)
 foot([6,8,9,15,17],-275,9965-6690*1.04,1.04)
 foot([1,2,3,4,5],-1633,10180-6686*1.5,1.5)
}
const dialog=document.querySelector('dialog')
dialog.setAttribute('aria-labelledby','cartTitle')
dialog.innerHTML=`
 <header><button id="close" aria-label="Close">×</button>
 <div class="brand"></div><h2 id="cartTitle">Your cart!</h2>
 <span id="count" aria-live="polite"></span></header>
 <div id="items"></div>
 <footer><div class="total-line"><span>Cart total</span><strong id="amount" aria-live="polite"></strong></div><button id="more">Keep picking <span>→</span></button></footer>`
const items=dialog.querySelector('#items'),cart=new Map()
const badge=document.createElement('button')
badge.id='bag';badge.type='button';badge.hidden=true
const notice=document.createElement('span')
notice.id='cart-notice'
notice.setAttribute('role','status')
notice.hidden=true
document.body.append(notice)
let noticeTimer
badge.addEventListener('click',event=>{
 event.preventDefault()
 event.stopPropagation()
 notice.hidden=true
 if(dialog.open)return
 // Stop any smooth scrolling before focus moves to the modal.
 window.scrollTo({left:scrollX,top:scrollY,behavior:'instant'})
 badge.focus({preventScroll:true})
 review()
})
document.body.append(badge)
for(const id of ['close','more'])dialog.querySelector('#'+id).onclick=()=>dialog.close()
function miniature(source,id){
 const svg=document.createElementNS(ns,'svg'),use=document.createElementNS(ns,'use')
 const ref=wrap(source)
 ref.id=id
 const r=ref.getBBox()
 svg.setAttribute('viewBox',[r.x,r.y,r.width,r.height].join(' '))
 svg.setAttribute('aria-hidden','true')
 use.setAttribute('href','#'+id);svg.append(use)
 return svg
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
function pop(el){
 if(!reduced.matches)el.animate([{transform:'scale(.8) rotate(-6deg)'},{transform:'scale(1.15) rotate(3deg)'},{transform:'none'}],{duration:380})
}
// USD cents from the product detail cards, sauce menu, drinks and sides.
const prices={
 'Kogo Cheese':750,'Potato Boom':1000,'Original Bite':850,'Grillicious':1200,
 'Korean Wings':2000,'Fried Chicken':2000,
 'Aqua Pop':500,'Fiesta':500,'Soda Snap':300,'Zest Fest':400,
 'Garlic':300,'Curry Mayo':400,'Avocado':400,'Cheddar':500,
 'Chili Sauce':300,'Ketchup':300,'Golden Kick':250,'Smoky Boom':300,
 'French Fries':300,'Ceasar Salad':600,'Coleslaw':800,'Mozzarella Sticks':900,'Nuggets':1000
}
const usd=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'})
const money=cents=>usd.format(cents/100)
function unitPrice(key){
 const custom=/^Custom (?:Hotdog|Corndog) · .* · \$(\d+)\.(\d{2})$/.exec(key)
 if(custom)return Number(custom[1])*100+Number(custom[2])
 return prices[key.replace(/ \([SML]\)$/,'')]
}
function updateTotal(total){
 let cents=0
 for(const [key,qty] of cart)cents+=qty*unitPrice(key)
 const price=Number.isSafeInteger(cents)?money(cents):'Price unavailable'
 badge.hidden=false
 badge.textContent='View cart ('+total+')  •  '+price
 badge.setAttribute('aria-label','View cart, '+total+' items, '+price)
 dialog.querySelector('#amount').textContent=price
}
function review(added){
 const total=[...cart.values()].reduce((a,b)=>a+b,0)
 const count=dialog.querySelector('#count')
 count.textContent=total+' bite'+(total===1?'':'s')
 updateTotal(total)
 items.replaceChildren()
 if(!total)items.innerHTML='<div class="empty">Ready for a crunch?<small>Your cart is empty.</small></div>'
 cart.forEach((qty,key)=>{
 const card=cards.find(c=>key===c.name||key.startsWith(c.name+' ('))
 const row=document.createElement('article')
 row.innerHTML=`<div class="pic"></div><div class="detail"><h3></h3>
 <div class="step"><button>−</button><output></output><button>+</button></div></div>
 <div class="line-cost"><strong></strong><button class="remove">Remove</button></div>`
 if(card)row.querySelector('.pic').append(card.thumb.cloneNode(true))
 else row.querySelector('.pic').textContent='🌭'
 const [title,...details]=key.split(' · ')
 row.querySelector('h3').textContent=title
 const cents=unitPrice(key)
 row.querySelector('.line-cost strong').textContent=Number.isFinite(cents)?money(qty*cents):'—'
 if(details.length)details.pop()
 if(details.length){
 const detail=document.createElement('small');detail.textContent=details.join(' · ')
 row.querySelector('h3').after(detail)
 }
 const unit=document.createElement('small')
 unit.className='unit'
 unit.textContent=Number.isFinite(cents)?money(cents)+' each':'Price unavailable'
 row.querySelector('.step').before(unit)
 row.querySelector('output').textContent=qty
 const buttons=row.querySelectorAll('button')
 buttons.forEach((button,i)=>{
 button.setAttribute('aria-label',['Decrease ','Increase ','Remove '][i]+key+' in cart')
 button.onclick=()=>{
 const next=[qty-1,qty+1,0][i]
 if(next)cart.set(key,Math.min(999,next));else cart.delete(key);persist()
 const scroll=items.scrollTop,index=[...items.children].indexOf(row)
 review();items.scrollTop=scroll
 const replacement=items.children[index]||items.lastElementChild
 ;(replacement?.querySelectorAll('button')[i]||dialog.querySelector('#more')).focus({preventScroll:true})
 if(next)pop(replacement.querySelector('output'))
 }
 })
 items.append(row)
 if(added===key)row.classList.add('fresh')
 })
 if(!dialog.open)dialog.showModal()
 const fresh=items.querySelector('.fresh')
 if(fresh){items.scrollTop=Math.max(0,fresh.offsetTop-30);pop(count)}
}
function action(el,label,fn){
 el.setAttribute('role','button');el.setAttribute('aria-label',label);el.setAttribute('tabindex','0')
 el.onclick=fn
 el.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();fn()}}
}
const storageKey='kogowa-cart-v3'
const readLocal=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}}
const writeLocal=(key,data)=>{try{localStorage.setItem(key,JSON.stringify(data))}catch{}}
const draft=readLocal('kogowa-picks',{})
function saveDraft(){writeLocal('kogowa-picks',draft)}
const hosted=location.port==='4714'
let changed=false
function restore(rows){
 cart.clear()
 for(const [name,n] of rows)if(typeof name==='string'&&Number.isInteger(n)&&n>0)cart.set(name,n)
 const total=[...cart.values()].reduce((a,b)=>a+b,0)
 updateTotal(total)
}
restore(readLocal(storageKey,[]))
let syncing=hosted?fetch('/api/cart',{cache:'no-store'}).then(r=>r.json()).then(rows=>{
 if(!changed&&rows&&!readLocal('kogowa-pending',false)){restore(rows);writeLocal(storageKey,rows);if(dialog.open)review()}
}).catch(()=>{}):Promise.resolve()
function persist(){
 changed=true
 const rows=[...cart]
 writeLocal(storageKey,rows)
 if(!hosted)return
 writeLocal('kogowa-pending',true)
 syncing=syncing.then(async()=>{
  const result=await fetch('/api/cart',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(rows),keepalive:true})
  if(result.ok&&JSON.stringify(rows)===JSON.stringify([...cart]))writeLocal('kogowa-pending',false)
 }).catch(()=>{})
}
if(hosted&&readLocal('kogowa-pending',false))persist()
function addToCart(key,qty){
 cart.set(key,Math.min(999,(cart.get(key)||0)+qty))
 persist()
 updateTotal([...cart.values()].reduce((a,b)=>a+b,0))
 notice.textContent='Added to cart!'
 notice.hidden=false
 clearTimeout(noticeTimer)
 noticeTimer=setTimeout(()=>notice.hidden=true,2400)
}
addEventListener('storage',e=>{if(e.key===storageKey){restore(readLocal(storageKey,[]));if(dialog.open)review()}})

for(const {name,nodes} of cards){
 const labels=nodes.flatMap(n=>[n,...n.querySelectorAll('[data-label]')]).filter(n=>n.dataset.label)
 const find=value=>labels.find(n=>n.dataset.label===value)
 const one=find('1')
 let qty=draft[name]?.qty||1,size=''
 if(!one)continue
 const box=one.getBBox()
 const value=document.createElementNS(ns,'text')
 value.setAttribute('x',box.x+box.width/2);value.setAttribute('y',box.y+box.height)
 value.setAttribute('text-anchor','middle');value.setAttribute('font-size',box.height*1.17)
 value.setAttribute('font-weight','bold');value.style.pointerEvents='none';value.setAttribute('fill',one.getAttribute('fill')||'white')
 one.after(value);if(layers.includes(one)){const g=wrap(one);g.append(value);groups.set(one,g)}
 const displayQty=()=>{
   one.style.visibility=qty===1?'':'hidden';value.textContent=qty===1?'':qty
   value.setAttribute('font-size',box.height*(qty>=10?.94:1.17))
   draft[name]={qty,size:size||draft[name]?.size};saveDraft()
 }
 displayQty()
 for(const sign of ['+','-']){
 const button=find(sign)
 action(button,(sign==='+'?'Increase ':'Decrease ')+name,()=>{
 qty=Math.max(1,Math.min(99,qty+(sign==='+'?1:-1)))
 displayQty()
 })
 }
 if(find('M')){
   const options=['S','M','L']
   const frame=find('M').parentNode
   const marker=frame.querySelector('rect')
   frame.prepend(marker)
   marker.classList.add('size-marker')
   const center=el=>{const r=el.getBBox();return r.x+r.width/2}
   const origin=center(find('M'))
   function choose(letter){
     size=letter;displayQty()
     marker.style.transform='translateX('+(center(find(letter))-origin)+'px)'
     for(const value of options)find(value).setAttribute('aria-pressed',String(value===letter))
   }
   for(const letter of options)action(find(letter),name+' '+letter,()=>choose(letter))
   choose(draft[name]?.size||'M')
 }
 const add=find('ADD')||find('ADD to cart')||find('Buy Now')
 action(add,'Add '+name,()=>{
 const key=name+(size?' ('+size+')':'')
 addToCart(key,qty)
 })
}
action(arrow,'Show Zest Fest',()=>{
 nextDrinks=!nextDrinks
 arrow.setAttribute('aria-label',nextDrinks?'Show Aqua Pop':'Show Zest Fest')
 layout()
})
for(const i of [152,153,154])action(layers[i],'Customize your order',()=>location.hash='customize')
for(const i of [5,6])action(layers[i],'See menu',()=>layers[9].scrollIntoView({behavior:'auto'}))
// Keep art and controls in the same local coordinate space on resize.
for(const button of art.querySelectorAll('[role=button]')){
 const label=button.dataset.label
 if(!['+','-','S','M','L','Buy Now','ADD','ADD to cart'].includes(label))continue
 const r=button.getBBox(),hit=document.createElementNS(ns,'rect')
 const width=['S','M','L'].includes(label)?38:['+','-'].includes(label)?52:Math.max(r.width+28,124)
 const height=Math.max(42,r.height+16)
 hit.setAttribute('x',r.x+(r.width-width)/2)
 hit.setAttribute('y',r.y+(r.height-height)/2)
 hit.setAttribute('width',width);hit.setAttribute('height',height)
 hit.setAttribute('fill','transparent');hit.style.cursor='pointer'
 hit.onclick=button.onclick
 if(layers.includes(button)){
   const g=wrap(button);g.prepend(hit);groups.set(button,g)
 }else button.before(hit)
}
layout()
const photos=[28,39,40,44,41,43,drinks[3],drinks[17],drinks[20],57,112,113,114,115,116,164,117,140,147,148,149,150,juice]
select(photos).forEach((photo,i)=>{
 if(!groups.has(photo))groups.set(photo,wrap(photo))
 const motion=wrap(photo)
 motion.classList.add('product',i<6?'crunch':i<9||i===22?'sip':i<17?'sauce':'side')
 
 cards[i].thumb=miniature(photo,'food-'+i)
 // Hit-test the stationary layer wrapper, independent of the moving image.
 const target=groups.get(photo)
 const r=target.getBBox()
 const area=document.createElementNS(ns,'rect')
 for(const attr of ['x','y','width','height'])area.setAttribute(attr,r[attr])
 area.setAttribute('fill','transparent')
 target.prepend(area)
 target.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')motion.classList.add('lift')})
 target.addEventListener('pointerleave',()=>motion.classList.remove('lift'))
})
for(const i of [6,154,172]){
 if(!groups.has(layers[i]))groups.set(layers[i],wrap(layers[i]))
 wrap(layers[i]).classList.add(i===172?'mascot':i===154?'next':'down')
}
matchMedia('(width < 960px)').addEventListener('change',layout)



if(!groups.has(layers[162]))groups.set(layers[162],wrap(layers[162]));dialog.querySelector('.brand').append(miniature(layers[162],'cart-logo'))
dialog.addEventListener('close',()=>badge.focus({preventScroll:true}))

// Keep responsive transforms and hover effects on their own SVG groups.
// Observe a stationary wrapper so all parts of a card enter together.
function revealSection(nodes, positions){
 if(!nodes.length || !('IntersectionObserver' in window) ||
    matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const pieces=nodes.map(node=>wrap(positions.get(node)||node))
 const target=wrap(pieces[0])
 pieces.forEach(piece=>piece.classList.add('reveal'))
 const observer=new IntersectionObserver(entries=>{
   if(!entries.some(entry=>entry.isIntersecting))return
   pieces.forEach(piece=>piece.classList.add('is-in'))
   observer.disconnect()
 },{threshold:.15})
 observer.observe(target)
}
cards.forEach(card=>revealSection(card.nodes,groups))
for(const id of [9,45,46,47,118,125,151,152,153,170,171,172]){
 revealSection([layers[id]],groups)
}
