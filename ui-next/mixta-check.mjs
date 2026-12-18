import {chromium} from "playwright-core"
import assert from "node:assert/strict"
import fs from "node:fs"
import {project,initial} from "./proyeccion.mjs"
import {agreements,blend,stats} from "./mixta.mjs"
const eq=(x,y)=>assert(Math.abs(x-y)<.005,x+" vs "+y)
assert.throws(()=>project({...initial,subsidy:10},"debt",blend))
assert.throws(()=>agreements({...blend,interval:0}))
assert.throws(()=>agreements({...blend,clients:30,maximum:20}))
for(const mode of ["debt","equity"]){
 const plain=project(initial,mode)
 const none=project(initial,mode,{...blend,until:0,limit:0,term:0})
 eq(none.end.cash,plain.end.cash)
 eq(none.end.cumulative,plain.end.cumulative)
 for(const mix of [blend,{...blend,coverage:30,term:3,limit:2,until:5},{...blend,clients:0,maximum:0,reserve:0,budget:0},{...blend,fee:0,service:1500000}]){
 const r=project(initial,mode,mix)
 let fund=mix.reserve,grant=mix.budget,active=0
 for(const t of r.months){
 eq(t.covered,t.month<=mix.limit?Math.min(fund,t.bad*mix.coverage/100):0)
 eq(t.support,t.month<=mix.term?Math.min(grant,t.count*mix.grant):0)
 eq(t.uncovered+t.covered,t.bad)
 fund-=t.covered;grant-=t.support
 eq(t.reserve,fund);eq(t.remaining,grant)
 eq(t.b2b,t.active*mix.fee)
 eq(t.setup,Math.max(0,t.active-active)*mix.setup);active=t.active
 if(t.month>mix.until)eq(t.active,0)
 eq(t.result,t.recurring+t.covered+t.support-t.provision)
 eq(t.cash,t.opening+t.collected+t.interest+t.covered+t.support+t.b2b-t.setup-t.service-t.operations-t.disbursed-t.fixed-t.provision-t.paidInterest-t.principalBack-t.dividend)
 }
 }
}
const run=project(initial,"debt",blend),s=stats(run)
assert.equal(s.depletion,12);assert.equal(s.grantEnd,10)
assert(s.year>0&&stats(project(initial,"debt",{...blend,until:0})).year<0)
console.log("Fondos, contratos, caja y pérdidas OK")
const browser=await chromium.launch({channel:"chrome"})
try{
 const p=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:"reduce",locale:"es-CO"})
 const errors=[]
 p.on("pageerror",e=>{console.log(e.message);errors.push(e.message)})
 p.setDefaultTimeout(3500)
 await p.context().setOffline(true)
 const load=s=>p.goto(new URL("dist/"+s+".html",import.meta.url).href)
 const click=name=>p.getByRole("button",{name,exact:true}).first().click()
 const shot=async s=>{
 await p.evaluate(()=>window.scrollTo(0,0))
 for(const width of [320,390,820,1050,1440]){
 await p.setViewportSize({width,height:1000})
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),s+width)
 if([390,1440].includes(width)){
 await p.waitForTimeout(220)
 await p.screenshot({path:"dist/v12-"+s+(width===390?"-movil":"")+".png"})
 }
 }
 }
 await load("Mixta")
 await p.getByRole("heading",{name:"Financiación mixta"}).waitFor()
 await shot("balance")
 const wait=p.waitForEvent("download")
 await click("Exportar CSV")
 const dl=await wait
 await dl.saveAs("dist/Flujos-V12.csv")
 const data=fs.readFileSync("dist/Flujos-V12.csv","utf8").replaceAll('"',"").split("\r\n").map(r=>r.split(";"))
 for(const [j,mode] of ["equity","debt"].entries()){
 const test=project(initial,mode,blend)
 for(const r of test.months){
 const line=data[j*36+r.month]
 assert.equal(line.length,data[0].length)
 for(const [key,field] of [["Caja final","cash"],["Fondo sin usar","reserve"],["Facturación B2B","b2b"],["Pérdida cubierta","covered"],["Resultado recurrente antes de provisión","recurring"]])eq(+line[data[0].indexOf(key)],Math.round(r[field]))
 }}
 await click("Primera pérdida")
 await shot("fondo")
 await p.getByLabel("Fondo inicial",{exact:true}).press("Home")
 await p.getByText("Saldo sin usar al cierre · $0.",{exact:false}).waitFor()
 await click("Aliados")
 await shot("aliados")
 await click("Ingresos B2B")
 await shot("b2b")
 await p.getByLabel("Meses con contratos",{exact:true}).press("Home")
 await click("Resistencia")
 await shot("resistencia")
 await click("Restablecer")
 await click("Participación")
 await click("Comparar aportes")
 await p.getByRole("switch").filter({hasText:"Financiación mixta"}).waitFor()
 assert.equal(await p.getByRole("switch").getAttribute("aria-checked"),"true")
 await shot("inversion")
 await click("Editar convenios")
 await click("Editar la proyección")
 await p.getByRole("switch").click()
 await click("Con aliado")
 await p.getByRole("switch").click()
 await p.getByRole("heading",{name:"Crecimiento a 36 meses"}).waitFor()
 await load("Inversionistas")
 assert.equal(await p.getByRole("switch").getAttribute("aria-checked"),"true")
 await p.getByText("Convenios hipotéticos").waitFor()
 assert.deepEqual(errors,[])
 console.log("V12 OK")
}finally{await browser.close()}
