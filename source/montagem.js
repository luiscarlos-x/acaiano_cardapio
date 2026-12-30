// Preços em centavos. A última coluna identifica a foto na grade de ingredientes.
export const grupos = [
  ['Frutas', [
    ['kiwi', 'Kiwi', 450, 0], ['morango', 'Morango', 450, 1], ['banana', 'Banana', 200, 2]
  ]],
  ['Doces e crocantes', [
    ['mm', 'M&M', 200, 3], ['chocobol', 'Chocobol', 100, 4], ['ball', 'Ball Mega', 200, 16],
    ['castanha', 'Castanha', 100, 18], ['pacoca', 'Paçoca de amendoim', 100, 6],
    ['amendoim', 'Granulado de amendoim', 100, 7], ['leite', 'Leite condensado', 100, 11]
  ]],
  ['Coberturas', [
    ['chocolate', 'Cobertura de chocolate', 0, 8], ['brigadeiro', 'Cobertura de brigadeiro', 0, 9],
    ['caldaMorango', 'Cobertura de morango', 0, 10], ['caldaLeite', 'Cobertura de leite condensado', 0, 12]
  ]]
]
const opcoes = new Map(grupos.flatMap(([,itens])=>itens.map(([id,nome,preco])=>[id,{nome,preco}])))
export const personalizavel = produto => ['copo','tigela'].includes(produto.kind)
export function montar(produtos, quantidades, anteriores = []) {
  return produtos.map((p,i)=>Array.from({length:personalizavel(p)?quantidades[i]:0},(_,j)=>{
    const anterior=anteriores?.[i]?.[j]
    const ids=Array.isArray(anterior?.ids)?anterior.ids:[]
    return {ids:[...new Set(ids.filter(id=>opcoes.has(id)))],colher:p.kind==='copo'&&anterior?.colher===true}
  }))
}
export const adicionais = item => item.ids.reduce((s,id)=>s+opcoes.get(id).preco,0)
export const valorExtra = unidades => unidades.reduce((s,u)=>s+adicionais(u),0)
export function descrever(p,item){
  if(!personalizavel(p))return ''
  const lista=item.ids.map(id=>opcoes.get(id).nome).join(', ')||'Sem acompanhamentos'
  return lista+(p.kind==='copo'?' · '+(item.colher?'Com colher':'Sem colher'):'')
}
export function linhas(p,unidades,moeda){
  if(!personalizavel(p))return ''
  return unidades.map((u,j)=>'  '+(unidades.length>1?'Unidade '+(j+1)+': ':'')+(moeda&&adicionais(u)?'Adicionais (+'+moeda(adicionais(u))+'): ':'')+descrever(p,u)+'\n').join('')
}
