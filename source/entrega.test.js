import {test} from 'node:test'
import assert from 'node:assert/strict'
import {lerPonto,faixa,estimar,distancia,valorFrete,localValido} from './entrega.js'
test('limites de 2, 4 e 6 km são inclusivos e não arredondam a faixa',()=>{
 for(const [m,taxa] of [[0,0],[1999,0],[2000,0],[2000.1,700],[4000,700],[4000.1,900],[6000,900],[6000.1,null]]){
  assert.equal(faixa(m).taxa,taxa)
 }
 assert.deepEqual([0,700,900,null].map(valorFrete),['Grátis','R$ 7,00','R$ 9,00','Sob consulta'])
 assert.throws(()=>faixa(NaN))
})
test('validação de coordenadas e distâncias em linha reta',()=>{
 const origem=lerPonto('0, 0')
 assert.equal(distancia(origem,origem),0)
 for(const [graus,taxa] of [[0.01,0],[0.03,700],[0.05,900],[0.08,null]]){
  const p={latitude:graus,longitude:0}
  assert.equal(estimar(origem,p).taxa,taxa)
  assert.ok(Math.abs(distancia(origem,p)-graus*111195)<1)
 }
 assert.deepEqual(lerPonto('-5.125, -42.75'),{latitude:-5.125,longitude:-42.75})
 for(const invalido of ['','-91,0','0,181','1,','5','x,y','rua 2, 10'])assert.equal(lerPonto(invalido),null)
 assert.equal(localValido(null),false)
 assert.throws(()=>distancia(origem,null))
 assert.equal(estimar(origem,{latitude:0.018,longitude:0,accuracy:25}).limite,true)
})
import {ofertaEntrega,freteDoPedido} from './entrega.js'
test('o incentivo acompanha o subtotal e respeita o limite de distância',()=>{
 const regra={minimo:3990,ateKm:4}
 const ponto={metros:3210,taxa:700,limite:false}
 assert.equal(ofertaEntrega(2700,ponto,regra).falta,1290)
 assert.equal(ofertaEntrega(3990,ponto,regra).falta,0)
 assert.equal(ofertaEntrega(3990,null,regra).aplicada,false)
 assert.equal(freteDoPedido(3990,null,regra),null)
 assert.equal(freteDoPedido(3990,ponto,regra).taxa,0)
 assert.equal(freteDoPedido(3989,ponto,regra).taxa,700)
 assert.equal(freteDoPedido(5000,{...ponto,metros:4000},regra).taxa,0)
 assert.equal(freteDoPedido(5000,{...ponto,metros:4000.1},regra).taxa,700)
 assert.equal(freteDoPedido(5000,{...ponto,limite:true},regra).taxa,700)
 assert.equal(freteDoPedido(5000,ponto,null).taxa,700)
 assert.equal(ofertaEntrega(1000,{metros:1000,taxa:0},regra),null)
 assert.equal(ofertaEntrega(5000,{metros:7000,taxa:null},regra),null)
 assert.equal(ofertaEntrega(5000,{metros:5000,taxa:900},regra),null)
})
