# AUX-29.3 — PokéMotion 3D: Main Menu Cinematic Scene & Visual Fidelity Correction

## 1. Contexto

O usuário aprovou anteriormente os mockups apresentados no AUX-29, especialmente a proposta de menu principal cinematográfico e HUD imersiva.

A implementação atual do menu principal preserva parcialmente a composição do mockup, incluindo:

- Logotipo PokéMotion na região superior esquerda.
- Menu vertical.
- Gradiente verde escuro.
- Destaque dourado da opção selecionada.

Entretanto, o resultado apresenta um fundo visualmente simplificado, composto aparentemente por formas geométricas e um sprite 2D do Bulbasaur.

Isso não corresponde à proposta de um menu cinematográfico tridimensional.

O mockup original representava a organização e a direção artística da interface, não uma instrução para reproduzir o cenário utilizando SVG, CSS ou formas geométricas planas.

O objetivo desta etapa é corrigir essa interpretação e implementar um menu principal que utilize os recursos tridimensionais reais do PokéMotion.

Executar na branch `experiment/3d-engine`.

---

## 2. Objetivos

- Preservar a identidade visual aprovada.
- Implementar um cenário tridimensional real no menu.
- Utilizar os modelos GLB dos Pokémon.
- Utilizar os modelos ambientais importados.
- Adicionar iluminação e sombras.
- Criar uma composição cinematográfica.
- Melhorar a tipografia.
- Melhorar a navegação.
- Remover informações técnicas desnecessárias.
- Melhorar a apresentação dos saves.
- Garantir desempenho adequado.
- Integrar o menu ao gameplay real.

---

# FASE AUX-29.3.00 — Auditoria da implementação

Antes de modificar:

- Ler AUX-29, AUX-29.01 e AUX-29.2.
- Ler AGENTS.md e `.agents`.
- Consultar a imagem de referência fornecida pelo usuário.
- Inspecionar a implementação atual.
- Identificar como o fundo do menu é renderizado.
- Identificar como o Bulbasaur é apresentado.
- Identificar a origem dos elementos ambientais.
- Identificar fallbacks ativos.
- Investigar o indicador Navegador Web (Fallback).

Determinar se esse indicador está relacionado à plataforma de execução, persistência, integração nativa ou renderização.

Não presumir que a execução Web represente uma falha.

Produzir um relatório inicial.

---

# FASE AUX-29.3.01 — Direção artística

Preservar:

- Verde floresta.
- Verde escuro.
- Dourado suave.
- Pergaminho.
- Tons naturais.
- Tipografia de aventura.
- Superfícies discretas.
- Gradiente lateral.
- Navegação vertical.

Aprimorar:

- Hierarquia visual.
- Alinhamento.
- Espaçamento.
- Proporções.
- Contraste.
- Profundidade.
- Composição.

Não transformar a interface em um dashboard.

Não utilizar aparência excessivamente futurista.

Não reproduzir literalmente as formas geométricas do mockup.

---

# FASE AUX-29.3.02 — Main Menu Scene 3D

Criar uma cena tridimensional dedicada ao menu principal.

Utilizar Three.js e a infraestrutura gráfica existente.

A cena deverá possuir:

- Terreno.
- Caminhos.
- Árvores.
- Arbustos.
- Grama.
- Flores.
- Pedras.
- Troncos.
- Pequenos elementos ambientais.
- Iluminação.
- Sombras.
- Pokémon animados.

Utilizar efetivamente os modelos provenientes de:

- Pokémon 3D API.
- Quaternius.
- KayKit.
- Kenney.
- Demais recursos ambientais autorizados e registrados.

Reutilizar os resultados do AUX-15 e AUX-15.1.

Não utilizar cones como árvores finais.

Não utilizar esferas como representação definitiva de arbustos.

Não utilizar sprites 2D como representação dos Pokémon no cenário Full 3D.

Não utilizar SVG como substituição da cena tridimensional.

Os ícones e elementos de interface poderão continuar utilizando SVG quando apropriado.

---

