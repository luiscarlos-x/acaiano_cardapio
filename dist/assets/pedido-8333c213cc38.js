import {valorFrete} from './entrega-dcfcbe92b18a.js'
import {grupos, adicionais, personalizavel} from './montagem-22df14bde960.js'

const opcoes = new Map(grupos.flatMap(([,lista])=>lista.map(([id,nome,preco])=>[id,{nome,preco}])))
const reais = valor => (valor/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'}).replace(/\u00a0/g,' ')
const texto = valor => String(valor||'').trim().replace(/\r\n?/g,'\n')
const descricao = valor => texto(valor).replace(/\n/g,'\n  ')

export function resumoPedido(produtos,quantidades,montagens,cliente,estimativa=null){
 const blocos=['Olá, Açaíano! Gostaria de pedir para entrega.']
 let base=0, extras=0
 for(const [i,p] of produtos.entries()){
  const qtd=quantidades[i]
  if(!qtd)continue
  base+=qtd*p.price
  const grupo=['*'+qtd+' × '+p.name+'*']
  if(!personalizavel(p)){
   grupo.push('Acompanhamentos inclusos',qtd+' × '+reais(p.price)+' = '+reais(qtd*p.price))
  }else{
   grupo.push('Base por unidade: '+reais(p.price))
   // Agrupar apenas unidades com escolhas idênticas e consecutivas.
   const partes=[]
   for(const u of montagens[i]){
    const chave=JSON.stringify([[...u.ids].sort(),u.colher])
    if(partes.at(-1)?.chave===chave)partes.at(-1).n++
    else partes.push({chave,u,n:1})
   }
   let inicio=1
   for(const {u,n} of partes){
    const op=u.ids.map(id=>opcoes.get(id))
    const pagos=op.filter(x=>x.preco).map(x=>x.nome+' ('+reais(x.preco)+')')
    const gratis=op.filter(x=>!x.preco).map(x=>x.nome.replace(/^Cobertura de /,''))
    const ad=adicionais(u)
    extras+=ad*n
    if(qtd>1)grupo.push(n>1?'*Unidades '+inicio+' a '+(inicio+n-1)+'*':'*Unidade '+inicio+'*')
    grupo.push('• Adicionais: '+(pagos.join(', ')||'nenhum'))
    grupo.push('• Coberturas grátis: '+(gratis.join(', ')||'nenhuma'))
    if(p.kind==='copo')grupo.push('• Colher: '+(u.colher?'sim':'não'))
    grupo.push(n>1?n+' × '+reais(p.price+ad)+' = '+reais(n*(p.price+ad)):'Valor: '+reais(p.price+ad))
    inicio+=n
   }
  }
  blocos.push(grupo.join('\n'))
 }
 blocos.push(['*Valores*','Produtos: '+reais(base),'Adicionais: '+reais(extras),'*Subtotal: '+reais(base+extras)+'*',estimativa?'Frete estimado: '+valorFrete(estimativa.taxa)+(estimativa.promocional?' por promoção':'')+' (≈ '+estimativa.km+' km em linha reta)'+(estimativa.limite?' · conferir faixa':''):'Frete a confirmar conforme a distância'].join('\n'))
 const entrega=['*Entrega*','Nome: '+descricao(cliente.name),'Endereço: '+descricao(cliente.address)]
 if(texto(cliente.notes))entrega.push('Observações: '+descricao(cliente.notes))
 blocos.push(entrega.join('\n'),'Podem conferir a distância e me informar o frete, o total e o prazo de entrega?')
 return blocos.join('\n\n')
}

export function linkWhatsApp(numero,mensagem){
 if(!/^55\d{10,11}$/.test(numero))throw new Error('Número de WhatsApp inválido')
 return 'https://wa.me/'+numero+'?text='+encodeURIComponent(mensagem)
}
