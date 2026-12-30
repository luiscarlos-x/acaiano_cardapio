// Distância em linha reta, com limites inclusivos. Tarifas em centavos.
export const faixasEntrega=[
 {ate:2000,nome:'Até 2 km',taxa:0},
 {ate:4000,nome:'Acima de 2 até 4 km',taxa:700},
 {ate:6000,nome:'Acima de 4 até 6 km',taxa:900},
 {ate:Infinity,nome:'Acima de 6 km',taxa:null}
]
export function faixa(metros){
 if(!Number.isFinite(metros)||metros<0)throw new RangeError('Distância inválida')
 return faixasEntrega.find(f=>metros<=f.ate)
}
export function localValido(ponto){
 return Number.isFinite(ponto?.latitude)&&Math.abs(ponto.latitude)<=90&&
        Number.isFinite(ponto?.longitude)&&Math.abs(ponto.longitude)<=180
}
export function distancia(a,b){
 if(!localValido(a)||!localValido(b))throw new RangeError('Coordenadas inválidas')
 const rad=Math.PI/180
 const h=Math.sin((b.latitude-a.latitude)*rad/2)**2+
   Math.cos(a.latitude*rad)*Math.cos(b.latitude*rad)*Math.sin((b.longitude-a.longitude)*rad/2)**2
 return 12742000*Math.asin(Math.min(1,Math.sqrt(h)))
}
export function estimar(origem,destino){
 const metros=distancia(origem,destino)
 const regra=faixa(metros)
 const precisao=Number.isFinite(destino.accuracy)?Math.max(0,destino.accuracy):0
 const limite=faixa(Math.max(0,metros-precisao))!==faixa(metros+precisao)
 const km=(metros/1000).toLocaleString('pt-BR',{maximumFractionDigits:2})
 return {metros,km,limite,taxa:regra.taxa,nome:regra.nome}
}
export function valorFrete(taxa){
 return taxa===null?'Sob consulta':taxa===0?'Grátis':(taxa/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'}).replace(/\u00a0/g,' ')
}
export function lerPonto(texto){
 const valor=texto.trim()
 const coords=valor.match(/^([+-]?\d{1,3}(?:\.\d+)?)\s*[,;]\s*([+-]?\d{1,3}(?:\.\d+)?)$/)
 if(!coords)return null
 const ponto={latitude:Number(coords[1]),longitude:Number(coords[2])}
 return localValido(ponto)?ponto:null
}

// O mínimo considera somente a mercadoria e os adicionais, em centavos.
export function ofertaEntrega(subtotal,estimativa,promocao){
 if(!promocao||!Number.isInteger(promocao.minimo)||promocao.minimo<=0||
    !Number.isFinite(promocao.ateKm)||promocao.ateKm<=2||promocao.ateKm>6||subtotal<=0)return null
 const limite=promocao.ateKm*1000
 if(estimativa&&(estimativa.taxa===null||estimativa.taxa===0||
    !Number.isFinite(estimativa.metros)||estimativa.metros>limite||estimativa.limite))return null
 const falta=Math.max(0,promocao.minimo-subtotal)
 return {falta,ateKm:promocao.ateKm,aplicada:!!estimativa&&falta===0}
}
export function freteDoPedido(subtotal,estimativa,promocao){
 const oferta=ofertaEntrega(subtotal,estimativa,promocao)
 if(!oferta?.aplicada)return estimativa
 return {...estimativa,taxa:0,promocional:true}
}