# FASE AUX-29.3.03 — Composição cinematográfica

Criar uma floresta ou clareira estilizada como cenário principal.

A composição deverá possuir:

### Primeiro plano

- Vegetação.
- Flores.
- Pedras.
- Pokémon próximos à câmera.

### Plano intermediário

- Caminhos.
- Clareiras.
- Pokémon caminhando.
- Árvores.
- Objetos ambientais.

### Plano distante

- Vegetação mais densa.
- Colinas.
- Terrenos elevados.
- Neblina ambiental discreta.

Avaliar rio, ponte ou cachoeira quando os recursos existentes permitirem.

Evitar grandes áreas vazias.

Não preencher o cenário indiscriminadamente com objetos.

Utilizar uma composição organizada artisticamente.

Priorizar a região central e direita para os elementos tridimensionais em destaque.

Manter a região esquerda apropriada para a leitura das opções do menu.

---

# FASE AUX-29.3.04 — Pokémon no menu

Utilizar modelos reais provenientes da Pokémon 3D API.

Priorizar:

- Bulbasaur.
- Charmander.
- Squirtle.
- Pikachu.
- Eevee.

Exibir entre dois e cinco Pokémon simultaneamente, conforme desempenho e composição.

Criar comportamentos ambientais simples:

- Idle.
- Caminhada.
- Descanso.
- Observação.
- Pequenas interações.
- Mudanças de direção.

Reutilizar as animações implementadas no AUX-14 e AUX-14.07.

Não criar uma segunda Animation Engine.

Não utilizar personagens deslizando sem animação.

Garantir contato correto com o terreno.

Quando existir um save válido, avaliar apresentar o Pokémon líder e companheiros do jogador na cena.

Caso contrário, utilizar uma composição padrão.

---

# FASE AUX-29.3.05 — Câmera cinematográfica

Implementar uma câmera própria para o menu.

Avaliar:

- Movimento lateral suave.
- Aproximação discreta.
- Movimento de contemplação.
- Enquadramentos alternativos.
- Transições lentas.
- Câmera ortográfica ou perspectiva moderada.

Evitar:

- Movimentos bruscos.
- Rotações contínuas rápidas.
- Tremores.
- Mudanças excessivas de enquadramento.
- Pokémon saindo constantemente da região visível.

Utilizar posições e trajetórias determinísticas quando apropriado.

Respeitar a preferência de movimento reduzido.

Não reutilizar diretamente a câmera de gameplay quando ela não for adequada à apresentação cinematográfica.

---

# FASE AUX-29.3.06 — Iluminação e materiais

Criar uma ambientação visual acolhedora.

Avaliar:

- HemisphereLight.
- DirectionalLight.
- Luz ambiente.
- Sombras suaves.
- Fog.
- Tone mapping.
- Exposição.
- Color space.
- Materiais dos modelos importados.

Garantir cores reconhecíveis dos Pokémon.

Evitar personagens excessivamente escuros.

Não alterar os arquivos originais dos modelos apenas para compensar configurações inadequadas de iluminação.

Adicionar partículas ambientais discretas somente quando houver benefício visual.

Não comprometer o desempenho com pós-processamento excessivo.

---

# FASE AUX-29.3.07 — Composição da interface

Organizar o menu em duas camadas principais:

1. Cena Three.js em tela cheia.
2. Interface Angular sobreposta.

O canvas deverá ocupar toda a área disponível.

A interface deverá utilizar:

- Gradiente escuro lateral.
- Logotipo.
- Subtítulo.
- Navegação vertical.
- Destaque da opção selecionada.
- Informações compactas do save.

O gradiente deverá permitir que parte do cenário permaneça visível.

Evitar um painel opaco ocupando metade da tela.

Não utilizar a cena como imagem estática quando o renderer 3D estiver disponível e funcional.

---

# FASE AUX-29.3.08 — Logotipo e identidade

Aprimorar a apresentação de:

PokéMotion

3D ADVENTURE

Preservar o nome do projeto.

Avaliar uma composição tipográfica original que transmita identidade de jogo.

Utilizar:

