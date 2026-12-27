# AMILLI · Guia de produção fotográfica

Todas as linhas têm o mesmo diretório de destino, `masters/profissionais/`, na raiz do projeto. Entregar PNG sRGB em resolução nativa, sem marca d'água, com canal alfa reto onde indicado. O panorama de iluminação é a única exceção de formato. Guardar RAW, comprovantes de licença e ficha de captura fora da pasta pública. Registrar autoria, licença, peso e dimensões no inventário ao receber as matrizes.

P0 tem prioridade para a passagem lírio → orvalho → Nº 1712. P1 reúne catálogo, embalagem e herbário. P2 amplia o acervo. Os tamanhos são ideais em pixels. Nas linhas com variação D/M, o processamento gera WebP de tela grande e celular com o mesmo nome-base e sufixo móvel `-m`. Não entregar versões móveis ampliadas artificialmente. Manter assunto na área segura central, salvo indicação explícita.

## Matrizes integradas

O Vite lê os arquivos ao iniciar ou compilar. Cada ausência preserva o WebP conceitual atual de `public/images/`. O conjunto transparente só entra quando as três peças estiverem presentes. O processamento valida proporção e canal alfa, reduz com Sharp e mantém os originais privados. Os mapas de relevo substituem a granulação procedural do papel e complementam o forro. Remover uma matriz e recompilar restaura a alternativa anterior.

|Arquivo|Resolução e proporção|Alfa|Enquadramento e perspectiva|Luz|Uso e variações|Prioridade|
|---|---|---|---|---|---|---|
|inicio.png|4096×2304 · 16:9|não|Botão a 68% x 42%, macro lateral, centro livre|Recorte alto esquerdo|Abertura e fundo D/M|P0|
|orvalho.png|3200×3200 · 1:1|não|Nervuras a 37% x 35%, macro tangente, área da lente sem gota fixa|Rasante fria à esquerda|Lente e passagem D/M|P0|
|1712.png|3200×3200 · 1:1|não|Frasco central inteiro, frontal, rótulo nivelado, 70% de altura|Painel alto esquerdo e filete âmbar direito|Galeria, reflexo e teste D/M|P0|
|frasco-body.png|2100×3300 · 7:11|sim|Cristal, líquido, rótulo e tubo, frontal, base a 82%|Painéis verticais laterais|Corpo estático sem válvula nem tampa, uma camada|P0|
|frasco-pump.png|2100×3300 · 7:11|sim|Válvula isolada, eixo frontal, orifício a 57,8% x 24,3%|Mesmos painéis|Atuador móvel, uma camada|P0|
|frasco-cap.png|2100×3300 · 7:11|sim|Tampa fechada, frontal, sem cortar área transparente|Mesmos painéis|Remoção da tampa, uma camada|P0|
|retorno.png|3200×3200 · 1:1|não|Lírio aberto inteiro, três quartos, centro à direita|Contraluz dourada|Final e alternativa sem WebGL D/M|P0|
|velours.png|3200×3200 · 1:1|não|Frasco vinho, frontal como 1712|Painel esquerdo e recorte rubi|Produto e teste D/M|P1|
|brume.png|3200×3200 · 1:1|não|Frasco fosco, frontal como 1712|Painel frio difuso|Produto e teste D/M|P1|
|bois.png|3200×3200 · 1:1|não|Frasco âmbar, frontal como 1712|Lateral quente na madeira|Produto e teste D/M|P1|
|soleil.png|3200×3200 · 1:1|não|Frasco dourado, frontal como 1712|Recorte de fim de tarde|Produto e teste D/M|P1|
|colecao.png|4800×3200 · 3:2|não|Cinco frascos e estojo, três quartos baixo, bases visíveis|Janela alta esquerda|Conjunto D/M|P1|
|atelie.png|3200×3200 · 1:1|não|Vidrarias e bancada, três quartos superior|Janela lateral suave|Ateliê D/M|P1|
|lirio.png|3000×3000 · 1:1|não|Pistilo e tépalas, macro frontal|Translúcida posterior|Herbário e zoom D/M|P1|
|rosa.png|3000×3000 · 1:1|não|Rosa escura, macro superior|Lateral difusa|Herbário e zoom D/M|P1|
|mandarina.png|3000×3000 · 1:1|não|Casca e corte, macro oblíqua|Rasante quente|Herbário e zoom D/M|P1|
|cedro.png|3000×3000 · 1:1|não|Veios e lascas, macro perpendicular|Rasante lateral|Herbário e zoom D/M|P1|
|papel.png|4096×4096 · 1:1|não|Fibras em plano perpendicular|Uniforme, sem reflexo|Relevo cinza contínuo da caixa, versão única|P1|
|tecido.png|4096×4096 · 1:1|não|Veludo perpendicular, pelo vertical|Uniforme, polarizada|Relevo cinza contínuo do berço, versão única|P1|

