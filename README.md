# Açaíano • Cardápio de açaí

[Cardápio publicado](https://acaiano.amberstrawberry3.chatgpt.site/)

O cliente escolhe copos, tigelas e pizza de açaí. Nos copos e nas tigelas, cada unidade pode receber acompanhamentos próprios. O pedido segue para revisão e envio pelo WhatsApp da loja.

## Executar

Use Node.js 22.12 ou superior e npm. A partir da raiz do repositório, execute

```sh
cd source
npm ci
npm run dev
```

## Testar e gerar a versão estática

Na pasta `source`, execute

```sh
node --test *.test.js
npm run build
```

O diretório `dist` inclui a versão pronta. Sirva essa pasta na raiz do domínio. Para permitir o uso da localização pelo navegador, use HTTPS ou localhost.

## Configuração

- `source/public/config.js` contém o WhatsApp, o ponto de saída, os preços em centavos e a promoção de entrega.
- `source/entrega.js` estima a distância em linha reta. A entrega é grátis até 2 km e em pedidos a partir de R$ 39,90 até 4 km. A loja confirma a taxa e o prazo pelo WhatsApp.
- `source/montagem.js` define os adicionais e as coberturas.
- `source/pedido.js` monta a mensagem. O cliente precisa confirmar o envio no WhatsApp.
- `/frete.html` simula os custos de entrega com cotações manuais.

Não há integração ativa com transportadoras. Evite inserir credenciais no código ou em arquivos públicos.
