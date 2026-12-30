# Maré do Exílio

**Demonstração • Praia do Sul e Mata das Vigias**

Deixaram você numa ilha deserta. A ordem de exílio dizia isso com todas as letras. Então quem deixou marcas de balde na pedra da cachoeira?

[**Jogar no navegador**](https://soueufilipejose.github.io/Mare-do-Exilio/) · [Testar o cenário 2](https://soueufilipejose.github.io/Mare-do-Exilio/?cenario=2) · [Baixar o projeto](https://github.com/soueuFilipeJose/Mare-do-Exilio/archive/refs/heads/main.zip)

![O exilado em repouso, caminhada e corrida](assets/exilado.gif)

## Primeira partida

O exilado começa na beira do mar. Recolha três feixes de lenha entre os oito espalhados pela praia e procure a bolsa perto das rochas. O abrigo fica a leste. Depois das primeiras noites, siga as pegadas até a mata. Se você terminou a versão anterior, interaja de novo com a trilha ao norte da praia.

## Cenário 2 • Mata das Vigias

O laço vermelho marca a bifurcação. A trilha da esquerda leva à nascente e a da direita segue para a ponte. Do outro lado do riacho, procure a vigia ferida no posto a oeste. Para voltar à praia, interaja com a placa no extremo sul ou escolha **Caminhar até a saída para a praia** no diário.

O link de teste com `?cenario=2` começa na mata e usa um salvamento separado. Para continuar a partida principal, use o link **Jogar no navegador**. A história e o título são provisórios.

## Controles

| Ação | Teclado | Toque ou mouse |
| --- | --- | --- |
| Andar | WASD ou setas | Toque no chão ou use o direcional |
| Correr | Segure Shift ao andar | Arraste até a borda do direcional ou toque longe |
| Investigar e conversar | E, Espaço ou Enter | Toque no objeto, na ação ou na fala |
| Diário e itens | J | Livro |
| Inspecionar as animações | P | Retrato |
| Ativar ou silenciar o som | M | Alto-falante |
| Pausar | Esc | Pausa |

A seta na borda indica um objetivo fora de vista. Toque nela para avançar naquela direção. O som começa desligado. A partida fica salva neste navegador quando o armazenamento local está disponível. Para começar novamente, abra o menu de pausa e selecione **Recomeçar**.

## Sprites do exilado

Cada arquivo PNG tem fundo transparente, 24 colunas e 8 linhas. Os quadros medem **144 × 176 px** e usam o ponto de apoio **(72, 160)**, em pixels a partir do canto superior esquerdo de cada célula.

| Animação | Arquivo | Avanço |
| --- | --- | --- |
| Repouso | [repouso.png](assets/repouso.png) | Um ciclo a cada 3 segundos |
| Caminhada | [caminhada.png](assets/caminhada.png) | Um ciclo a cada 91 unidades percorridas |
| Corrida | [corrida.png](assets/corrida.png) | Um ciclo a cada 128 unidades percorridas |

De cima para baixo, as linhas representam sul, sudeste, leste, nordeste, norte, noroeste, oeste e sudoeste. Os ângulos voltados à esquerda espelham os da direita. As poses usam uma base de cinco vistas, com articulações nos ombros, cotovelos, quadris, joelhos e tornozelos. A animação em repouso simula a respiração. A prévia do personagem permite mudar de direção e de movimento.

## Executar e editar

Este jogo usa HTML, CSS, JavaScript e Canvas 2D. A exploração é inspirada em RPGs de mapa com câmera alta. O projeto roda no navegador e não inclui um arquivo de projeto do RPG Maker MV. As folhas de 24 quadros exigem adaptação para uso no editor padrão do MV.

Após extrair o ZIP, abra `index.html` com a pasta `assets` ao lado. Também é possível iniciar um servidor com `python3 -m http.server 8000` na raiz do projeto e acessar `http://localhost:8000`.

- `assets/praia/areia.png` é a textura de 640 × 640 da praia. Ela se repete nas duas direções. As árvores, pedras, plantas, madeiras, conchas e peças interativas ficam em PNGs separados na [pasta da praia](assets/praia).
- `cenario.js` distribui as peças, ajusta as proporções e gera as colisões. Em `add('graveto', 682, 752, 40)`, os dois primeiros números indicam a posição na grade e o último define a largura em pixels do mundo. A altura acompanha a proporção do arquivo. Ao trocar uma peça, mantenha a transparência e a posição da base.
- `praia.js` define a área de 4.992 × 3.328 unidades, desenha o chão, as sombras, a vegetação e o mar animado. A grade de posições usa um passo de 3,25 unidades. Esse passo se aplica às coordenadas. Os objetos preservam sua resolução. A arte da Enseada do Véu continua em `assets/enseada.webp` para uso futuro.
- `mata.js` define as trilhas, o riacho, a ponte, o posto e os pontos de interação do mapa de 3.456 × 3.456. As texturas WebP e os objetos PNG ficam em [assets/mata](assets/mata). O jogo carrega os recursos novos na primeira entrada na mata. Os dois mapas compartilham a função de composição de objetos e o cache de terreno.
- `vento.js` controla o ritmo e a flexibilidade das plantas em `profiles`. Para substituir um dos três modelos de coqueiro, ajuste também os contornos e os eixos das folhas em `palmas` e `troncos`. As coordenadas estão em pixels da imagem original.
- `ondas.js` calcula a parte visível do mar. Pelo site, esse cálculo roda em um Web Worker. Ao abrir o arquivo localmente, o jogo executa a mesma simulação na página.
- `jogo.js` contém a navegação, os controles, as interações e a lógica de exploração. As conexões entre células são calculadas ao carregar o cenário. As colisões ficam na base dos objetos, mesmo com as folhas em movimento.
- `estilo.css` define o diário, os diálogos e a interface responsiva.
- `tools/modelo.png` é o desenho de referência. Para regenerar as três folhas, instale Node.js 22 ou mais recente e rode `npm install --no-save @napi-rs/canvas sharp` seguido de `node tools/atlas.cjs`. Isso substitui os PNGs gerados.
- Os recursos visuais e a trilha instrumental foram criados para esta demonstração com auxílio de IA. As fontes Cinzel e Source Sans 3 acompanham suas licenças em [assets/fonts](assets/fonts).
