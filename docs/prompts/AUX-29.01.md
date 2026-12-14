# AUX-29.01 — Fidelidade Visual, Identidade Artística e Implementação dos Mockups

## Objetivo

O usuário aprovou a direção visual dos mockups apresentados durante a elaboração do AUX-29.

Portanto, a implementação deverá seguir fielmente a organização, composição, hierarquia visual, identidade artística e distribuição dos elementos apresentados nesses conceitos.

Não reinterpretar a interface como um dashboard administrativo.

## 1. Menu principal

Implementar um menu principal com:

- Cenário tridimensional ocupando toda a tela.
- Pokémon animados compondo o ambiente.
- Câmera com movimento cinematográfico suave.
- Vegetação e iluminação ambiental.
- Logotipo PokéMotion na região superior esquerda.
- Menu vertical alinhado à esquerda.
- Gradiente escuro localizado atrás das opções para garantir legibilidade.
- Opção selecionada destacada em tons dourados ou pergaminho.
- Tipografia com identidade de jogo de aventura.
- Identificação discreta da versão experimental.

Evitar cartões grandes, cabeçalhos administrativos, sidebars tradicionais e painéis técnicos.

O cenário de fundo deverá utilizar os modelos e recursos tridimensionais reais do projeto.

## 2. HUD de gameplay

Seguir obrigatoriamente a seguinte composição:

### Superior esquerdo

Card compacto contendo:

- Retrato circular do Pokémon.
- Nome.
- Nível.
- Barra de HP.
- Barra discreta de experiência.
- Indicadores contextuais de status.

### Superior central

Nome da região atual, apresentado discretamente e ocultado quando não for necessário.

### Superior direito

Minimapa compacto, com acabamento visual integrado ao design system.

### Lateral esquerda

Objetivo da missão atual, apresentado somente quando relevante.

### Inferior central

Barra horizontal de habilidades:

- Ícones individuais.
- Identificação dos atalhos.
- PP.
- Cooldown visual.
- Destaque da habilidade selecionada.
- Indicadores de indisponibilidade.

### Inferior esquerdo

Indicador compacto do modo de controle e estado da webcam.

A prévia da câmera deverá ser opcional e minimizável.

### Inferior direito

Acessos rápidos aos menus, inventário e interações contextuais.

### Região central

Manter livre para exploração, movimentação e combate.

Não adicionar painéis técnicos ou informações permanentes sobre o personagem.

## 3. Identidade visual

Preservar a combinação artística aprovada:

- Verde floresta.
- Tons naturais.
- Dourado suave.
- Pergaminho.
- Superfícies escuras translúcidas.
- Bordas delicadas.
- Sombras suaves.
- Cantos arredondados moderadamente.
- Ícones estilizados.
- Cores elementais para habilidades Pokémon.

A interface deverá parecer parte integrante do mundo do jogo.

Evitar aparência excessivamente tecnológica, futurista ou corporativa.

## 4. Menu de pausa

Implementar uma interface centralizada contendo:

- Informações resumidas do Pokémon líder.
- Retrato.
- Nome.
- Nível.
- Barra de HP.
- Região atual.
- Grade organizada de opções com ícones.
- Destaque para Retomar aventura.

Disponibilizar equipe, inventário, golpes, missões, mapa, Pokédex, guia de gestos, configurações e salvamento.

Não abrir múltiplas janelas independentes simultaneamente.

## 5. Modos de HUD

Implementar efetivamente:

- Minimalista.
- Contextual, como padrão.
- Completa.
- Desenvolvedor.
- Oculta, para fotografia e cinematográficas quando apropriado.

Cada modo deverá possuir regras explícitas de visibilidade.

O modo Desenvolvedor não deverá estar ativo por padrão.

## 6. Fidelidade visual obrigatória

Antes de iniciar a implementação global:

1. Produzir uma primeira versão do menu principal.
2. Produzir uma primeira versão da HUD durante gameplay real.
3. Comparar visualmente com os mockups aprovados.
4. Corrigir diferenças de composição, proporção, espaçamento e hierarquia.
5. Somente após essa validação, expandir a identidade para os demais menus.

Utilizar screenshots dos mockups aprovados como referência, quando fornecidos no repositório.

Os mockups representam a direção visual desejada, não dados reais do gameplay.

Todos os valores, barras, habilidades, Pokémon e indicadores deverão consumir o estado real do jogo.

## 7. Restrições

- Não utilizar imagens estáticas dos mockups como interface.
- Não transformar os mockups em uma única imagem de fundo.
- Implementar componentes Angular reais e interativos.
- Não utilizar dados fictícios.
- Não utilizar emojis como ícones.
- Não substituir os modelos 3D por ilustrações genéricas.
- Não comprometer a performance da webcam.
- Não adicionar informações técnicas à HUD padrão.
- Não utilizar estilos inline nos arquivos TypeScript.
- Preservar Angular feature-based, Signals e Zoneless.
- Manter HTML, SCSS e TypeScript separados.
- Manter interfaces e tipos em arquivos .model.ts.

## 8. Evidências obrigatórias

Gerar capturas reais de:

- Menu principal.
- Seleção de Pokémon.
- HUD minimalista.
- HUD contextual.
- HUD completa.
- HUD durante combate.
- HUD com webcam minimizada.
- Menu de pausa.
- Inventário.
- Developer Mode.

Validar principalmente nas resoluções 1366 × 768 e 1920 × 1080.

Salvar as evidências em:

`docs/reports/assets/aux-29/visual-fidelity/`

Produzir:

`docs/reports/AUX-29.01-visual-fidelity-report.md`

## 9. Instrução final

O usuário aprovou a identidade visual apresentada nos mockups.

Preservar essa direção artística durante toda a implementação do AUX-29.

Não considerar a etapa concluída somente porque os componentes são funcionais.

A qualidade visual, a organização das informações, a imersão e a fidelidade aos conceitos aprovados também são critérios obrigatórios de aceite.

O resultado deverá transmitir a sensação de um jogo Pokémon de aventura tridimensional, e não de uma aplicação Web convencional.