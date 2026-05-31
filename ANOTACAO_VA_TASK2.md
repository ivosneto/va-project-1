# Anotacao completa – Projeto VA (Task 2)

## 0) O que o PDF pedia (resumo do enunciado)
Com base no PDF "VA_Project_1", os requisitos principais sao:

### Task 2.1 – Preceding Visualization (Explore / Overall)
- Definir uma tarefa analitica em 5-tupla com Explore e cardinality Overall.
- Criar visualizacao precedente (nao usar so os exemplos do template).
- Justificar escolhas de visual e elementos basicos (cores, eixos, labels).
- Pre-processar dados adequadamente.

### Task 2.2 – LDA (Compare / Group)
- Definir tarefa analitica em 5-tupla com Compare e Group.
- Usar LDA (o PDF cita druidjs como opcao).
- Visualizar projecao e justificar por que LDA e apropriado.

### Task 2.3 – Interacao com parametros de LDA
- Alterar dimensoes e/ou classes (label) no LDA.
- Explicar como a interacao ajuda na analise.
- Manter custo da interacao baixo.

### Entrega
- Codigo funcional + apresentacao (PDF/PPT).
- Demo ao vivo.
- Primeira slide deve ter: nomes, tarefas, distribuicao do trabalho, tempo gasto, screenshot do design final.

---

## 1) O que foi feito e onde no codigo

### Task 2.1 – Visualizacao de exploracao

**Back-end (pre-processamento)**
- Arquivo: src/_server/websocket.js
- Listener: getBoardgames
- O que faz:
  - Le boardgames_100.json e calcula:
    - bins de playtime + media de rating
    - buckets de minplayers + media de rating
    - scatter (avgPlaytime, rating, reviews)

**Front-end (renderizacao)**
- Arquivo: src/_public/explore_viz.js
- Funcoes:
  - drawPlaytimeHistogram
  - drawRatingByPlayers
  - drawPlaytimeRatingScatter
- Tooltip com showTooltip / hideTooltip.

**UI / acionamento**
- Arquivo: src/_public/index.js
- Botao "Load boardgames" dispara getBoardgames.
- Arquivo: src/html/template.html

### Task 2.2 – LDA (dimensionality reduction)

**Pipeline LDA no cliente**
- Arquivo: src/_public/lda.js
- Funcoes:
  - buildFeatureMatrix
  - runLDA
  - computeAndProject
- Features usadas:
  - Numericas (z-score): avgPlaytime, rating, minplayers, log(reviews+1)
  - One-hot category
  - Multi-hot mechanics
- Saida: projecao 2D + labels

**Visualizacao da projecao**
- Arquivo: src/_public/explore_viz.js
- Funcao: drawLDAScatter

### Task 2.3 – Interacoes

**UI e parametros**
- Arquivo: src/html/template.html
- Controles:
  - label_field (category/designer)
  - lda_components
  - include_numeric, include_mechanics

**Interacao e re-calculo**
- Arquivo: src/_public/index.js
- Fluxo:
  - Le parametros -> recalcula computeAndProject -> redesenha scatter

---

## 2) 5-tuplas exigidas (documentadas)
As 5-tuplas foram adicionadas em:
- README.md
- PRESENTATION.md
- slides.html

**5-tupla Task 2.1 (Explore / Overall)**
- Objetivo: explorar distribuicao de tempo de jogo e qualidade media
- Meios: histograma + barras
- Caracteristicas: Overall
- Alvo: distribuicao e medias por faixa
- Cardinalidade: Overall

**5-tupla Task 2.2 (Compare / Group)**
- Objetivo: comparar grupos por categoria/designer via LDA
- Meios: scatter 2D
- Caracteristicas: Group
- Alvo: separacao de clusters e outliers
- Cardinalidade: Group

---

## 3) Analises e insights obtidos
- Histograma: concentracoes de jogos em duracoes medias; outliers de long playtime.
- Rating por minplayers: comparacao direta de qualidade media por bucket de jogadores.
- LDA: revela clusters por categoria (ou designer), detectando outliers e separacoes visuais entre grupos.

---

## 4) Entregaveis e artefatos gerados
- Codigo funcional: todo pipeline esta no repo.
- Slides: slides.html
- PDF final: slides.pdf
- Capturas: screenshots/
- Script de captura: scripts/capture_screenshots.cjs

---

## 5) Checklist de conformidade com o PDF

### Itens atendidos
- Visualizacoes de Task 2.1 implementadas e justificadas.
- LDA implementado, visualizado e com opcao de parametrizacao.
- Interacao com classes e dimensoes implementada.
- 5-tuplas documentadas.
- Codigo entregue.
- PDF de apresentacao gerado.

### Pontos de risco / possiveis nao conformidades
1) Dependencias adicionais:
- O PDF diz que novas dependencias nao sao permitidas sem autorizacao.
- Foi utilizado ml-matrix (nao e do template) e puppeteer para captura.
- Isso pode precisar de validacao do professor.

2) Primeiro slide obrigatorio:
- O PDF exige que a primeira slide contenha nomes, distribuicao do trabalho, tempo gasto e screenshot.
- Isso ainda nao esta preenchido em slides.html e slides.pdf.

3) Druidjs nao usado:
- O PDF menciona @saehrimnir/druidjs como biblioteca LDA permitida.
- Foi usado ml-matrix em vez de druidjs (funciona, mas pode ser questionado).

4) Justificativa explicita do design:
- O PDF pede argumentacao explicita. A documentacao existe, mas pode ser reforcada com uma secao dedicada.

---

## 6) Conclusao
Voce atende o nucleo funcional das Tasks 2.1, 2.2 e 2.3, mas ha dois riscos formais:
- uso de dependencias nao previstas
- primeiro slide nao atende completamente o checklist do PDF

Se quiser, posso corrigir esses pontos agora:
- Atualizar a primeira slide com nomes, tarefas, divisao, tempo e screenshot.
- Inserir uma secao "Justificativas de design" no README e slides.
- Substituir LDA por druidjs (se for obrigatorio).
