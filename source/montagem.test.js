import {test} from 'node:test'
import assert from 'node:assert/strict'
import {montar,linhas,grupos} from './montagem.js'
const produtos=[{kind:'copo'},{kind:'tigela'},{kind:'pizza'}]
test('configura cada unidade de forma independente, sem personalizar pizza',()=>{
 const m=montar(produtos,[2,1,1])
 m[0][0].ids.push('kiwi','ball')
 m[0][0].colher=true
 m[0][1].ids.push('caldaMorango')
 m[1][0].ids.push('mm')
 assert.equal(linhas(produtos[0],m[0]),'  Unidade 1: Kiwi, Ball Mega · Com colher\n  Unidade 2: Cobertura de morango · Sem colher\n')
 assert.equal(linhas(produtos[1],m[1]),'  M&M\n')
 assert.equal(m[2].length,0)
 assert.equal(linhas(produtos[2],m[2]),'')
})
test('guarda escolhas válidas e descarta itens removidos e dados desconhecidos',()=>{
 let m=montar(produtos,[2,1,1],[[{ids:['kiwi','kiwi','x'],colher:true}],[{ids:7,colher:true}]])
 assert.deepEqual(m[0][0],{ids:['kiwi'],colher:true})
 assert.deepEqual(m[1][0],{ids:[],colher:false})
 m=montar(produtos,[0,1,0],m)
 assert.deepEqual(m[0],[])
 assert.deepEqual(montar(produtos,[1,0,0],m)[0][0],{ids:[],colher:false})
})
test('permite escolher todas as opções ou nenhuma',()=>{
 const ids=grupos.flatMap(([,itens])=>itens.map(([id])=>id))
 const m=montar(produtos,[2,0,0],[[{ids}]])
 assert.deepEqual(m[0][0].ids,ids)
 assert.match(linhas(produtos[0],m[0]),/Sem acompanhamentos/)
})
import {valorExtra,adicionais} from './montagem.js'
test('preços por unidade e coberturas gratuitas',()=>{
 const unit=(...ids)=>({ids,colher:true})
 assert.equal(adicionais(unit('kiwi','morango')),900)
 assert.equal(adicionais(unit('banana','mm','ball')),600)
 assert.equal(adicionais(unit('pacoca','castanha','amendoim','chocobol','leite')),500)
 assert.equal(adicionais(unit('chocolate','brigadeiro','caldaLeite','caldaMorango')),0)
 assert.equal(valorExtra([unit('kiwi','mm'),unit('ball','banana','chocolate')]),1050)
 assert.equal(valorExtra([]),0)
})
