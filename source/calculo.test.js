import assert from 'node:assert/strict'
import { test } from 'node:test'
import { centavos, calcular } from './calculo.js'

test('valores em reais',()=>{
 for(const [s,cents] of [[' 10,00 ',1000],['0,7',70],['0.09',9],['1.009',null],['-1',null],['1e2',null],['',null],['0',0]]){
  assert.equal(centavos(s),cents)
 }
})
test('dois copos de 500 ml, corrida de R$ 10',()=>{
 for(const [mode,expected] of [['pass',5198],['split',4598],['free',4198]]){
  const r=calcular(4198,1000,mode,4000,600)
  assert.equal(r.total,expected)
  assert.equal(r.liquido,expected-1000)
 }
})
test('mínimo inclusivo, limite do desconto e custo abaixo do teto',()=>{
 assert.equal(calcular(3999,1000,'split',4000,600).frete,1000)
 assert.equal(calcular(4000,1000,'split',4000,600).frete,400)
 assert.equal(calcular(4000,500,'split',4000,600).loja,500)
 assert.equal(calcular(4000,500,'split',4000,600).frete,0)
})
test('a loja e o cliente sempre cobrem o valor da entrega',()=>{
 for(const mode of ['pass','split','free']) for (const subtotal of [1699,2099,3398,4000,4198,7896]) for(let fee=1;fee<5000;fee+=5){
  const r=calcular(subtotal,fee,mode,4000,600)
  assert.ok(r.frete>=0 && r.loja>=0)
  assert.equal(r.frete+r.loja,fee)
  assert.equal(r.total-fee,r.liquido)
 }
})
