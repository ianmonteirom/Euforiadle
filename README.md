# Euforiadle

Jogo diário de adivinhação com os personagens da campanha Euforia. Projeto de fã, sem vínculo oficial com Ordem Paranormal.

## Comandos

- `npm install`: prepara o projeto
- `npm run dev`: abre o jogo no computador
- `npm test`: roda os testes
- `npm run imagens`: gera as imagens do site a partir de `imagens-originais/<id>.png`
- `npm run focos`: escolhe o pedaço inicial do token de quem ainda não tem
- `npm run ordem`: atualiza a ordem do sorteio dos quatro modos sem mudar os dias passados
- `npm run ordem -- --zerar`: recomeça a ordem a partir de hoje (só antes do lançamento)
- `npm run build`: gera o site em `dist/`

## Editar ou incluir um personagem

1. Edite `src/data/personagens.json`. A idade é uma faixa de 10 anos, como `"30-40"`, e quem está na virada vai para a faixa de cima. Para um campo desconhecido, use `null` e ponha o nome do campo em `naoConfirmados`. `null` fora dessa lista quer dizer que o campo não se aplica.
2. Se houver imagem nova, salve em `imagens-originais/` com o `id` como nome e rode `npm run imagens`.
3. Escreva os quatro emojis do personagem em `src/data/emojis.json`, do mais vago ao mais revelador. O conjunto não pode repetir o de outra pessoa.
4. Se tiver uma fala marcante, escreva em `frase`, sem aspas. Quem fica com `null` não entra no modo Frase, e quem tem frase entra mesmo com `sorteavel` desligado.
5. Rode `npm run focos`, `npm run ordem` e `npm test`.

Para trocar o pedaço inicial de um token, mude os dois números dele em `src/data/focos.json`: são a posição do canto esquerdo e do topo do recorte, de 0 a 0.91. Se a imagem mudou, apague a linha e rode `npm run focos`.

## Aviso no Discord

`.github/workflows/avisar.yml` manda a mensagem no canal à meia-noite de Brasília, marcando everyone. O agendamento do GitHub atrasa horas, então ele é chamado de hora em hora a partir das 11:23. A primeira execução que chega depois das 18:24 fica esperando a meia-noite. Se nenhuma chegar a tempo, a primeira da madrugada ou da manhã avisa na hora. O dia já avisado fica marcado no cache do Actions e não se repete. O endereço do webhook fica no segredo `DISCORD_WEBHOOK` do repositório e nunca deve ir para o código.

Para testar, abra Actions, "Avisar no Discord", "Run workflow". Com "Marcar everyone" desligado, ninguém é marcado. O GitHub desliga agendamentos após 60 dias sem atividade no repositório; para religar, use "Enable workflow" na mesma página.

## Versões

O número segue `maior.menor.correção` e fica em `package.json`. O rodapé do jogo mostra a versão no ar, e o `CHANGELOG.md` conta o que mudou em cada uma.

- **Correção** (1.0.1): dado, imagem ou texto corrigido.
- **Menor** (1.1.0): personagem ou recurso novo.
- **Maior** (2.0.0): mudança grande nas regras.

Para lançar: atualize o `CHANGELOG.md`, rode `npm version patch` (ou `minor`, ou `major`) e envie com `git push --follow-tags`. Cada envio para `main` roda os testes e publica o site.
