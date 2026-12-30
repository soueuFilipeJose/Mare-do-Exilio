# Maré do Exílio

**Demonstração 0.1 • Enseada do Véu**

Deixaram você numa ilha deserta. A ordem de exílio dizia isso com todas as letras. Então quem deixou marcas de balde na pedra da cachoeira?

[**Jogar no navegador**](https://soueufilipejose.github.io/Mare-do-Exilio/) · [Baixar o projeto](https://github.com/soueuFilipeJose/Mare-do-Exilio/archive/refs/heads/main.zip)

![O exilado em repouso, caminhada e corrida](assets/exilado.gif)

## Primeira partida

Explore a praia, procure três feixes de lenha e examine os destroços. Volte à fogueira para atravessar as primeiras noites. O encontro no arco encerra a demonstração. A trama e o título são provisórios.

| Ação | Teclado | Toque ou mouse |
| --- | --- | --- |
| Andar | WASD ou setas | Toque no chão ou use o direcional |
| Correr | Segure Shift ao andar | Arraste até a borda do direcional ou toque longe |
| Investigar e conversar | E, Espaço ou Enter | Toque no objeto, na ação ou na fala |
| Diário e itens | J | Livro |
| Inspecionar as animações | P | Retrato |
| Ativar ou silenciar o som | M | Alto-falante |
| Pausar | Esc | Pausa |

A estrela na borda da tela indica um objetivo fora de vista. Toque nela para caminhar até ele. O som começa desligado. A partida fica salva neste navegador quando o armazenamento local está disponível. Para começar novamente, abra o menu de pausa e selecione **Recomeçar**.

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

- `jogo.js` contém o mapa de colisões, os controles, as interações e os efeitos visuais.
- `estilo.css` define o diário, os diálogos e a interface responsiva.
- `tools/modelo.png` é o desenho de referência. Para regenerar as três folhas, instale Node.js 22 ou mais recente e rode `npm install --no-save @napi-rs/canvas sharp` seguido de `node tools/atlas.cjs`. Isso substitui os PNGs gerados.
- Os recursos visuais e a trilha instrumental foram criados para esta demonstração com auxílio de IA. As fontes Cinzel e Source Sans 3 acompanham suas licenças em [assets/fonts](assets/fonts).
