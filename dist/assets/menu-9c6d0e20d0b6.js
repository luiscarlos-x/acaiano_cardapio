import {ofertaEntrega,freteDoPedido,faixasEntrega,estimar,valorFrete,lerPonto,localValido} from './entrega-dcfcbe92b18a.js'
import {resumoPedido,linkWhatsApp} from './pedido-8333c213cc38.js'
import {grupos, montar, personalizavel, adicionais, valorExtra, descrever} from './montagem-22df14bde960.js'
import {title,stamp,heading} from './letters-e3499aaf220e.js'

const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const cfg=window.ACAIANO
const contact=/^55\d{10,11}$/.test(cfg.whatsapp)?cfg.whatsapp:''
const demo=cfg.demonstracao?'Preços de demonstração.':''
const shareable=typeof navigator.share==='function'
const products=[
 ['copo',330,'Monte seu copo','#55008b','#efd8ff','Açaí cremoso no copo de 330 ml. Escolha seus acompanhamentos no pedido. As coberturas são grátis.'],
 ['copo',500,'Monte seu copo','#390065','#e1c0ff','Açaí cremoso no copo de 500 ml. Combine frutas, doces e crocantes com suas coberturas grátis.'],
 ['tigela',330,'Monte sua tigela','#62008c','#e8dfff','Açaí na tigela de 330 ml. Escolha seus acompanhamentos no pedido. As coberturas são grátis.'],
 ['tigela',500,'Monte sua tigela','#44007b','#e6d4fc','Açaí na tigela de 500 ml. Combine frutas, doces e crocantes com suas coberturas grátis.'],
 ['pizza',3000,'Novidade','#310055','#e6d1ff','Pizza de açaí de 3 litros, perfeita para compartilhar com a família e amigos, com uma combinação de frutas e acompanhamentos. Preço especial pedindo aqui!','Os acompanhamentos da pizza já estão inclusos. Consulte a loja para confirmar os ingredientes e alergênicos. Imagem ilustrativa.']
].map(([kind,ml,flavor,bg,accent,desc,ingredients])=>({
 kind,ml,flavor,bg,accent,desc,ingredients,price:cfg.precos[kind+ml],
 name:kind==='pizza'?'Pizza de açaí de 3 litros':(kind==='copo'?'Copo':'Tigela')+' de '+ml+' ml',
 src:'./assets/'+kind+'-'+ml+'ml.webp'
}))
const money=value=>(value/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})
const icon=(id,cls='')=>'<svg aria-hidden="true" class="ico '+cls+'"><use href="#i-'+id+'"/></svg>'
const button=(a,html,cls='',label='')=>'<button type="button" data-act="'+a+'" class="'+cls+'" '+(label?'aria-label="'+label+'"':'')+'>'+html+'</button>'
const cta=(a,label)=>button(a,label,'pill dark primary')
const back=()=>button('back',icon('arrow','back')+'Voltar','pill outline')
const thumb=i=>'<img src="'+products[i].src+'" alt="" draggable="false">'
const status=$('#status'),dlg=$('#drawer'),toast=$('#toast'),pane=$('#pane'),picks=$('#flavour-picks')
const motion=matchMedia('(prefers-reduced-motion: reduce)')
function animate(el,frames,duration,curve='cubic-bezier(.19,.75,.22,1)'){
 if(!motion.matches)return el.animate(frames,{duration,easing:curve})
}
let index=0,turn=0,entry,timer,touch,previousCart,stack=[]
let draft={name:'',address:'',notes:''}
const chosen=products.map(()=>1)
const key='acaiano.cart.v1'
let cart=products.map(()=>0)
try{
 const saved=JSON.parse(localStorage.getItem(key))
 if(Array.isArray(saved)&&saved.length<=products.length&&saved.every(v=>Number.isInteger(v)&&v>=0&&v<=99))cart=cart.map((_,i)=>saved[i]??0)
}catch{}
const extrasKey='acaiano.montagens.v1'
let salvo
try{salvo=JSON.parse(localStorage.getItem(extrasKey))}catch{}
let montagens=montar(products,cart,salvo)
let atual=0
const unidades=()=>montagens.flatMap((grupo,i)=>grupo.map((item,j)=>({i,j,item,p:products[i]})))
const valorLinha=i=>products[i].price*cart[i]+valorExtra(montagens[i])
const total=()=>cart.reduce((sum,n,i)=>sum+valorLinha(i),0)
function guardar(){
 try{localStorage.setItem(extrasKey,JSON.stringify(montagens))}catch{}
}
const count=()=>cart.reduce((a,b)=>a+b,0)
const items=fn=>cart.map((n,i)=>n?fn(products[i],n,i):'').join('')
function stepper(i,basket=false){
 const n=(basket?cart:chosen)[i],p=products[i]
 const adjust=(v,id,label,disabled)=>'<button data-act="'+(basket?'basket':'select')+':'+i+':'+v+'" aria-label="'+label+' '+p.name+'" '+(disabled?'disabled':'')+'>'+icon(id)+'</button>'
 return '<div class="stepper '+(basket?'small':'')+'" role="group" aria-label="Quantidade de '+p.name+'">'+adjust(-1,'minus','Diminuir',n<=1)+'<output>'+n+'</output>'+adjust(1,'plus','Aumentar',n>=99-(basket?0:cart[i]))+'</div>'
}
function controls(){
 const p=products[index]
 chosen[index]=Math.max(1,Math.min(chosen[index],99-cart[index]))
 $('#order-tools').innerHTML=cart[index]===99?cta('cart','Ver pedido') :stepper(index)+button('add','Adicionar <span class="cost '+(p.price*chosen[index]>=10000?'long':'')+'">'+money(p.price*chosen[index])+'</span>','pill dark add')
}
function sync(){
 montagens=montar(products,cart,montagens)
 guardar()
 try{localStorage.setItem(key,JSON.stringify(cart))}catch{}
 controls()
 $('#basket-count').textContent=count()
 $('.box-open').setAttribute('aria-label','Meu pedido, '+count()+(count()===1?' item':' itens'))
 all('.pick-count').forEach((el,i)=>{el.hidden=!cart[i];el.textContent=cart[i]})
}
function hideToast(){clearTimeout(timer);toast.hidden=true}
function show(n,dir=1,start=false){
 hideToast()
 const last=index
 index=(n+products.length)%products.length
 const p=products[index]
 document.body.dataset.flavour=index
 document.body.dataset.kind=p.kind
 document.body.style.setProperty('--bg',p.bg)
 document.body.style.setProperty('--accent',p.accent)
 $('meta[name=theme-color]').content=p.bg
 $('#index').textContent=p.kind==='pizza'?'':String(index+1).padStart(2,'0')+' / '+String(products.length).padStart(2,'0')
 $('#flavor').textContent=p.flavor
 $('h1').innerHTML=title(p.kind)
 $('h1').setAttribute('aria-label',p.kind==='pizza'?p.name:'Açaí '+(p.kind==='copo'?'no copo':'na tigela')+' de '+p.ml+' ml')
 all('.seal').forEach(el=>el.innerHTML=stamp(p.ml))
 $('#description').textContent=p.desc
 all('.ice').forEach((img,i)=>{
  img.classList.toggle('shown',index===i)
  img.alt=index===i?(p.kind==='pizza'?p.name+' com frutas e acompanhamentos':p.name+' de açaí com sugestão de acompanhamentos'):''
 })
 all('.pick').forEach((el,i)=>el.setAttribute('aria-pressed',index===i))
 controls()
 if(start)return
 entry?.cancel()
 if(last!==index){
  turn+=dir*90
  $('.eyebrow .ico').style.rotate=turn+'deg'
  entry=animate($('.shown'),[{transform:'translateX('+dir*9+'%) rotate('+dir*10+'deg) scale(.88)'},{transform:'none'}],495)
  animate($('.name-holder'),[{opacity:0,transform:'translateY(10%) rotate(2deg)'},{opacity:1,transform:'none'}],353)
  animate($('#description'),[{opacity:.18,transform:'translateY(7px)'},{opacity:1,transform:'none'}],382)
  animate($('.phone-seal'),[{opacity:.2,scale:.45},{opacity:1,scale:1}],350)
 }else entry=animate($('.shown'),[{scale:1},{scale:1.033},{scale:1}],420)
 status.textContent=p.name+', '+p.flavor+', '+money(p.price)
}
function fly(){
 if(motion.matches)return
 const img=new Image(),a=$('.add')?.getBoundingClientRect()||$('#order-tools').getBoundingClientRect(),b=$('#basket-count').getBoundingClientRect()
 img.src=products[index].src;img.alt='';img.className='flying'
 document.body.append(img)
 const x=a.x+a.width/2-18,y=a.y-10
 animate(img,[
  {translate:x+'px '+y+'px',opacity:0,scale:.6},
  {translate:x+23+'px '+(y-45)+'px',opacity:1,scale:1.3,rotate:'-9deg',offset:.22},
  {translate:(x+b.x)/2+'px '+(b.y+.18*(y-b.y))+'px',opacity:1,rotate:'18deg',offset:.65},
  {translate:(b.x-8)+'px '+(b.y-7)+'px',opacity:0,scale:.36}
 ],635,'cubic-bezier(.35,.26,.28,1)').onfinish=()=>img.remove()
}
function add(){
 const n=chosen[index]
 previousCart=cart.slice()
 cart[index]+=n;chosen[index]=1
 fly();sync();$('.add')?.focus({preventScroll:true})
 animate($('#basket-count'),[{scale:1},{scale:1.36},{scale:1}],385)
 const label=n+' × '+products[index].name
 toast.innerHTML=thumb(index)+'<div><strong>'+label+'</strong><small>No seu pedido</small></div>'+button('undo','Desfazer','text-button')+cta('cart','Ver pedido')
 toast.hidden=false
 status.textContent=label+' no pedido.'
 animate(toast,[{opacity:0,translate:'0 -12px'},{opacity:1,translate:'0 0'}],280)
 clearTimeout(timer)
 timer=setTimeout(()=>{if(!toast.matches(':focus-within'))hideToast()},4800)
}
function sheet(label,body,foot='',caption=''){
 dlg.dataset.view=stack.at(-1)
 $('#sheet-head').innerHTML='<h2 tabindex="-1" id="sheet-title" aria-label="'+label+'">'+heading(label)+'</h2>'+button('close',icon('close'),'round compact','Fechar')
 pane.innerHTML=body
 $('#sheet-foot').innerHTML='<div class="foot-row">'+foot+'</div><p class="preview-caption">'+caption+'</p>'
}
function resumoCarrinho(p,i){
 const lista=montagens[i]
 if(!lista.some(u=>u.ids.length||u.colher))return 'Coberturas grátis'
 return lista.map((item,j)=>(lista.length>1?'#'+(j+1)+' · ':'')+descrever(p,item)).join('<br>')
}
function foto(celula){
 const extra=celula>=16, colunas=extra?2:4
 const pos=celula%16
 return '<span aria-hidden="true" class="extra-photo'+(extra?' more-photos':'')+'" style="background-position:'+((pos%colunas)*100/(colunas-1))+'% '+(Math.floor(pos/colunas)*100/(colunas-1))+'%"></span>'
}
function telaMontagem(){
 const lista=unidades()
 const {i,j,item,p}=lista[atual]
 const progress=lista.length>1?'Item '+(atual+1)+' de '+lista.length:'Monte do seu jeito'
 const destaque='<div class="build-product" style="--tint:'+p.bg+'">'+thumb(i)+'<div><div class="unit-caption">'+progress+'</div><h3>'+p.name+'</h3></div><b id="unit-cost">'+money(p.price+adicionais(item))+'</b></div>'
 const colher=p.kind==='copo'?'<div class="spoon-row"><div>'+foto(17)+'<b>Quer colher?</b></div><div class="spoon-options" role="group" aria-label="Quer colher?"><button data-act="colher:sim" aria-pressed="'+item.colher+'">Sim</button><button data-act="colher:nao" aria-pressed="'+!item.colher+'">Não</button></div></div>':''
 const cards=grupos.map(([titulo,itens])=>'<section class="extra-section"><h3>'+titulo+'</h3><div class="extra-grid">'+itens.map(([id,nome,preco,celula])=>{
  const label=nome==='Cobertura de leite condensado'?nome:nome.replace('Cobertura de ','')
  const custo=preco?'+ '+money(preco):'Grátis'
  return '<button type="button" data-act="escolher:'+id+'" class="extra-choice" aria-label="'+nome+', '+custo+'" aria-pressed="'+item.ids.includes(id)+'">'+foto(celula)+'<span class="extra-label">'+label[0].toUpperCase()+label.slice(1)+'</span><span class="extra-price">'+custo+'</span><span class="extra-mark">'+icon('check')+icon('plus')+'</span></button>'
 }).join('')+'</div></section>').join('')
 const restantes=montagens[i].length-j-1
 const repetir=restantes?button('repetir','Usar estas escolhas '+(restantes===1?'no próximo item igual':'nos próximos '+restantes+' itens iguais'),'text-button copy-extras'):''
 const voltar=button(atual?'anteriorItem':'back','Voltar','pill outline')
 const seguir=atual===lista.length-1?cta('checkout','Ir para entrega'):cta('proximoItem','Próximo item')
 const footer='<div class="build-footer">'+avisoFrete()+'<div class="build-totals"><span id="extra-cost">Adicionais '+money(adicionais(item))+'</span><strong id="build-total" aria-live="polite">Subtotal '+money(total())+'</strong></div><div class="foot-row">'+voltar+seguir+'</div></div>'
 sheet('Acompanhamentos',destaque+colher+cards+repetir+'<p class="fine extra-note">Escolhas opcionais. Se tiver alergia, confirme os ingredientes e o risco de contato cruzado com a loja.</p>',footer)
}
function alternar(id,el){
 const {item,p}=unidades()[atual]
 const marcado=item.ids.includes(id)
 item.ids=marcado?item.ids.filter(x=>x!==id):[...item.ids,id]
 el.setAttribute('aria-pressed',!marcado)
 guardar()
 $('#unit-cost').textContent=money(p.price+adicionais(item))
 $('#extra-cost').textContent='Adicionais '+money(adicionais(item))
 $('#build-total').textContent='Subtotal '+money(total())
 atualizarAviso()
}

