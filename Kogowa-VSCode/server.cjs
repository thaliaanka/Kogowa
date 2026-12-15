const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const {DatabaseSync}=require('node:sqlite')
const {randomBytes}=require('node:crypto')
const port=Number(process.env.PORT||4714)
const db=new DatabaseSync(process.env.KOGOWA_DB||path.join(__dirname,'kogowa.sqlite'))
db.exec('CREATE TABLE IF NOT EXISTS orders (session TEXT PRIMARY KEY, contents TEXT NOT NULL, updated INTEGER NOT NULL)')
const get=db.prepare('SELECT contents FROM orders WHERE session=?')
const save=db.prepare('INSERT OR REPLACE INTO orders VALUES(?,?,?)')
const files={'/':'index.html','/index.html':'index.html','/menu.js':'menu.js','/menu.css':'menu.css','/custom.js':'custom.js'}
const types={html:'text/html',js:'text/javascript',css:'text/css',svg:'image/svg+xml'}
// Inline both SVGs so the scripts can address the individual design layers.
const page=fs.readFileSync(path.join(__dirname,'index.html'),'utf8')
 .replace(/<!-- (menu|custom)\.svg -->/g,(_,name)=>fs.readFileSync(path.join(__dirname,name+'.svg'),'utf8'))
http.createServer(async(req,res)=>{
 const finish=(status,value)=>{res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(value))}
 if(!['localhost:'+port,'127.0.0.1:'+port].includes(req.headers.host))return finish(403,{})
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Cache-Control','no-cache')
 if(req.url==='/api/cart'){
  res.setHeader('Cache-Control','no-store')
  if(req.headers.origin&&req.headers.origin!=='http://'+req.headers.host)return finish(403,{})
  let id=(req.headers.cookie||'').match(/(?:^|; *)kogowa=([a-f0-9]{64})(?:;|$)/)?.[1]
  if(!id){id=randomBytes(32).toString('hex');res.setHeader('Set-Cookie','kogowa='+id+'; HttpOnly; SameSite=Strict; Max-Age=2592000; Path=/')}
  if(req.method==='GET')return finish(200,JSON.parse(get.get(id)?.contents||'null'))
  if(req.method!=='PUT'||req.headers['content-type']!=='application/json')return finish(405,{})
  try{
   let body='';req.setEncoding('utf8')
   for await(const chunk of req){body+=chunk;if(body.length>48000)return finish(413,{})}
   const data=JSON.parse(body)
   if(!Array.isArray(data)||data.length>180||!data.every(row=>Array.isArray(row)&&row.length===2&&typeof row[0]==='string'&&row[0].length<=220&&Number.isInteger(row[1])&&row[1]>0&&row[1]<=999))return finish(400,{})
   save.run(id,JSON.stringify(data),Date.now());return finish(200,{saved:true})
  }catch{return finish(400,{})}
 }
 if(req.method!=='GET'||!Object.hasOwn(files,req.url))return finish(404,{})
 const name=files[req.url]
 res.writeHead(200,{'Content-Type':types[name.split('.').pop()]+'; charset=utf-8'})
 if(name==='index.html')return res.end(page)
 fs.createReadStream(path.join(__dirname,name)).pipe(res)
}).listen(port,'127.0.0.1',()=>console.log('Kogowa running on http://127.0.0.1:'+port))