Para as três peças do frasco, travar tripé, distância focal, balanço, perspectiva, escala e origem. Usar as três imagens atuais como gabarito sobreposto. Manter o quadro inteiro e não incorporar sombra de chão. Conferir contornos contra preto e marfim, encaixe e ponto do jato.

## Acervo complementar para integração posterior

As variações abaixo são arquivos independentes. Permanecem fora do pacote de produção até a integração de cada cena. A geometria e os materiais atuais continuam ativos.

|Arquivo|Resolução e proporção|Alfa|Enquadramento e perspectiva|Luz|Finalidade e variação|Prioridade|
|---|---|---|---|---|---|---|
|lirio-meio.png|3200×3200 · 1:1|sim|Flor semiaberta lateral, mesma haste de inicio|Contraluz esquerda|Referência intermediária do movimento|P1|
|petala-frente.png|2048×4096 · 1:2|sim|Tépala plana, inserção inferior, perpendicular|Difusa transmitida|Textura da face interna|P1|
|petala-verso.png|2048×4096 · 1:2|sim|Mesmo recorte, verso perpendicular|Difusa transmitida|Exterior da tépala|P1|
|estame.png|2048×4096 · 1:2|sim|Antera inteira em perfil|Lateral suave|Detalhe de estame|P1|
|polen.png|2048×2048 · 1:1|sim|Grãos separados, macro superior|Rasante|Partículas botânicas|P2|
|folha.png|2048×4096 · 1:2|sim|Folha inteira frontal, base inferior|Translúcida|Folhagem, face superior|P2|
|caule.png|2048×4096 · 1:2|sim|Haste vertical lateral|Difusa|Textura do caule|P2|
|gota.png|3000×3000 · 1:1|sim|Gota única, macro tangente|Ponto especular alto esquerdo|Referência da lente|P1|
|magnolia.png|3000×3000 · 1:1|não|Flor central, três quartos|Janela esquerda|Nota floral de coração|P2|
|laranjeira.png|3000×3000 · 1:1|não|Ramo florido lateral|Janela esquerda|Nota branca|P2|
|bergamota.png|3000×3000 · 1:1|não|Meia fruta de cima|Rasante esquerda|Nota de saída|P2|
|pera.png|3000×3000 · 1:1|não|Fruta verde em perfil|Difusa esquerda|Nota de saída|P2|
|jasmim.png|3000×3000 · 1:1|não|Flor central frontal|Contraluz|Nota de coração|P2|
|sandalo.png|3000×3000 · 1:1|não|Lascas vistas de cima|Rasante|Nota de fundo|P2|
|musgo.png|4096×4096 · 1:1|não|Tapete perpendicular|Difusa uniforme|Piso botânico contínuo|P2|
|resina.png|3000×3000 · 1:1|não|Fragmentos em perfil|Contraluz âmbar|Acorde resinoso|P2|
|seda.png|4096×4096 · 1:1|não|Trama perpendicular|Difusa uniforme|Textura contínua do teste|P2|
|marmore.png|4096×4096 · 1:1|não|Placa perpendicular|Difusa polarizada|Bancada contínua|P2|
|rotulo-1712.png|4096×3072 · 4:3|não|Papel plano, ortogonal|Polarizada uniforme|Macro da impressão e monograma|P1|
|estojo-fechado.png|3200×3200 · 1:1|não|Estojo inteiro frontal|Painel esquerdo|Referência da capa|P1|
|estojo-aberto.png|3200×3200 · 1:1|não|Mesmo eixo, cartão e berço visíveis|Mesmo painel|Referência do interior|P1|
|estudio.exr|8192×4096 · 2:1|não|Panorama equiretangular 360° no eixo do vidro|Exposições combinadas, EXR linear 16 bits|Ambiente HDR de reflexão, uma versão|P1|

Os vetores existentes `public/mark.svg` e `public/wordmark.svg` continuam como originais da marca. As fotos de referência não substituem esses vetores.
