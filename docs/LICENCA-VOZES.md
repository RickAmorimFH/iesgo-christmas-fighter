# Créditos das vozes sintéticas

Os 21 clipes de `src/voices.js` foram sintetizados para o jogo em português brasileiro com **tiny-voca-ptbr-kokoro**, de Aleph Santos. O pacote inclui os clipes em MP3 e os créditos. O modelo e os programas usados para gerar os clipes são ferramentas de produção. O jogo reproduz os MP3 localmente.

- Modelo Apache-2.0, revisão `1e7ed993260ecdd91552762f7403c00632bf5dab`. [Código, licença e créditos do modelo](https://github.com/Haple/tiny-voca-ptbr-kokoro/tree/1e7ed993260ecdd91552762f7403c00632bf5dab)
- O modelo usa como base técnica o projeto tiny-voca e foi treinado com fala sintética gerada pelo Kokoro-82M. [Ficha do modelo](https://huggingface.co/Haple/tiny-voca-ptbr-kokoro)
- A preparação dos clipes usou eSpeak NG para fonemas e FFmpeg para edição e codificação em MP3 mono de 24 kHz a 32 kbps. O efeito digital de Super Sandir foi aplicado ao áudio sintetizado de Sandir. [eSpeak NG](https://github.com/espeak-ng/espeak-ng) · [FFmpeg](https://ffmpeg.org/)

A atuação usa dois timbres do modelo com velocidade, altura e entonação ajustadas por personagem. As falas foram feitas com vozes sintéticas genéricas. O fallback usa as vozes locais em português fornecidas pelo navegador e pelo sistema operacional. Música, efeitos de impacto e reações curtas de combate são gerados pelo próprio jogo.
