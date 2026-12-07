# ⚽ Fut dos Gordo

Sorteio de times + cronômetro + placar da pelada. Site estático (HTML/CSS/JS puro), sem servidor e sem banco de dados — os jogadores ficam salvos no próprio celular (localStorage).

## Como funciona

1. **Jogadores** — adiciona os nomes (ou cola a lista do WhatsApp) e marca quem vai.
2. **Sortear times** — divide os confirmados em times de N (padrão 6). Se sobrar gente, o último time fica incompleto e completa com quem sair.
   - Opcional: dá estrelas (1–5) pra cada um e o sorteio equilibra os times.
3. **Partida** — cronômetro de 10 min; quem fizer 2 gols primeiro ganha. Acabou o tempo, vence quem tiver mais gols (empate: você escolhe quem fica).
   - **3 ou mais times:** ganhador fica, perdedor vai pro fim da fila, entra o próximo. Dá pra passar um time na frente na fila.
   - Se o time que entra estiver incompleto, o app oferece completar sorteando jogadores do time que saiu.
   - Empate com 3+ times: você escolhe quem fica (ou saem os dois).
   - Apita no fim, mantém a tela ligada e o tempo continua certo mesmo se fechar o app.

4. **Gols com autor** — ao tocar em GOL, escolhe quem marcou (ou "Sem autor").
5. **Estatísticas** — craque do dia, time do dia, artilharia (gols, vitórias, jogos por jogador), tabela dos times e todos os jogos com quem marcou. Dá pra mandar o resumo no grupo.

Tudo configurável na engrenagem ⚙️ (jogadores por time, minutos, gols).

## Rodar local

Abre o `index.html` no navegador. Pronto.

## Subir na Vercel (grátis)

1. Sobe esse repositório no GitHub.
2. Em vercel.com → **Add New → Project** → importa o repo.
3. Framework Preset: **Other**. Não precisa de build command nem output directory.
4. Deploy. 

No celular, abre o link e usa "Adicionar à tela inicial" pra virar app.
