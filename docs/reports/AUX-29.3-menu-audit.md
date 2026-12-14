# AUX-29.3 — Auditoria Inicial do Menu Principal

- **Data**: 2026-12-14
- **Arquivos auditados**: `apps/desktop/src/app/features/home/home.component.{ts,html,scss}`
- **Achados**:
  1. O fundo do menu (`.scenic-backdrop`) era composto apenas por `div`s CSS (`.hill-back`, `.hill-mid`, `.forest-path`, `.tree-cluster`) e `<pm-sprite-preview pmdId="0001">` em 2D.
  2. O rodapé exibia `env.runtimeWeb` ("Navegador Web (Fallback)") e a barra inferior mostrava botões técnicos (`Assets`, `Diagnóstico`) no mesmo nível da navegação principal.
  3. A solução mantém a composição aprovada (gradiente escuro à esquerda, navegação vertical com destaque dourado) e substitui o backdrop por uma cena Three.js lazy (`@defer`) com modelos KayKit CC0 e Pokémon GLB animados.
