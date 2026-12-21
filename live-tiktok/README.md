# Live no TikTok: League of Legends

Kit para a live: o bot `!j` que lê o chat em voz alta, os overlays do OBS, o layout vertical, o roteiro e a meta da cadeira.

---

## 1. Jogo: League of Legends

- **Você curte LoL.** Animação de verdade segura gente na live, e isso pesa mais que qualquer escolha de jogo.
- **As 2 skins novas são o gancho da primeira live.** Use no título: "estreando skin nova + vocês escolhem a build".
- **O chat participa durante a partida toda.** Dá para votar campeão, build e runa, e comentar a jogada. Valorant tem rounds rápidos e você precisa de concentração total, então sobra pouco tempo para ler e reagir ao chat.
- **Vale guardar Valorant para uma live de teste.** Depois de umas 4 lives de LoL, faça uma de Valorant e compare a média de espectadores e o tempo de permanência no painel do TikTok LIVE.

---

## 2. Bot `!j` (texto para voz)

### Opção A: TikFinity (a mais usada no TikTok, mais fácil de configurar)
1. Crie uma conta em https://tikfinity.zerody.one com o seu @ do TikTok.
2. Abra a live e, no TikFinity, clique em conectar.
3. Vá em **Text-to-Speech**: ative, escolha a voz em português e, em **tipo de comentário**, selecione **"só mensagens com comando"** com o comando `!j`.
4. Ative a **proteção contra spam** (limite por usuário e tamanho máximo).
5. Para o áudio entrar na live, deixe a aba do TikFinity aberta e capture o áudio dela no OBS ou no TikTok LIVE Studio.

> Confira os nomes exatos das opções no próprio app. A interface muda de vez em quando.

### Opção B: o nosso bot (pasta `bot-j/`), grátis e sob seu controle
Lê em voz alta só as mensagens que começam com `!j` e mostra cada uma num card na tela.

Proteções: só aceita `!j` + espaço (`!jogo` não dispara), cooldown de 20 s por pessoa, fila com no máximo 15, bloqueio de links, lista de palavras e usuários bloqueados, corte de "kkkkkkkk" e limite de 150 caracteres. Moderadores e usuários VIP não têm cooldown.

**Instalar (Windows, uma vez só):**
1. Instale o Node.js LTS: https://nodejs.org
2. Abra o terminal na pasta `live-tiktok/bot-j` e rode `npm install`.
3. Em `config.json`, confira o `usuarioTikTok` e preencha `palavrasBloqueadas` (palavrões, ofensas, seu nome completo, seu endereço...).

**Testar sem estar ao vivo:** rode `npm run teste`, abra http://localhost:3333/voz.html no Edge e digite `!j salve` no terminal.

**No dia da live:**
1. Abra a live primeiro e depois rode `npm start` (se ele não achar a live, tenta de novo sozinho).
2. **Voz:** abra http://localhost:3333/voz.html no **Edge**, que tem as vozes em português mais naturais (ex.: "Francisca"). Clique uma vez na página para liberar o som.
   - Teclas: **P** pula a mensagem, **L** limpa a fila, **Espaço** pausa.
   - No OBS: **Captura de áudio de aplicativo** → `msedge.exe`.
3. **Card na tela:** no OBS, adicione uma **Fonte de navegador** com `http://localhost:3333/overlay.html`, 1000×300.
4. **Meta da cadeira:** outra Fonte de navegador com `http://localhost:3333/meta.html`, 1000×170.

> Aviso: o bot usa o `tiktok-live-connector`, que **não é uma API oficial** do TikTok. Ele só lê o chat (não posta nada nem pede sua senha), mas pode parar de funcionar quando o TikTok muda alguma coisa. Se parar, rode `npm update` ou use o TikFinity no lugar.

---

## 3. Formato vertical (9:16, 1080×1920)

**Como transmitir:**
- **TikTok LIVE Studio** (PC): o caminho oficial. Monte a cena em modo retrato.
- **OBS com chave de transmissão:** só funciona se o TikTok liberar a chave para a sua conta. Se não liberar, use o LIVE Studio e adicione nele as mesmas fontes de navegador.

**Layout sugerido (de cima para baixo):**

| Faixa (px) | O que vai ali |
|---|---|
| 0–120 | deixe livre: o TikTok põe o seu nome e o número de espectadores aqui |
| 120–420 | câmera (rosto grande; a reação vende o corte) |
| 420–1150 | gameplay recortado: o centro da tela do LoL com zoom. Escondendo o HUD lateral, o campeão fica maior |
| 1150–1300 | barra da meta da cadeira |
| 1300–1450 | card do `!j` |
| 1450–1920 | **zona morta**: os comentários e os botões de presente do TikTok cobrem essa parte. Não coloque nada importante aqui |

Também evite os ~120 px da direita, onde ficam os ícones do TikTok. Bônus: uma segunda cena só com o mapa e o placar, para os momentos de morte e espera.

---

## 4. Como conseguir mais views no TikTok

