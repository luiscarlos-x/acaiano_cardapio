import {heading} from './letters-e3499aaf220e.js'
import {calcular,centavos} from './calculo-28f17a80c141.js'
const $=s=>document.querySelector(s)
const price=n=>(n/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})
const products=Object.entries(window.ACAIANO.precos), example=products.map(([key])=>key==='copo500'?2:0)
let qty=[...example],mode='pass',provider=''
$('h1').innerHTML=heading('SIMULADOR DE FRETE')
$('#items').innerHTML=products.map(([key,unit],i)=>{
 const [,kind,volume]=key.match(/^([a-z]+)(\d+)$/)
 const name=kind==='pizza'?'Pizza de açaí':kind==='copo'?'Copo':'Tigela'
 const label=kind==='pizza'?name+' 3 litros':name+' '+volume+' ml'
 return '<div class="product"><img src="./assets/'+kind+'-'+volume+'ml.webp" alt=""><div><strong>'+label+'</strong><small>'+price(unit)+'</small></div><div class="step"><button data-id="'+i+'" data-d="-1" aria-label="Diminuir '+label+'">−</button><output id="q'+i+'"></output><button data-id="'+i+'" data-d="1" aria-label="Aumentar '+label+'">+</button></div></div>'
}).join('')
const row=(left,right,cls='')=>'<div class="row '+cls+'"><span>'+left+'</span><b>'+right+'</b></div>'
function update(){
 const subtotal=qty.reduce((acc,n,i)=>acc+n*products[i][1],0)
 qty.forEach((n,i)=>$('#q'+i).textContent=n)
 document.querySelectorAll('[data-id]').forEach(b=>b.disabled=Number(b.dataset.d)===1?qty[b.dataset.id]>=99:!qty[b.dataset.id])
 document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode))
 $('#limit').hidden=mode!=='split'
 const rates=[['nine','99 • Entrega'],['uber','Uber Direct']].map(([id,name])=>[id,name,centavos($('#'+id).value)])
 const active=rates.filter(([id])=>$('#'+id).value.trim())
 const entered=active.filter(([, ,n])=>n!==null&&n>0)
 const invalid=active.length!==entered.length
 const choices=active.length?entered:[['demo','Exemplo fictício',1000]]
 const choice=choices.find(([id])=>id===provider)||choices[0]
 provider=choice?.[0]||''
 $('#quotes').innerHTML=choices.map(([id,name,n])=>'<button data-idrate="'+id+'" aria-pressed="'+(id===provider)+'">'+name+' · '+price(n)+'</button>').join('')+
 (invalid?'<small>Informe cotações positivas, como 9,50.</small>':'')+(active.length?'':'<small>Sem consulta automática aos aplicativos.</small>')
 const min=centavos($('#minimum').value),cap=centavos($('#cap').value)
 const incomplete=mode==='split'&&(min===null||cap===null)
 $('#rule').textContent=mode==='pass'?'O cliente paga o valor integral da corrida.':mode==='free'?'O cliente recebe frete grátis. A loja paga a corrida inteira.':incomplete?'Informe o mínimo e o limite do desconto.':subtotal<min?'Faltam '+price(min-subtotal)+' em produtos para ativar o desconto.':'A loja cobre até '+price(cap)+' do frete. O cliente paga apenas a diferença.'
 const output=$('#results'),profit=$('#profit')
 profit.textContent=''
 if(!subtotal||!choice||invalid||incomplete){
  output.textContent=!subtotal?'Adicione um item para simular.':'Confira os valores informados.'
  return
 }
 const fee=choice[2]
 const {loja,frete,total,liquido}=calcular(subtotal,fee,mode,min,cap)
 output.innerHTML=row('Produtos',price(subtotal))+row('Corrida',price(fee))+(loja?row('Desconto no frete','− '+price(loja)):'')+row('Frete do cliente',frete?price(frete):'Grátis')+row('Cliente paga',price(total),'total')+row('Loja cobre',price(loja),'covered')
 const value=$('#cost').value
 const cost=centavos(value)
 profit.textContent=value.trim()?(cost===null?'Informe um custo válido.':'Após os custos e o frete, restam '+price(liquido-cost)+' para cobrir despesas fixas e remunerar a loja.'):price(liquido)+' após pagar a corrida, antes dos demais custos.'
 profit.classList.toggle('negative',cost!==null&&cost>liquido)
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b)return
 const {id,d,idrate,mode:newMode}=b.dataset
 if(id!==undefined)qty[id]=Math.min(99,Math.max(0,qty[id]+Number(d)))
 if(newMode)mode=newMode
 if(idrate)provider=idrate
 if(b.id==='reset'){
  qty=[...example];mode='pass';provider=''
  document.querySelectorAll('input').forEach(el=>el.value=el.defaultValue)
 }
 update()
 if(idrate)document.querySelector('[data-idrate="'+idrate+'"]')?.focus({preventScroll:true})
})
document.addEventListener('input',update)
update()
