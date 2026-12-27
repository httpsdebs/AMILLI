# Nº 1712 · Prova Heritage

Abrir **AMILLI-1712.html** para percorrer os enquadramentos, comparar a frente com a matriz aprovada e assistir à rotação. O HTML é autônomo. A experiência do site fica em **dist/local.html** na raiz da entrega. Seu modo econômico usa imagens e o modo equilibrado pede WebGL 2.

## Leitura das evidências

- A referência é uma cópia do PNG fornecido, identificado pelo prefixo exec-30b11f50. O produto foi medido num plano de 680 × 850. As extremidades horizontais ficam em 130 e 550, a tampa começa em 67, os ombros em 210 e a base termina em 744. A etiqueta ocupa x 298–491 e y 366–553. O caule começa perto de (204,686) e converge para (229,343). A espessura frontal, o perfil lateral, a cavidade, a face traseira e o encaixe foram estimados a partir da única vista frontal.
- **geometria/** contém 11 projeções de CPU em cores simples, sem mapas, transparência física ou impressão. **renders/** contém os mesmos temas em renderização offline por traçado de raios e uma comparação lado a lado. **giro.mp4** usa 72 ângulos das malhas em passos de cinco graus. São evidências do modelo. Não há captura WebGL nesta entrega.
- **scripts/mesh-export.mjs** lê os triângulos em coordenadas mundiais do estúdio Three.js. **scripts/rays.cpp** usa BVH, refração, Fresnel, reflexão de painéis virtuais e absorção. Iluminação, sombras e cáusticas têm componentes artísticos. O papel e as letras são rasterizados separadamente no renderizador offline, com serifada local. O navegador usa Cormorant Garamond. Diferenças de tipografia, transmissão, luz e acabamento entre os dois são esperadas.
- A malha frontal segue o perfil do ombro e da base. O lírio é um conjunto de volumes nervurados em contato com o mesmo cristal, sem decalque. As superfícies se sobrepõem na raiz do relevo. Não foi feita união booleana para fabricação. O AM é traçado em metal parcialmente embutido na face frontal da tampa.
- A referência mostra luz ambiente e uma bancada com textura de pedra. O render calcula um fundo e piso procedurais. Verificar especialmente o tom do champagne, a luminosidade a 45°, a espessura aparente da base e a leitura das nervuras. O resultado aguarda decisão artística.

## Reprodução local

Na raiz, com dependências instaladas, executar `npm run verify` e `node tests/geometry.mjs --review`. O segundo grava uma nova pasta cpu em docs/provas. A rota offline usa `bash scripts/render.sh`, `bash scripts/layers.sh` e `node scripts/review.mjs`, nessa ordem, com g++, OpenMP, FFmpeg e fontes locais. Para montar o site usar `npm run build` ou `npm run offline`. Ambos escrevem em dist. Salvar o HTML portátil antes de executar um novo build normal.

Os originais de campanha continuam em public/images para reversão. Vite aplica as matrizes temporárias de docs/heritage/preview na cópia de trabalho antes da compilação. A abertura da coleção mostra o estojo aberto no lugar da antiga foto em grupo. A foto final das cinco fragrâncias dependerá da aprovação. Não servir public/ diretamente. As quatro outras fragrâncias conservam as variantes anteriores.