1. **Constância.** Mesmo horário, 4 ou 5 vezes por semana, com pelo menos 1h30 por live. O TikTok distribui mais para lives longas e regulares.
2. **Horário.** Para o público BR de LoL, comece entre 19h e 20h. Depois de 3 semanas, ajuste pelo painel do LIVE Analytics.
3. **Título com gancho**, nunca só "jogando LoL". Exemplos:
   - "SKIN NOVA + VOCÊS ESCOLHEM MINHA BUILD 🔥"
   - "Se eu morrer, o chat escolhe meu próximo campeão"
   - "Meta da cadeira: me ajuda a sair dessa cadeira quebrada 😭"
4. **Os primeiros 3 segundos de quem entra.** Cumprimente pelo nome ("salve, fulano!") e repita o `!j` a cada ~10 minutos: "manda !j que o robô lê!".
5. **O chat manda no jogo.** Faça enquetes no LIVE (campeão, rota, build), desafios por meta de curtidas ("10 mil curtidas = só AP full") e o bot lendo `!j` nas mortes e nos tempos de espera.
6. **Antes da live:** poste um vídeo curto 1 a 2 horas antes (melhor jogada da semana ou a skin nova) e ative o **aviso de LIVE agendada** no perfil.
7. **Depois da live:** corte 3 a 5 clipes verticais de 15 a 40 s (jogada, raiva, `!j` engraçado) e poste nos dias seguintes. Os clipes trazem gente para a próxima live. Seu pipeline de corte com Whisper e FFmpeg serve direto para isso.
8. **Nada de tela parada.** Fila, tela de carregamento e morte são as horas de ler o `!j`, responder o chat e falar da meta.

---

## 5. Meta da cadeira com Live Pix

### Cadeira sugerida: ThunderX3 Yama1 (meta de R$ 1.200)
Pesquisei em vários rankings brasileiros de 2026 (não deu para consultar o ChatGPT daqui). A Yama1 é a que mais aparece como melhor custo-benefício:
- Custa ~R$ 1.070, nota 4,7 com 2,5 mil avaliações, pistão classe 4 e certificação BIFMA X5.1.
- A meta de **R$ 1.200** cobre a cadeira mais o frete. Com uma meta "realista", a galera vê a barra andar e doa mais.

| Opção | Preço aprox. | Para quem |
|---|---|---|
| Redragon Hela C214 | ~R$ 530 | meta rápida, de entrada |
| **ThunderX3 Yama1** | **~R$ 1.070** | **a recomendada** |
| PCYES Mad Racer V8 Turbo | ~R$ 1.440 | espuma D45, mais firme |
| Dazz Elite Pro | varia | aguenta até 140 kg |

> Os preços mudam toda semana e alguns desses sites usam link de afiliado. Confira o valor na loja antes de fechar a meta e ajuste `objetivo` em `bot-j/meta.json`.

### Configurar o Live Pix
1. Crie a conta em **livepix.gg** e conecte o seu Pix.
2. No painel do Live Pix, crie a **meta** ("Cadeira nova", R$ 1.200) e veja se ele oferece widget de meta ou alerta para o OBS. Se oferecer, use o dele: ele atualiza sozinho.
3. Se não tiver widget de meta, use o nosso `meta.html`: depois de cada doação, edite `"arrecadado"` em `bot-j/meta.json` e salve. A barra se atualiza em até 5 s.
4. Coloque o link do Live Pix na **bio** do TikTok e nas outras redes (YouTube, Twitch, Instagram).

### ⚠️ Cuidado com o Live Pix dentro da live do TikTok
As regras oficiais do TikTok tiram a live do **For You** quando o objetivo principal dela é levar o público para fora da plataforma, e algumas agências dizem que QR codes para sites externos também contam. Como o foco é **view no TikTok**:
- **Não** mostre QR code do Pix na live do TikTok e não fique pedindo Pix toda hora.
- Na tela, mostre só a barra da meta com "link na bio", de forma discreta. Isso eu não consegui confirmar se é permitido. Na dúvida, deixe só no perfil.
- **Na live do TikTok, use os presentes:** ative a **Meta de LIVE (LIVE Goal)** nativa com a cadeira como tema. Presente não tira alcance. É dinheiro dentro do TikTok e ainda conta para o algoritmo.
- O **Live Pix com QR code fica para Twitch e YouTube**, onde isso é normal.

---

## 6. Checklist do dia

- [ ] Vídeo curto de aquecimento postado 1 a 2 horas antes
- [ ] Título com gancho e capa com a skin nova
- [ ] `npm start` rodando e `voz.html` aberta no Edge (tocou o "Testar voz"?)
- [ ] Overlay `!j` e barra da meta aparecendo no OBS ou LIVE Studio
- [ ] Moderador de confiança no chat (ele fura o cooldown e ajuda a silenciar troll)
- [ ] Meta de LIVE (presentes) ativada no TikTok
- [ ] Gravação local ligada, para os cortes
- [ ] Água 😄