- Tipografia marcante.
- Contraste adequado.
- Pequenos detalhes dourados.
- Espaçamento consistente.
- Identidade de aventura.

Não copiar diretamente o logotipo oficial Pokémon.

Não exagerar em sombras, contornos ou efeitos brilhantes.

---

# FASE AUX-29.3.09 — Organização das opções

Organizar as ações principais:

- Continuar aventura.
- Nova aventura.
- Selecionar aventura, quando aplicável.
- Guia do Treinador.
- Configurações.
- Créditos.

Exibir Sair apenas quando essa ação for apropriada à plataforma.

Mover para Developer Mode:

- Viewer de Sprites.
- Model Inspector.
- Diagnóstico.
- Observatory.
- VFX Studio.
- World Studio.
- Animation Studio.
- Ferramentas de importação.
- Métricas.

Diferenciar o Move Dex destinado ao jogador do editor técnico de VFX.

O Move Dex poderá permanecer acessível por menus apropriados.

Não manter ferramentas técnicas como ações principais do jogador.

---

# FASE AUX-29.3.10 — Estado dos saves

Quando existir um save válido:

- Destacar Continuar aventura.
- Exibir o Pokémon líder.
- Exibir nível.
- Exibir região.
- Exibir última sessão, quando disponível.
- Exibir tempo de jogo, quando registrado.

Quando não existir save:

- Destacar Nova aventura.
- Desabilitar ou ocultar Continuar conforme a estratégia visual definida.
- Apresentar uma explicação discreta, se necessário.

Evitar grandes textos técnicos abaixo de opções desabilitadas.

Não criar informações fictícias sobre saves.

Preservar a separação entre os saves Phaser e Three.js.

---

# FASE AUX-29.3.11 — Informações de plataforma

Revisar os indicadores existentes:

- Navegador Web (Fallback).
- Ativo (WASD / Setas / Espaço).
- Versão experimental 3D.

Manter a identificação experimental de forma discreta.

Transferir informações de plataforma, adaptadores, backend e diagnósticos para:

- Configurações.
- Developer Mode.
- Informações sobre o sistema.

O modo Web normal não deverá ser apresentado como erro se estiver funcionando corretamente.

Não remover avisos importantes sobre falhas reais.

---

# FASE AUX-29.3.12 — Navegação e microinterações

Implementar estados visuais para:

- Normal.
- Hover.
- Focus.
- Selected.
- Pressed.
- Disabled.
- Loading.

Adicionar:

- Destaque suave.
- Indicador visual da opção selecionada.
- Pequenos movimentos.
- Sons de navegação, quando disponíveis.
- Transições entre telas.

Suportar:

- Mouse.
- Teclado.
- Gestos, quando habilitados.

Evitar ativação involuntária de opções.

A navegação deverá funcionar mesmo quando a webcam estiver indisponível.

---

# FASE AUX-29.3.13 — Transição para gameplay

Ao iniciar uma aventura:

1. Validar a espécie selecionada.
2. Validar o save ou criar uma nova sessão.
3. Iniciar a transição visual.
4. Suspender as ações do menu.
5. Liberar ou reutilizar os recursos gráficos.
6. Carregar a região.
7. Inicializar a sessão.
8. Apresentar a HUD selecionada.
9. Habilitar os comandos de gameplay.

Não manter a cena cinematográfica renderizando atrás do jogo.

Não executar dois loops gráficos simultaneamente sem necessidade.

Não reiniciar desnecessariamente a webcam caso ela deva permanecer ativa.

Ao retornar ao menu, restaurar corretamente a cena cinematográfica.

---

# FASE AUX-29.3.14 — Performance e ciclo de vida

Reutilizar a infraestrutura de:

- GLTFLoader.
- Asset Registry.
- Cache.
- Animation Engine.
- Environment Registry.
- Materiais.
- Texturas.
- Renderer.

Não carregar todo o catálogo Pokémon no menu.

Carregar somente os modelos necessários.

Evitar:

