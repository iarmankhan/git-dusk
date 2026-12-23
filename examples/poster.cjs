const { createCanvas, GlobalFonts }=require('@napi-rs/canvas'),fs=require('fs');
for(const [family,size,alias] of [['space-grotesk',700,'Grotesk'],['space-grotesk',500,'Medium'],['ibm-plex-mono',500,'Mono']])GlobalFonts.registerFromPath('node_modules/@fontsource/'+family+'/files/'+family+'-latin-'+size+'-normal.woff',alias)
const {execFileSync}=require('node:child_process')
const path=require('node:path')
const rows=require('./weeks.json')
const cv=createCanvas(1664,2112),c=cv.getContext('2d')
c.fillStyle='#100f20';c.fillRect(0,0,1664,2112)
function type(str,x,y,size,face='Grotesk',color='#fff8e9',align='left'){
 c.font=size+'px '+face;c.fillStyle=color;c.textAlign=align;c.fillText(str,x,y)
}
type('Git Dusk',62,114,106)
type('52 WEEKS OF GIT HISTORY',1600,66,34,'Mono','#ffad8a','right')
type('22 DEC 2025  —  20 DEC 2026',1600,119,30,'Mono','#c3bbdc','right')
type('One tower per week. Heights scale to each project’s busiest week.',66,183,42,'Medium')

for(const [i,row] of rows.entries()){
 const y=218+610*i
 const name=row.repo.split('/')[1]
 const img=createCanvas(416,136),ctx=img.getContext('2d'),pixels=ctx.createImageData(416,136)
 const dir=path.resolve(process.argv[2],name)
 const input=execFileSync('git',['-C',dir,'log','--format=%ct',row.revision])
 const render=(...args)=>execFileSync('../dusk',['1797811200',...args],{input})
 if(render('--counts').toString().trim()!==row.counts.join(',')){
   throw Error('History mismatch for '+row.repo)
 }
 const palette=row.palette==='default'?[]:[row.palette]
 const data=render('--ppm',...palette).subarray(15)
 for(let p=0;p<416*136;p++){for(let j=0;j<3;j++)pixels.data[p*4+j]=data[p*3+j];pixels.data[p*4+3]=255}
 ctx.putImageData(pixels,0,0)
 c.imageSmoothingEnabled=false
 c.drawImage(img,0,y+66,1664,544)
 type(['React','Bun','OpenCode'][i],64,y+46,50,'Grotesk',['#8befdb','#ffbc80','#fc92ba'][i])
 type(row.counts.reduce((a,b)=>a+b).toLocaleString('en-US')+' commits    /    Peak week  '+Math.max(...row.counts).toLocaleString('en-US'),1600,y+43,34,'Mono','#fff8e9','right')
}
type('Built in Blood',64,2091,33,'Medium','#ffad8a')
type('github.com/iarmankhan/git-dusk',1600,2091,32,'Mono','#fff8e9','right')
fs.writeFileSync('git-dusk.png',cv.toBuffer('image/png'))
