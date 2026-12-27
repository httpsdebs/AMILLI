# AMILLI · Parfums Botaniques

Experiência interativa desenvolvida com Vite, Three.js, Canvas e Web Audio. O modelo do Nº 1712 e o lírio em relevo são gerados em tempo de execução por `src/heritage.js` e `src/relief.js`. Texturas e imagens de revisão em `docs/heritage/preview` têm prioridade sobre as matrizes originais durante o build.

## Desenvolvimento

Com Node 22, executar `npm ci`, depois `npm run dev`. Usar `npm run verify` para simulação e testes de geometria. Para compilar a versão de produção e verificar os caminhos, executar `npm run build && npm run pages:check`. O HTML portátil é uma compilação separada feita por `npm run offline`.

## Publicação

A primeira publicação pode ser iniciada por `bash scripts/publicar-github.sh` em uma sessão do GitHub CLI autenticada como httpsdebs com acesso à rede e permissão de escrita para repositório, workflows e Pages. O script verifica o proprietário, envia a main sem sobrescrever histórico e configura o Pages para GitHub Actions.

A cada push na main, o workflow em `.github/workflows/pages.yml` testa o projeto, compila em `/AMILLI/` e publica apenas dist. O teste pós-publicação usa Chromium com WebGL via SwiftShader e salva capturas em três larguras. Ele não substitui uma avaliação de desempenho em celular físico.

Originais, comprovantes de licença e documentação estão em `masters/` e `docs/`. Os botões de compra e a sacola são demonstrativos.
