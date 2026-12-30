// Todos os valores monetários são inteiros em centavos.
export function centavos(raw){
 const s=raw.trim().replace(',','.')
 if(!/^\d{1,5}(\.\d{0,2})?$/.test(s))return null
 const [whole,fraction='']=s.split('.')
 return Number(whole)*100+Number(fraction.padEnd(2,'0'))
}
export function calcular(produtos,corrida,modo,minimo,teto){
 const loja=modo==='free'?corrida:modo==='split'&&produtos>=minimo?Math.min(corrida,teto):0
 const frete=corrida-loja
 return {loja,frete,total:produtos+frete,liquido:produtos-loja}
}