- Duplicação de recursos.
- Múltiplos contextos WebGL.
- Vazamentos de memória.
- AnimationMixers ativos após sair.
- Event listeners duplicados.
- Loops de renderização abandonados.

Avaliar redução da frequência de renderização do menu quando apropriado.

Quando WebGL estiver indisponível, oferecer um fundo estático autorizado ou gerado pelo próprio projeto como fallback explícito.

Não utilizar o fallback como apresentação padrão em uma plataforma com suporte 3D funcional.

---

# FASE AUX-29.3.15 — Organização Angular

Manter a arquitetura feature-based.

Avaliar:

main-menu/
  components/
  scene/
  services/
  models/
  constants/
  utils/
  main-menu.component.ts
  main-menu.component.html
  main-menu.component.scss

Adaptar à estrutura real.

Separar:

- Composição Angular.
- Gerenciamento do estado do menu.
- Cena Three.js.
- Câmera cinematográfica.
- Comportamentos ambientais.
- Configurações.
- Recursos.
- Ciclo de vida.

Manter interfaces e tipos em arquivos `.model.ts`.

Preservar as regras estabelecidas pelo AUX-30.

Não colocar toda a implementação cinematográfica dentro do componente Angular principal.

---

# FASE AUX-29.3.16 — Validação visual

Capturar imagens reais nas resoluções:

- 1024 × 768.
- 1280 × 720.
- 1366 × 768.
- 1920 × 1080.
- 2560 × 1440.

Validar:

- Menu sem save.
- Menu com save.
- Pokémon animados.
- Navegação por teclado.
- Navegação por mouse.
- Cena cinematográfica.
- Carregamento.
- Transição para gameplay.
- Retorno ao menu.
- Preset gráfico baixo.
- Movimento reduzido.

Comparar antes e depois.

Não considerar a etapa concluída apenas porque as opções do menu funcionam.

A qualidade visual também é um critério obrigatório.

---

# FASE AUX-29.3.17 — Documentação

Produzir:

- AUX-29.3-menu-audit.md
- AUX-29.3-cinematic-scene-report.md
- AUX-29.3-runtime-assets-report.md
- AUX-29.3-visual-fidelity-report.md
- AUX-29.3-navigation-report.md
- AUX-29.3-performance-report.md
- AUX-29.3-regression-report.md
- AUX-29.3-final-report.md

Salvar em `docs/reports/`.

Salvar evidências em:

`docs/reports/assets/aux-29.3/`

Atualizar SPECs, ADRs e regras arquiteturais.

---

# 3. Critérios de aceite

- O fundo do menu utiliza uma cena Three.js real.
- Os Pokémon apresentados são modelos GLB.
- Os Pokémon possuem animações.
- Os cenários utilizam modelos ambientais reais.
- Existem iluminação, sombras e profundidade.
- A composição visual preserva o mockup aprovado.
- O menu possui identidade própria de jogo.
- Os elementos técnicos foram reorganizados.
- As opções utilizam funcionalidades reais.
- Os saves são apresentados corretamente.
- A interface funciona em diferentes resoluções.
- A transição para gameplay funciona.
- A cena do menu não permanece consumindo recursos durante gameplay.
- Não existem regressões funcionais.
- Existem evidências visuais reais.

---

# 4. Instrução final

O mockup fornecido pelo usuário deve ser utilizado como referência de composição, distribuição dos elementos e identidade visual.

Não interpretar a simplicidade geométrica do mockup como requisito para a qualidade dos gráficos finais.

Não reproduzir árvores, colinas e Pokémon utilizando formas SVG ou CSS quando existem modelos tridimensionais disponíveis.

Não utilizar sprites 2D no cenário cinematográfico Full 3D.

Utilizar efetivamente os modelos Pokémon e ambientais importados.

Preservar a organização da navegação aprovada pelo usuário.

Aproveitar o cenário tridimensional como principal elemento artístico do menu.

O objetivo é entregar uma tela inicial que transmita imediatamente a identidade de um jogo Pokémon de aventura em 3D, com um ambiente vivo, personagens animados e apresentação cinematográfica.