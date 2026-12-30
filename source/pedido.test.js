import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {resumoPedido,linkWhatsApp} from './pedido.js'
import {montar} from './montagem.js'
const dados={window:{}}
runInNewContext(readFileSync(new URL('./public/config.js',import.meta.url),'utf8'),dados)
const whatsapp='5500000000000'
const {precos}=dados.window.ACAIANO
const produtos=[{name:'Copo de 330 ml',kind:'copo',price:precos.copo330},{name:'Tigela de 500 ml',kind:'tigela',price:precos.tigela500},{name:'Pizza de açaí de 3 litros',kind:'pizza',price:precos.pizza3000}]
const teste={name:'TESTE — não preparar',address:'Endereço fictício, nº 10 #2',notes:'Sem envio. Teste de A&B + 100%.'}
test('link para o WhatsApp informado preserva a mensagem inteira e caracteres especiais',()=>{
 const qtd=[2,1,1],montagens=montar(produtos,qtd)
 montagens[0][0]={ids:['morango','mm','brigadeiro'],colher:true}
 montagens[0][1]={ids:['banana','caldaLeite'],colher:false}
 montagens[1][0]={ids:['ball','kiwi','chocolate'],colher:false}
 const msg=resumoPedido(produtos,qtd,montagens,teste)
 const url=new URL(linkWhatsApp(whatsapp,msg))
 assert.equal(url.origin+url.pathname,'https://wa.me/5500000000000')
 assert.deepEqual([...url.searchParams],[['text',msg]])
 for(const parte of ['M&M (R$ 2,00)','Coberturas grátis: brigadeiro','Unidade 1','Unidade 2','Colher: sim','Colher: não','Valor: R$ 23,49','Valor: R$ 18,99','Valor: R$ 30,49','R$ 64,90','Adicionais: R$ 15,00','Subtotal: R$ 137,87',teste.address,teste.notes])assert.ok(msg.includes(parte),parte)
 assert.equal(msg.match(/Colher:/g).length,2)
})
test('pizza sem extras, sem colher e sem observações vazias',()=>{
 const msg=resumoPedido(produtos,[0,0,2],[[],[],[]],{...teste,notes:''})
 assert.match(msg,/Subtotal: R\$ 129,80/)
 assert.doesNotMatch(msg,/Colher:|Observações:|Coberturas grátis/)
})
test('unidades iguais, calda gratuita e leite condensado pago',()=>{
 const qtd=[2,0,0],m=montar(produtos,qtd)
 for(const u of m[0])u.ids=['caldaLeite','leite']
 const msg=resumoPedido(produtos,qtd,m,teste)
 assert.match(msg,/Unidades 1 a 2/)
 assert.match(msg,/2 × R\$ 17,99 = R\$ 35,98/)
 assert.match(msg,/Coberturas grátis: leite condensado/)
 assert.match(msg,/Adicionais: R\$ 2,00/)
})
test('subtotal sem taxa antecipada e confirmação do total por WhatsApp',()=>{
 const qtd=[1,0,0]
 const mensagem=resumoPedido(produtos,qtd,montar(produtos,qtd),teste)
 assert.ok(mensagem.includes('*Subtotal: R$ 16,99*'))
 assert.ok(mensagem.includes('Frete a confirmar conforme a distância'))
 assert.ok(mensagem.includes('o frete, o total e o prazo de entrega?'))
 assert.doesNotMatch(mensagem,/\bTotal:|R\$ (5|7|9),00|Frete grátis/i)
})
import {estimar} from './entrega.js'
test('a estimativa usa o ponto da loja e preserva o subtotal e a privacidade',()=>{
 const origem={latitude:1.25,longitude:2.675}
 for(const [delta,esperado] of [[0,'Grátis'],[0.03,'R$ 7,00'],[0.05,'R$ 9,00'],[0.08,'Sob consulta']]){
  const ponto={latitude:origem.latitude+delta,longitude:origem.longitude}
  const estimativa=estimar(origem,ponto)
  const msg=resumoPedido(produtos,[0,0,1],[[],[],[]],teste,estimativa)
  assert.ok(msg.includes('Frete estimado: '+esperado))
  assert.ok(msg.includes('*Subtotal: R$ 64,90*'))
  assert.ok(!msg.includes(String(ponto.longitude))&&!msg.includes(String(ponto.latitude)))
  assert.doesNotMatch(msg,/\bTotal: R\$/)
 }
})
import {freteDoPedido} from './entrega.js'
test('o benefício aparece no WhatsApp só com distância e subtotal válidos',()=>{
 const origem={latitude:1.25,longitude:2.675}
 const base=estimar(origem,{latitude:origem.latitude+0.03,longitude:origem.longitude})
 const pedido=frete=>resumoPedido(produtos,[0,0,1],[[],[],[]],teste,frete)
 const regra=dados.window.ACAIANO.freteGratis
 const frete=freteDoPedido(precos.pizza3000,base,regra)
 const msg=pedido(frete)
 assert.match(msg,/Frete estimado: Grátis por promoção/)
 assert.match(msg,/Subtotal: R\$ 64,90/)
 assert.equal(new URL(linkWhatsApp(whatsapp,msg)).searchParams.get('text'),msg)
 assert.doesNotMatch(pedido(null),/por promoção/)
 assert.doesNotMatch(pedido(freteDoPedido(6490,{...base,metros:5000},regra)),/por promoção/)
 assert.equal(base.taxa,700)
})
