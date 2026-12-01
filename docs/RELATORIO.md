# Relatório de implementação e validação — versão 0.1

## Decisões de projeto
Canvas 2D em vez de Phaser 3 para execução offline sem dependências. Renderização vetorial articulada em vez de spritesheets desenhadas quadro a quadro. Controles adicionais (S+J, S+L e toque duplo) resolvem lacunas do GDD. Fim de tempo compara proporção da vida, empate favorece adversário. Derrota restaura o checkpoint de início da batalha, não a campanha. Sandir tem 2 janelas de pendrive nos limiares 63% e 30% (ativadas quando livre de ataque e stun); Super Sandir tem uma em 48%. O pendrive representa uma gag fictícia, não um hábito real.

## Implementado
- Movimento, salto, agachamento, bloqueio, esquiva, ataques leves/fortes, aéreos, chute, agarrão e arremesso, energia e combo por janela temporal com buffer de golpe.
- Janelas de preparação, contato e recuperação, stun, dano parcial de defesa, partículas e tremor.
- Campanha com 3 lutas, 99 s, 1000 HP, recuperação +400, recomeço da fase em derrota.
- Três arenas e variante visual da terceira. Papai Noel pesado; João Gress com projéteis; Sandir com decisões adaptativas conforme frequência recente de golpes, fases e distância; Super Sandir com 1450 HP e rajada tripla exclusiva.
- Pendrive de 4 s, fumaça digital, aviso e vulnerabilidade; Fúria Acadêmica com 3 impactos, efeitos e enquadramento; especiais dos adversários com nomes e efeitos.
- Menu inicial (combinado), guia/tutorial, treino livre, personagens, introduções com retratos e falas, pausa, resultado, ranking, revanche e créditos/configurações.
- Cinco trilhas sintetizadas em tempo real (menu + quatro adversários), efeitos de combate e interface e fala sintética opcional em português; volumes independentes.
- Ranking local, tratamento de falhas de armazenamento, escape de conteúdo do apelido.

## Testes realizados
1. Sintaxe Node.js: os cinco módulos analisados sem erro.
2. Chromium headless: 5 verificações de interface/teclado e 15 verificações determinísticas de combate; todas passaram, sem exceção JavaScript capturada. Inclui pausa, retomada, defesa, agarrão, especial, supremo, projéteis, KO, tempo, combos e pendrive.
3. Fluxo de campanha no Chromium headless: 9 verificações passaram. Usou resultados de luta induzidos exclusivamente pelo teste para verificar transições, recuperação de 400 e teto de 1000, retry, três vitórias, desbloqueio, revanche e gravação de duas entradas em armazenamento simulado. Não é um playthrough humano completo.
4. Simulação Node.js: 48 combates com 12 sementes por adversário, bot de teste com estratégia de aproximação, defesa e ataque. Todos terminaram, todos os adversários foram derrotáveis pelo bot. A vida média restante do bot, incluindo derrotas, foi 902/806/642/152 para Santa/João/Sandir/Super Sandir. Vitórias: 12/12, 12/12, 12/12, 5/12. Não é garantia de dificuldade ideal em jogo humano.

## Problemas encontrados e tratados
- Política do Chromium neste ambiente bloqueou navegação para file://, HTTP local e domínio de teste. Testes UI executados carregando o HTML/CSS/JS diretamente no Chromium; armazenamento real não disponível naquele contexto, mock utilizado no teste de fluxo. A execução direta em navegador de usuário e persistência após fechar/reabrir ainda precisam ser conferidas.
- Combinação de dois socos pode sair do alcance devido ao recuo; o teste foi ajustado para J + K, combinação funcional e indicada no tutorial.
- Supremo inicialmente tinha um único impacto; foi ampliado para três impactos e o teste foi repetido.

## Limitações e próximas prioridades
- Arte vetorial em estilo cartoon simplificado; não é a ilustração HQ detalhada da referência. Personagens são articulados, não possuem 15 spritesheets individuais; algumas ações compartilham poses. Retratos são interpretações estilizadas, não cópias fotográficas.
- Cutscenes por retrato, diálogo e transição, sem vídeos ou cinemáticas totalmente animadas. Entrada e final são simplificados. Vozes dependem da síntese disponível no navegador e não foram validadas auditivamente; não há imitação de vozes reais. Trilhas procedurais, sem gravações musicais externas; não foram ouvidas em teste humano.
- Hitboxes aproximadas por distâncias horizontal/vertical, não polígonos individuais por membro. IA heurística usa histórico de ataques, não aprendizagem de máquina. O balanceamento precisa de testes com jogadores humanos. Duração pretendida de 5–10 minutos não foi confirmada; o bot venceu lutas em menos tempo.
- Não foram testados todos os navegadores, dispositivos, a qualidade auditiva nem a persistência do ranking após fechar/reabrir navegador real. Não considerar entrega como versão comercial final.
- O GDD v1.3 é a base do projeto; esta versão é um incremento jogável com campanha e revanche e não uma certificação integral dos critérios de arte, polimento e QA.
