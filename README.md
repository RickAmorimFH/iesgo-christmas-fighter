# IESGO CHRISTMAS FIGHTER!!!
Versão jogável 0.1 — baseada no GDD v1.3. Jogo fictício de luta acadêmica em Canvas 2D, sem dependências de execução, sem downloads externos.

## Como executar
1. Extraia todo o ZIP para uma pasta (não abra o HTML dentro do ZIP).
2. Abra `index.html` no Chrome, Edge ou Firefox em um computador com teclado. Também há versão autônoma `jogar.html`.
3. Se o navegador bloquear arquivos locais ou se o ranking não persistir, abra o terminal dentro da pasta e execute `python -m http.server 8000` (Windows: `py -m http.server 8000`). Abra `http://localhost:8000` no navegador. Use sempre o mesmo endereço e porta para conservar o ranking.
4. Clique em Iniciar campanha. O primeiro clique habilita o áudio, conforme as regras do navegador.

## Comandos
| Tecla | Ação |
|---|---|
| A / D | Mover |
| W | Pular |
| S | Agachar |
| J | Soco rápido |
| S + J | Soco forte |
| K | Chute |
| J ou K no ar | Ataque aéreo |
| U | Agarrar e arremessar (bem perto) |
| Espaço | Defesa (não bloqueia agarrões) |
| A A / D D | Esquiva com toque duplo |
| L | Especial, 35 EX |
| S + L | Fúria Acadêmica, 100 EX |
| Esc | Pausa |

**Dica:** aproxime-se, use J seguido de K na recuperação do primeiro golpe; defenda quando o inimigo preparar um ataque. Contra Sandir, explore as janelas do pendrive. O cronômetro decide pela proporção da vida restante; empate é derrota de Nath.

## Arquitetura
- `index.html`, `style.css`: interface e HUD.
- `src/config.js`: elenco, diálogos, dano, energia, vida e armazenamento.
- `src/combat.js`: física, hitboxes simplificadas, estados, ataques, combos, projéteis e IA.
- `src/art.js`: ilustrações vetoriais articuladas, retratos, arenas e efeitos desenhados em tempo real.
- `src/audio.js`: trilhas originais procedurais, efeitos sonoros e síntese de fala opcional do navegador.
- `src/game.js`: menus, tutorial, campanha, resultados, ranking, pausa e loop.
- `tests/`: testes e simulações.
- `docs/RELATORIO.md`: resultado dos testes, decisões e limitações.
- `jogar.html`: cópia autônoma gerada a partir dos módulos; ao editar fontes, regenere-a com `python build.py`.

Nenhuma biblioteca externa é necessária para executar. Para repetir testes, Python + Playwright e Chromium (`/usr/bin/chromium` no ambiente original) e Node.js para as simulações. Os testes Python carregam o HTML no navegador de teste diretamente devido às restrições de navegação do ambiente. Ajuste o caminho do Chromium para seu computador.

## Aviso
Paródia fictícia de humor universitário; não representa hábitos, comportamentos ou afirmações reais sobre as pessoas das referências. As ilustrações são estilizações vetoriais simplificadas. Antes de divulgar publicamente, obtenha as autorizações adequadas para uso de nome e aparência dos participantes e marcas institucionais.
