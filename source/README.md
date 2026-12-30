# Açaiano

Cardápio em português com cinco produtos, seleção de quantidade, pedido salvo no navegador e resumo de entrega. Para iniciar o desenvolvimento com Node 22.12 ou superior, rode `npm ci` e `npm run dev`. Para gerar o site estático, rode `npm run build`. A pasta `dist` contém o resultado.

## Configuração da loja

Edite `public/config.js` e gere a versão de produção novamente. Os valores estão em centavos. Em `whatsapp`, use apenas os dígitos do número da loja com 55 e DDD. Com o número em branco, o cliente copia o resumo ou escolhe o contato pelo recurso de compartilhamento do aparelho. Com o número preenchido, o cliente abre a conversa da loja e confirma o envio no WhatsApp.

O carrinho salva quantidades em localStorage. Os campos de entrega ficam em memória durante a visita. A loja confirma frete, prazo, pagamento e disponibilidade. Revise os textos de ingredientes e alergênicos em `shop.js` com as receitas e rótulos reais antes da publicação.

## Origem visual

Layout, ícones, textura, letras vetoriais e transições adaptados de [Fruup!](https://fruup.petergostev.chatgpt.site/). Fotos produzidas para a Açaiano e marca redesenhada em SVG a partir da referência fornecida. Verifique as autorizações de uso da referência antes de publicar.

## Frete

A página /frete.html permite simulações de frete com as quantidades do exemplo ou outras escolhidas na tela. Não usa o carrinho do comprador, não envia os valores a serviços externos e não salva as decisões como política comercial. A cotação é manual. O resultado após custos não equivale ao lucro líquido. A loja confirma diretamente com o cliente a área atendida, o prazo, a taxa e o total.

Na pasta source, execute `node --test calculo.test.js` para conferir os cálculos. O comando `npm run build` escreve a pasta dist na raiz do projeto.
