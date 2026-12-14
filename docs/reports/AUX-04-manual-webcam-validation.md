# AUX-04 — Roteiro de Validação Manual com Webcam Física

1. Executar `npm run dev` e abrir `http://127.0.0.1:4200` no Chrome ou Edge.
2. Abrir `/observatory` e confirmar posteriormente que o delegate reportado é `worker-cpu`.
3. Entrar em `/exploration`, alternar para `webcam` e autorizar a câmera.
4. Executar **Teste 1–4**: mover nas 8 direções, retornar ao centro, executar 10 punhos fechados (ataque básico) e 10 palmas abertas (habilidade especial) enquanto move a outra mão.
5. Verificar que `Capture / Inference FPS` no Observatory permanece contínuo durante os ataques sem congelar o preview ou os Pokémon selvagens.
6. Observar os Pokémon selvagens por 2 minutos (caminhada `wander` natural, pausas, mudanças de direção, sombras).
7. Remover as mãos do enquadramento e confirmar parada segura sem ataques involuntários.