let estimativa=null,pendente=false,falha='',tentativa=0
function freteAtual(){
 return freteDoPedido(total(),estimativa,cfg.freteGratis)
}
function conteudoAviso(){
 const oferta=ofertaEntrega(total(),estimativa,cfg.freteGratis)
 if(!oferta)return ''
 const {falta,ateKm,aplicada}=oferta
 const texto=aplicada?'Você ganhou frete grátis!':falta?
  'Adicione mais <strong>'+money(falta)+'</strong> ao seu pedido e ganhe frete grátis até '+ateKm+' km.':
  'Você atingiu o mínimo para frete grátis até '+ateKm+' km. Confirme a distância na entrega.'
 return '<div class="promo-content"><span aria-hidden="true">💜</span><div>'+texto+'</div></div>'
}
function avisoFrete(){
 return '<div class="promo-frete" role="status" aria-live="polite">'+conteudoAviso()+'</div>'
}
function atualizarAviso(){
 const aviso=$('.promo-frete')
 if(aviso)aviso.innerHTML=conteudoAviso()
}
function resultadoFrete(){
 if(!estimativa)return ''
 const {km,limite,taxa,nome,promocional}=freteAtual()
 return '<div class="fee-result"><div><strong>Frete estimado</strong><b>'+valorFrete(taxa)+'</b></div><p>≈ '+km+' km em linha reta · '+(promocional?'Promoção de frete grátis':nome)+'</p>'+
 (limite?'<p>A precisão do GPS pode mudar a faixa. Confirme com a loja.</p>':'')+'</div>'
}
function calculadora(){
 if(!localValido(cfg.origem))return '<p class="fine">A loja confirma o frete após receber seu endereço.</p>'
 const aviso=pendente?'Buscando sua localização…':falha
 return '<div class="fee-tools"><p class="fine">Se estiver no endereço de entrega, use sua localização. Calculamos a distância em linha reta até a loja neste aparelho.</p>'+
 button('localizar',pendente?'Localizando…':estimativa?'Atualizar localização':'Usar minha localização','pill locate')+
 (estimativa?button('limparFrete','Remover estimativa','text-button clear-fee'):'')+
 '<details class="manual-pin"><summary>Calcular para outro local</summary><label>Coordenadas do destino<input type="text" maxlength="60" placeholder="Latitude, longitude" autocomplete="off" id="destino"></label><p class="fine">No Google Maps, marque o local e copie os dois números separados por vírgula.</p>'+
 button('calcularPino','Calcular frete','pill outline')+'</details><div role="status" class="fee-status">'+aviso+resultadoFrete()+'</div></div>'
}
function painelFrete(){
 return '<div id="frete-local">'+(stack.at(-1)==='review'?resultadoFrete():calculadora())+'</div>'
}
function atualizarFrete(){
 atualizarAviso()
 const local=$('#frete-local')
 if(!local)return
 const resumo=stack.at(-1)==='review'
 local.innerHTML=resumo?resultadoFrete():calculadora()
 if(resumo)atualizarMensagem()
}
function calcularLocal(ponto){
 tentativa++;pendente=false
 estimativa=estimar(cfg.origem,ponto)
 falha=''
 atualizarFrete()
}
function localizar(){
 if(pendente)return
 const pedido=++tentativa
 pendente=true;falha='';estimativa=null
 atualizarFrete()
 function erro(){
  if(pedido!==tentativa)return
  pendente=false
  falha='Não foi possível obter sua localização. Informe as coordenadas ou siga com o endereço para confirmar o frete pelo WhatsApp.'
  atualizarFrete()
 }
 try{
  if(!navigator.geolocation)return erro()
  navigator.geolocation.getCurrentPosition(pos=>{
   if(pedido!==tentativa)return
   const ponto=pos.coords
   if(!localValido(ponto)||ponto.accuracy>1000)return erro()
   calcularLocal(ponto)
  },erro,{enableHighAccuracy:true,timeout:12000,maximumAge:30000})
 }catch{erro()}
}
function tabelaEntrega(){
 const ativa=freteAtual()?.promocional?null:estimativa?.nome
 const linhas=faixasEntrega.map(({nome,taxa})=>'<div data-faixa="'+nome+'" class="'+(nome===ativa?'faixa-ativa':'')+'"><dt>'+nome+'</dt><dd>'+valorFrete(taxa)+'</dd></div>').join('')
 return '<section class="delivery-rates" aria-labelledby="tarifas"><h3 id="tarifas">Taxas de entrega</h3>'+(cfg.freteGratis?'<p class="fine">Frete grátis até '+cfg.freteGratis.ateKm+' km em pedidos a partir de '+money(cfg.freteGratis.minimo)+' em produtos e adicionais.</p>':'')+'<dl>'+linhas+'</dl><p class="fine">Após receber o pedido, a loja confirma a distância, o frete, o total e o prazo pelo WhatsApp antes do pagamento.</p></section>'
}
function atualizarMensagem(){
 $('.summary-text').value=message()
 if(contact)$('#sheet-foot a').href=linkWhatsApp(contact,$('.summary-text').value)
}
function message(){
 return resumoPedido(products,cart,montagens,draft,freteAtual())
}
function render(){
 const p=products[index]
 switch(stack.at(-1)){
 case 'menu':
  sheet('Menu','<nav class="menu-list">'+[['list','Cardápio'],['about','A Açaiano'],['delivery','Entrega'],['cart','Meu pedido']].map(([a,name])=>button(a,name+icon('arrow'),'row')).join('')+'</nav>',cta('close',icon('arrow','back')+'Voltar ao cardápio'));break
 case 'list':
  sheet('Cardápio','<p class="lead">Escolha seu açaí</p><div class="row-list">'+products.map((v,i)=>button('pick:'+i,thumb(i)+'<span class="row-name"><strong>'+v.name+'</strong><small>'+v.flavor+'</small></span><span class="price">'+money(v.price)+'</span>'+icon(index===i?'check':'arrow'),'row product-row')).join('')+'</div>',cta('cart','Meu pedido '+icon('box')),demo);break
 case 'about':
  sheet('A Açaiano','<div class="story-print"><img src="./assets/acaiano.svg" alt=""><div class="story-products">'+thumb(1)+thumb(3)+thumb(0)+'</div></div><div class="story-text"><h3>Açaí de colher cheia</h3><p>Na Açaiano, escolha entre as camadas de creme no copo, as frutas lado a lado na tigela ou a pizza de açaí para compartilhar.</p><p>Nos copos e nas tigelas, você escolhe as frutas, os doces e as coberturas. A pizza já vem com os acompanhamentos inclusos.</p></div>',cta('list','Ver cardápio '+icon('arrow')));break
 case 'info':
  if(p.kind==='pizza'){
   sheet('Ingredientes','<div class="recipe"><div class="recipe-top row">'+thumb(index)+'<div class="row-name"><strong>'+p.name+'</strong><small>'+p.flavor+'</small></div></div><h3>Acompanhamentos e alergênicos</h3><p>'+p.ingredients+'</p></div>',cta('back',icon('arrow','back')+'Voltar'));break
  }
  sheet('Ingredientes','<div class="recipe"><div class="recipe-top row">'+thumb(index)+'<div class="row-name"><strong>'+p.name+'</strong><small>'+p.flavor+'</small></div></div><h3>Monte do seu jeito</h3><p>O preço inicial é do açaí. As coberturas são grátis. Frutas, doces e crocantes são cobrados à parte. A foto mostra uma sugestão de montagem.</p></div><div class="warning"><h3>Alergênicos</h3><p>Há opções com leite, amendoim e castanhas. Se tiver alergia, confirme os ingredientes e o risco de contato cruzado com a loja antes de pedir.</p></div>',cta('back',icon('arrow','back')+'Voltar'));break
 case 'delivery':
  sheet('Entrega',tabelaEntrega()+'<div class="recipe"><h3>Como pedir</h3><p>Monte seu pedido e calcule o frete na etapa de entrega. Informe o endereço completo, com número, bairro e cidade. Confira o resumo e toque em Enviar no WhatsApp.</p><p>Assim que você aprovar o total, a gente cuida da entrega.</p></div>',cta(count()?'cart':'list',count()?'Ver meu pedido':'Escolher açaí'),demo);break
 case 'cart':
  if(!count()){
   estimativa=null;falha='';tentativa++;pendente=false
   draft={name:'',address:'',notes:''}
   sheet('Meu pedido','<div class="empty"><img class="big-item" src="'+p.src+'" alt=""><p class="lead">Seu pedido está vazio</p><p>Escolha um açaí para começar.</p></div>',cta('close','Voltar ao cardápio '+icon('arrow')));break
  }
  sheet('Meu pedido','<p class="lead">'+count()+(count()===1?' item':' itens')+'</p>'+items((v,n,i)=>'<div class="item-control">'+thumb(i)+'<div><strong>'+v.name+'</strong><small>'+(personalizavel(v)?resumoCarrinho(v,i):'Acompanhamentos inclusos')+'</small>'+stepper(i,true)+'</div><div class="subtotal"><b>'+money(valorLinha(i))+'</b>'+button('remove:'+i,'Remover','text-button','Remover '+v.name)+'</div></div>')+
  button('close','Adicionar mais itens '+icon('plus'),'details-link')+avisoFrete(),
  '<div class="amount">Subtotal<b>'+money(total())+'</b></div>'+cta(unidades().length?'montar':'checkout','Continuar'),demo);break
 case 'montar':telaMontagem();break
 case 'checkout':
  sheet('Entrega','<p class="lead">Onde vamos entregar?</p>'+painelFrete()+avisoFrete()+'<form class="form" id="address"><label>Seu nome<input required name="name" autocomplete="name" maxlength="80" placeholder="Nome e sobrenome"></label><label>Endereço completo<textarea required name="address" autocomplete="street-address" maxlength="300" rows="3" placeholder="Rua, número, complemento, bairro e cidade"></textarea></label><label>Observações (opcional)<textarea name="notes" rows="2" maxlength="180" placeholder="Ex. Deixar na portaria"></textarea></label></form><p class="fine">Até 2 km, a entrega é grátis em qualquer pedido. Confirmamos o frete e o total pelo WhatsApp.</p>',back()+'<button class="pill dark primary" type="submit" form="address">Revisar pedido</button>',demo)
  for(const field of all('.form [name]'))field.value=draft[field.name]
  break
 case 'review':
  sheet('Resumo','<p class="lead">Confira seu pedido</p>'+painelFrete()+'<textarea class="summary-text" readonly aria-label="Resumo do pedido"></textarea><p id="panel-msg" role="status"></p><p class="fine">'+(contact?'WhatsApp da loja · '+contact.replace(/^55(\d{2})(\d{5})(\d{4})$/,'($1) $2-$3')+'. Toque em Enviar na conversa para fazer o pedido.':(shareable?'Escolha o contato da loja ao compartilhar.':'Copie este resumo e envie à loja. Nenhum pedido foi enviado.'))+'</p><div class="section-line">'+button('cart','Alterar itens','text-button')+(shareable||contact?button('copy','Copiar pedido','text-button'):'')+'</div>',back()+(contact?'<a class="pill dark primary" target="_blank" rel="noopener noreferrer">Abrir WhatsApp</a>':shareable?cta('share','Compartilhar'):cta('copy','Copiar pedido')),demo)
  atualizarMensagem()
  break
 }
}
function openSheet(name){
 hideToast()
 const pos=stack.indexOf(name)
 stack=pos===-1?[...stack,name]:stack.slice(0,pos+1)
 render()
 if(!dlg.open)dlg.showModal()
 pane.scrollTop=0
 $('#sheet-title').focus({preventScroll:true})
}
function close(){
 stack=[]
 dlg.close()
}
function adjust(action,i,change){
 if(action==='basket'||action==='remove'){
  const top=pane.scrollTop
  cart[i]=action==='remove'?0:Math.min(99,Math.max(1,cart[i]+change))
  sync();render()
  pane.scrollTop=top
  $('#panel-status').textContent='Subtotal '+money(total())
 }else{
  chosen[i]=Math.max(1,Math.min(99-cart[i],chosen[i]+change))
  controls()
 }
 const target=$('[data-act="'+action+':'+i+':'+change+'"]:not(:disabled)')||$('[data-act="'+action+':'+i+':'+(-change)+'"]')||$('#sheet-title')
 target?.focus({preventScroll:true})
}
document.addEventListener('click',async e=>{
 const action=e.target.closest('[data-act]')?.dataset.act
 if(!action)return
 const [a,s,v]=action.split(':'),i=Number(s)
 switch(a){
 case 'localizar':localizar();break
 case 'limparFrete':tentativa++;estimativa=null;falha='';pendente=false;atualizarFrete();break
 case 'calcularPino':{
  const campo=$('#destino'),ponto=lerPonto(campo.value)
  if(!ponto){
   campo.setCustomValidity('Cole a latitude e a longitude em graus decimais, separadas por vírgula.')
   campo.reportValidity()
  }else calcularLocal(ponto)
  break
 }
 case 'home':show(0,-1);break
 case 'pick':if(dlg.open)close();show(i,i>index?1:-1);break
 case 'next':show(index+1);break
 case 'previous':show(index-1,-1);break
 case 'add':add();break
 case 'undo':cart=previousCart;sync();hideToast();status.textContent='Adição desfeita.';break
 case 'close':close();break
 case 'montar':atual=0;openSheet('montar');break
 case 'escolher':alternar(s,e.target.closest('[data-act]'));break
 case 'colher':{
  const u=unidades()[atual]
  if(u.p.kind==='copo'){
   u.item.colher=s==='sim'
   all('.spoon-options button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.act===action))
   guardar()
  }
  break
 }
 case 'anteriorItem':atual--;openSheet('montar');break
 case 'proximoItem':atual++;openSheet('montar');break
 case 'repetir':{
  const {i,item,j}=unidades()[atual]
  for(const outro of montagens[i].slice(j+1)){
   outro.ids=item.ids.slice();outro.colher=item.colher
  }
  guardar()
  atual+=montagens[i].length-j
  if(atual>=unidades().length){atual=unidades().length-1;openSheet('checkout')}
  else openSheet('montar')
  break
 }
 case 'back':stack.pop();if(stack.length)openSheet(stack.at(-1));else close();break
 case 'remove':case 'basket':case 'select':adjust(a,i,Number(v));break
 case 'share':{
   try{
    await navigator.share({text:message()})
   }catch(error){
    if(error.name!=='AbortError'&&$('#panel-msg'))$('#panel-msg').textContent='Use Copiar pedido para enviar o resumo.'
   }
   break
 }
 case 'copy':{
   const text=$('.summary-text')
   try{
    await navigator.clipboard.writeText(text.value)
    if($('#panel-msg'))$('#panel-msg').textContent='Pedido copiado!'
   }catch{
    text.focus();text.select()
    $('#panel-msg').textContent=document.execCommand('copy')?'Pedido copiado!':'Selecione Copiar no menu do seu aparelho.'
   }
   break
 }
 default:openSheet(a)
 }
})
dlg.addEventListener('input',e=>{
 const field=e.target
 if(field.id==='destino')field.setCustomValidity('')
 if(field.form?.id!=='address')return
 field.setCustomValidity('')
 draft[field.name]=field.value
})
dlg.addEventListener('submit',e=>{
 e.preventDefault()
 for(const field of all('.form [name]')){
  draft[field.name]=field.value.trim()
  if(field.required&&!draft[field.name]){
   field.setCustomValidity('Preencha este campo.');field.reportValidity();return
  }
 }
 openSheet('review')
})
dlg.addEventListener('cancel',()=>{stack=[]})
dlg.addEventListener('close',()=>{pane.replaceChildren();$('#sheet-foot').replaceChildren();stack=[]})
let outside
dlg.addEventListener('pointerdown',e=>outside=e.target===dlg)
dlg.addEventListener('click',e=>{if(outside&&e.target===dlg)close()})
document.addEventListener('keydown',e=>{
 if(dlg.open||e.altKey||e.metaKey||e.ctrlKey||e.shiftKey)return
 if(e.key==='Escape')hideToast()
 if(!['ArrowRight','ArrowLeft'].includes(e.key))return
 const dir=e.key==='ArrowLeft'?-1:1
 const focused=picks.contains(document.activeElement)
 e.preventDefault();show(index+dir,dir)
 if(focused)all('.pick')[index].focus({preventScroll:true})
})
const stage=$('.stage')
stage.addEventListener('pointerdown',e=>{
 if(e.isPrimary&&e.button===0){
  touch={id:e.pointerId,x:e.clientX,y:e.clientY}
  stage.setPointerCapture(e.pointerId)
 }
})
stage.addEventListener('pointercancel',()=>touch=null)
stage.addEventListener('pointerup',e=>{
 if(!touch||touch.id!==e.pointerId)return
 const dx=e.clientX-touch.x,dy=e.clientY-touch.y
 touch=null
 if(Math.abs(dx)>Math.max(45,Math.abs(dy)*1.65)){
  const step=dx<0?1:-1
  show(index+step,step)
 }
})
picks.innerHTML=products.map((p,i)=>button('pick:'+i,thumb(i)+'<span class="pick-count" hidden></span><span class="tip">'+p.name+'</span>','pick',p.name+', '+p.flavor)).join('')
$('#picture').insertAdjacentHTML('beforeend',products.map((p,i)=>'<img class="ice" src="'+p.src+'" width="1254" height="1254" draggable="false" alt="" fetchpriority="'+(i?'low':'high')+'">').join(''))
show(0,1,true);sync()
