# IESGO CHRISTMAS FIGHTER!!!

V0.2 — jogo de luta 2D para brincar entre amigos, sem finalidade comercial. É uma paródia fictícia e respeitosa sem vínculo institucional oficial com a IESGO. A ideia é continuar atualizando o jogo para render mais diversão e risadas.

Três adversários. Uma estudante. Nenhuma recuperação.

## Como jogar

1. Extraia todo o ZIP e abra `jogar.html` no Chrome ou Edge em um computador com teclado. Você também pode abrir `index.html` mantendo a estrutura de pastas.
2. Clique em **Iniciar campanha** para jogar e habilitar o áudio. Use **Ouvir diálogo** na apresentação de cada adversário.
3. Para jogar com um endereço local estável, execute `py -m http.server 8000` no Windows ou `python3 -m http.server 8000` em outros sistemas e abra `http://localhost:8000/`. Use sempre o mesmo endereço, porta e perfil do navegador para manter o ranking.

## Novidades da V0.2

- 21 clipes de voz em português brasileiro incluídos no jogo, com perfis para os cinco lutadores, falas em sequência, efeitos de esforço e redução do volume da música durante a fala.
- Simulação em passos fixos de 60 Hz, interpolação de movimento e tratamento de comandos simultâneos, repetições e perda de foco.
- Poses de preparação, impacto e recuperação, expressões dinâmicas e animação dedicada ao pendrive.
- Impactos distintos e apresentação cinematográfica dos especiais existentes. É possível reduzir efeitos e tremores em **Áudio e créditos**, na seção **Vídeo**.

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
| Espaço | Defesa (agarrões atravessam a guarda) |
| A A / D D | Esquiva com toque duplo |
| L | Especial, 35 EX |
| S + L | Fúria Acadêmica, 100 EX |
| Esc | Pausa |

**Dica** — aproxime-se e use J seguido de K na recuperação do primeiro golpe. Defenda quando o inimigo preparar um ataque. Contra Sandir, explore as janelas do pendrive. O cronômetro decide pela proporção da vida restante. Empate é derrota de Nath.

## Recursos e código

O jogo usa JavaScript, Canvas 2D e Web Audio. A arte vetorial, as trilhas, os efeitos procedurais e os clipes em português brasileiro vêm no pacote. Se a reprodução de um clipe falhar, o jogo pode usar a síntese local do navegador, quando houver uma voz compatível. As falas da introdução e do roteiro também aparecem na tela. O jogo funciona sem bibliotecas externas, conta ou chaves de API. [Créditos das vozes](docs/LICENCA-VOZES.md)

- `index.html` e `style.css` cuidam da interface e do HUD.
- `src/config.js` contém elenco, diálogos, regras de dano, energia, vida e armazenamento.
- `src/combat.js` contém a simulação, colisões, ataques, combos, projéteis e IA.
- `src/art.js` desenha lutadores, retratos, arenas, câmera e efeitos.
- `src/voices.js` reúne os MP3 sintéticos para reprodução offline.
- `src/audio.js` gerencia música, efeitos, vozes e volumes.
- `src/game.js` coordena entradas de teclado, telas, campanha, ranking e loop.
- `jogar.html` é a versão autônoma, gerada por `py build.py` ou `python3 build.py` após editar o HTML, CSS ou JavaScript.

## Testes

Execute `node tests/simulate.cjs` para as simulações com sementes fixas e `node tests/compare_combat.cjs` para comparar cada passo com o commit `ea26ec4`. A comparação requer o histórico Git. Para os testes de navegador, instale Playwright com `py -m pip install playwright` e execute `py tests/test_browser.py`, `py tests/test_flow.py` e `py tests/test_presentation.py`. No Windows, os testes usam Chrome por padrão. Use `$env:IESGO_BROWSER='msedge'` no PowerShell para executar no Edge. Consulte o [relatório da V0.2](docs/RELATORIO-v0.2.md) e o [histórico de alterações](CHANGELOG.md).

## Atualizar o GitHub Pages

1. Regenere `jogar.html` com `py build.py` e valide `index.html` e `jogar.html` localmente.
2. Envie os arquivos atualizados para a fonte de publicação que o repositório já usa. Em **Settings → Pages**, mantenha a branch, a pasta e o domínio atuais. Se for a primeira publicação e os arquivos estiverem na raiz de `main`, selecione **Deploy from a branch**, **main** e **/ (root)**.
3. Depois do deploy, teste no endereço habitual. Mantenha o mesmo domínio e protocolo para que o navegador continue encontrando o ranking e as preferências.

[Documentação oficial de publicação no GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

As situações, falas e comportamentos são fictícios. Antes de divulgar publicamente, obtenha as autorizações adequadas para uso de nomes, aparência e marcas.
