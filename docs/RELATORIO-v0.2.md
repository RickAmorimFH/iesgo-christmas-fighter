# Relatório da versão 0.2

## Referência e problemas encontrados

A referência é o commit `ea26ec4`. Os testes originais foram repetidos a partir de uma cópia desse commit. Os únicos ajustes na cópia foram os caminhos do Chromium e das capturas, além do uso de UTF-8 no Windows. Passaram as 5 verificações de interface, as 15 de combate e as 9 de campanha, com zero exceções JavaScript. A versão pode ser recuperada em outra pasta com `git archive --format=zip -o ../IESGO-Christmas-Fighter-v0.1.zip ea26ec4`.

Na V0.1, o loop fornecia um intervalo variável à física e à IA. A fala usava uma voz padrão, juntava as duas falas da introdução e podia continuar depois de uma troca de tela. A maior parte dos impactos usava as mesmas partículas e o mesmo som. Os testes dependiam de caminhos absolutos do Linux e a persistência real após reabrir o navegador ainda estava pendente.

## Alterações

- **Vozes e som** — 21 MP3 em português brasileiro, com dois timbres sintéticos e ajustes de personagem. A voz de Super Sandir tem processamento digital. Há sequência de falas com destaque na legenda, pronúncia ajustada para termos do jogo, prioridade e limite de repetição em combate, cancelamento por cena e atenuação da música. Cada canal tem controle independente. Os impactos, bloqueios e especiais têm efeitos procedurais próprios. [Créditos das vozes](LICENCA-VOZES.md)
- **Comandos** — passos fixos de 1/60 s com interpolação visual. As combinações `S + J` e `S + L` são reconhecidas quando as teclas chegam no mesmo passo, inclusive se o golpe chegar primeiro. Teclas opostas se neutralizam, a repetição do sistema é ignorada e os comandos são limpos na pausa e na troca de foco. A janela de encadeamento e o buffer de um golpe da V0.1 continuam em uso.
- **Animação** — articulação do tronco e membros, poses de ataque por fase, defesa, esquiva, arremesso, aterrissagem, vitória e derrota. A expressão reage ao contexto e à vida baixa. O pendrive dourado vai da mão à boca, com fumaça digital e retorno à postura de combate.
- **Apresentação dos golpes** — rastros, ondas, tremor e pausa visual de impacto. A Fúria Acadêmica destaca seus três golpes. A Avalanche Natalina usa presentes e neve, a Tela Azul da Morte usa símbolos e falhas digitais, e Drop Database usa efeitos de SQL em azul ou roxo. A câmera, os efeitos e a pausa visual usam um relógio próprio. A vulnerabilidade, a defesa e os combos seguem o relógio da luta.
- **Interface e desempenho** — cache das partes estáticas das quatro arenas, quantidade limitada de impactos simultâneos, atualizações do HUD apenas quando o valor muda e menus mais legíveis em janelas estreitas. A preferência para reduzir efeitos e tremores é salva no navegador.

## Regressão de combate

As 48 lutas de `tests/simulate.cjs` mantiveram os mesmos resultados, exemplos e médias de vida restante. Um segundo conjunto de 48 lutas, em `tests/compare_combat.cjs`, comparou **43.160 passos** com a V0.1. Vida, energia, decisões da IA, tempos, posições, ataques, projéteis, pontuação e ordem dos sorteios coincidiram em cada passo. A comparação usa entradas reproduzíveis e passos de 60 Hz nas duas versões.

| Adversário | Vitórias do bot em cada versão | Vida média do bot |
|---|---:|---:|
| Papai Noel | 12/12 | 902 |
| João Gress | 12/12 | 806 |
| Sandir | 12/12 | 642 |
| Super Sandir | 5/12 | 152 |

O código de elenco, falas narrativas e parâmetros em `src/config.js` permaneceu intacto. Também foram preservados os desenhos de base, as quatro variantes de arena, as condições e a duração do pendrive, o ranking, a recuperação de até 400 HP, a campanha de três lutas, o treino e a revanche de 1.450 HP.

## Testes de navegador

As suítes passaram no Chrome e no Edge desktop em modo headless, no Windows, com zero exceções JavaScript nas execuções aprovadas.

| Suíte | Cobertura validada |
|---|---|
| `tests/test_browser.py` | 8 verificações de interface e teclado e 33 de combate. Incluem teclas simultâneas, pausa, cronômetro, defesa, dano, combos, especiais, limiares do pendrive, modo autônomo e caminhos relativos sob o subdiretório do projeto. |
| `tests/test_flow.py` | Três fases, derrota com tentativa na fase atual, recuperação de vida, desbloqueio e conclusão de Super Sandir. Ranking, desbloqueio e introduções vistas permaneceram após reabrir o navegador no mesmo perfil. Os desfechos dessas lutas foram induzidos pelo teste para isolar as transições. |
| `tests/test_presentation.py` | Combinação de teclas em ordem inversa, repetição, perda de foco, persistência das preferências, animação e sincronização no impacto. Validação da fala local com simulador e reprodução e interrupção dos MP3 no HTML autônomo com rede desativada. |

Uma execução concorrente no Chrome não observou o ataque pesado enquanto a animação estava ativa. O teste passou ao verificar o registro do ataque e rodar em sequência. Os 21 MP3 também foram decodificados individualmente e todos continham sinal de áudio.

## Desempenho observado

`tests/test_performance.py` comparou uma sequência de comandos em Chrome headless 158.0.8127.37, no Windows 11 com Intel Core i5-1135G7 e janela de 1440 × 900. A execução final teve sete impactos em cada versão e 7,41 s de combate na V0.1 e 7,42 s na V0.2.

| Medida | V0.1 | V0.2 |
|---|---:|---:|
| FPS médio observado | 96,9 | 117,5 |
| Intervalo mediano entre quadros | 8,4 ms | 8,3 ms |
| Percentil 95 do intervalo | 16,8 ms | 8,5 ms |
| Quadros com intervalo acima de 25 ms | 7 de 718 | 1 de 870 |

Em uma rodada anterior, com seis impactos em cada versão, a média ficou em 46,6 FPS na V0.1 e 76,7 FPS na V0.2. As duas rodadas mostram a variação das medições locais. Os valores em modo headless variam com a carga da máquina. A taxa de quadros em outros dispositivos, a percepção de fluidez por jogadores e a naturalidade das vozes em teste de escuta ainda precisam ser avaliadas. A hospedagem foi reproduzida localmente com caminhos relativos. A publicação remota no GitHub Pages está fora desta validação.

## Arquivos

- `src/audio.js`, `src/combat.js`, `src/game.js` e `src/art.js` contêm as alterações de áudio, simulação, interface e arte.
- `index.html`, `style.css`, `build.py` e `jogar.html` entregam a interface atualizada e a versão autônoma.
- `src/voices.js` contém os MP3 gerados e `docs/LICENCA-VOZES.md` registra sua procedência.
- `tests/browser_support.py`, `tests/test_browser.py`, `tests/test_flow.py`, `tests/test_presentation.py`, `tests/test_performance.py` e `tests/compare_combat.cjs` cobrem execução, regressão, apresentação e desempenho.
- `README.md`, `CHANGELOG.md` e este relatório documentam a entrega. `docs/GDD-v1.3.txt` e `docs/RELATORIO.md` continuam como referências da versão original.
