/* NEXUS CAOS · Idiomas (2.6): español (el original), inglés y portugués.
 * El juego se escribe en español. Esta capa traduce lo que se ve, nodo de texto por nodo de texto, con un diccionario
 * de frases, unos patrones para los textos con números y nombres, y la regla de partir por « · ». Si algo no está
 * en el diccionario, se queda en español: nunca rompe la pantalla. El motor y las reglas no cambian.
 * Uso: I18N.poner('en'|'pt'|'es'), I18N.t(texto), I18N.idioma. Se guarda en los ajustes (AJ.idioma). */
(function (raiz) {
  'use strict';
  // es | en | pt   (sin la puntuación del principio ni del final: «¡», «¿», «.», «!», «?», «…», «:» se conservan aparte)
  const FRASES = `
NEXUS CAOS|NEXUS CAOS|NEXUS CAOS
Activa JavaScript para jugar NEXUS CAOS|Turn on JavaScript to play NEXUS CAOS|Ative o JavaScript para jogar NEXUS CAOS
SOLO UN VERDADERO GANADOR|ONLY ONE TRUE WINNER|SÓ UM VERDADEIRO VENCEDOR
Jugar ya|Play now|Jogar já
tú + 3 bots|you + 3 bots|você + 3 bots
mismo mazo para todos|same deck for everyone|o mesmo baralho para todos
Nueva partida|New game|Novo jogo
modos y jugadores|modes and players|modos e jogadores
Multijugador|Multiplayer|Multijogador
Anotador|Scorekeeper|Anotador
Liga|League|Liga
Logros|Awards|Troféus
Reglas|Rules|Regras
Ajustes|Settings|Ajustes
Un juego de|A game by|Um jogo de
por|·|por
Logo Nexus Caos|Nexus Caos logo|Logo Nexus Caos
Reto del día|Daily challenge|Desafio do dia
Jugar el reto|Play the challenge|Jogar o desafio
Continuar reto|Continue challenge|Continuar desafio
ganaste|you won|você venceu
con Caos|with Caos|com Caos
igual|tie|empate
perdiste|you lost|você perdeu
Caos rival|rival Caos|Caos rival
fuera|out|fora
Volver|Back|Voltar
Clásico|Classic|Clássico
Familiar|Family|Família
Familiar y niños|Family and kids|Família e crianças
Combos|Combos|Combos
Solitario|Solitaire|Paciência
Fácil|Easy|Fácil
Normal|Normal|Normal
Difícil|Hard|Difícil
MAZO|DECK|MONTE
Mazo|Deck|Monte
EL MAZO|THE DECK|O MONTE
El Mazo|The Deck|O Monte
MESA|TABLE|MESA
Mesa|Table|Mesa
PARTIDA|ROUND|RODADA
Partida|Round|Rodada
partida|round|rodada
partidas|rounds|rodadas
META|GOAL|META
LA MESA ABRE CON|THE TABLE OPENS WITH|A MESA ABRE COM
TU TURNO|YOUR TURN|SUA VEZ
Tu turno|Your turn|Sua vez
Tú|You|Você
tú|you|você
Menú|Menu|Menu
Dirección|Direction|Direção
Reverso|Card back|Verso
Fuego|Fire|Fogo
Agua|Water|Água
Tierra|Earth|Terra
Aire|Air|Ar
Caos|Caos|Caos
Tao|Tao|Tao
Arde|Burns|Queima
Evapora|Evaporates|Evapora
Incendia|Ignites|Incendeia
Absorbe|Absorbs|Absorve
Apaga|Puts out|Apaga
Debilita|Weakens|Enfraquece
Seca|Dries|Seca
Vence|Beats|Vence
ÚLTIMA|LAST CARD|ÚLTIMA
Fin de la partida|End of the round|Fim da rodada
Fin del juego|End of the game|Fim do jogo
Logro desbloqueado|Award unlocked|Troféu desbloqueado
Jugador|Player|Jogador
Mano|Hand|Mão
Total|Total|Total
Siguiente partida|Next round|Próxima rodada
Salir|Quit|Sair
PTS|PTS|PTS
Pts|Pts|Pts
pts|pts|pts
pt|pt|pt
FUERA|OUT|FORA
Fuera|Out|Fora
Ver campeón|See the champion|Ver o campeão
El verdadero ganador|The true winner|O verdadeiro vencedor
REY DE REYES|KING OF KINGS|REI DOS REIS
Rey de reyes|King of kings|Rei dos reis
Compartir|Share|Compartilhar
Copiar|Copy|Copiar
Revancha|Rematch|Revanche
Inicio|Home|Início
campeón|champion|campeão
Campeón|Champion|Campeão
Tu resultado|Your result|Seu resultado
Practicar|Practice|Praticar
no cuenta|doesn't count|não conta
cartas físicas|physical cards|cartas físicas
Modo|Mode|Modo
Castigo con Caos|Caos penalty|Castigo com Caos
Según cartas|By cards|Pelas cartas
según cartas|by cards|pelas cartas
Caos según cartas|Caos by cards|Caos pelas cartas
Caos −3 a todos|Caos −3 to all|Caos −3 para todos
−3 a todos|−3 to all|−3 para todos
Empezar a anotar|Start scoring|Começar a anotar
Nombre|Name|Nome
Anotar partida|Score a round|Anotar rodada
Nuevo juego|New game|Novo jogo
Otros jugadores|Other players|Outros jogadores
ANOTAR|SCORE|ANOTAR
Cómo terminó|How did it end|Como terminou
Cierre (nadie)|Locked (nobody)|Fechamento (ninguém)
Guardar partida|Save round|Salvar rodada
Cancelar|Cancel|Cancelar
Con carta Caos|With a Caos card|Com carta Caos
No|No|Não
Sí, con Caos (+5)|Yes, with Caos (+5)|Sim, com Caos (+5)
Cartas que le quedaron a cada uno|Cards left in each hand|Cartas que sobraram com cada um
Partida anotada|Round scored|Rodada anotada
Partidas|Rounds|Rodadas
Deshacer la última|Undo the last one|Desfazer a última
Tiene la otra Caos|Holds the other Caos|Tem a outra Caos
Lanzar|Play|Jogar
toca otra vez para lanzar|tap again to play|toque de novo para jogar
Continuar partida|Continue game|Continuar jogo
Primera llama|First flame|Primeira chama
Gana tu primera partida|Win your first round|Vença sua primeira rodada
Caos total|Total Caos|Caos total
Gana una partida con una carta Caos|Win a round with a Caos card|Vença uma rodada com uma carta Caos
Salvado por el caos|Saved by Caos|Salvo pelo caos
Sálvate con la segunda carta Caos|Save yourself with the second Caos card|Salve-se com a segunda carta Caos
Gana 3 partidas seguidas|Win 3 rounds in a row|Vença 3 rodadas seguidas
Gana 5 partidas seguidas|Win 5 rounds in a row|Vença 5 rodadas seguidas
Cuatro elementos|Four elements|Quatro elementos
Gana una partida en la que jugaste los 4 elementos|Win a round in which you played all 4 elements|Vença uma rodada em que você jogou os 4 elementos
Gana un juego completo|Win a full game|Vença um jogo completo
Impecable|Flawless|Impecável
Sé campeón sin bajar nunca de 0|Be champion without ever dropping below 0|Seja campeão sem nunca ficar abaixo de 0
Remontada cósmica|Cosmic comeback|Virada cósmica
Sé campeón después de haber estado en −3 o menos|Be champion after being at −3 or lower|Seja campeão depois de ter estado em −3 ou menos
Mesa grande|Big table|Mesa grande
Sé campeón en una mesa de 8 o más jugadores|Be champion at a table of 8 or more players|Seja campeão numa mesa de 8 ou mais jogadores
Alquimista|Alchemist|Alquimista
Gana una partida en modo Combos|Win a round in Combos mode|Vença uma rodada no modo Combos
Contra el mazo|Against the deck|Contra o monte
Vence al mazo en Solitario|Beat the deck in Solitaire|Vença o monte na Paciência
En red|Online|Em rede
Termina una partida por LAN o Bluetooth|Finish a round over LAN or Bluetooth|Termine uma rodada por LAN ou Bluetooth
Reto cumplido|Challenge done|Desafio cumprido
Termina un Reto del día|Finish a Daily challenge|Termine um Desafio do dia
Constancia|Persistence|Constância
Juega el Reto del día 3 días seguidos|Play the Daily challenge 3 days in a row|Jogue o Desafio do dia 3 dias seguidos
Anotador oficial|Official scorekeeper|Anotador oficial
Anota una partida jugada con las cartas físicas|Score a round played with the physical cards|Anote uma rodada jogada com as cartas físicas
temporada|season|temporada
Una temporada entre amigos: cada juego completo (de 10 puntos) suma a la tabla, en la app o anotado con las cartas físicas|A season among friends: every full game (to 10 points) adds to the table, in the app or scored with the physical cards|Uma temporada entre amigos: cada jogo completo (de 10 pontos) soma na tabela, no app ou anotado com as cartas físicas
los demás 1|everyone else 1|os demais 1
descalificado 0|disqualified 0|desclassificado 0
Nombre de la liga|League name|Nome da liga
Empezar temporada|Start season|Começar temporada
juegos|games|jogos
juego|game|jogo
Todavía no hay juegos. Termina un juego completo (Clásico, Familiar o Combos) o anótalo con el Anotador|No games yet. Finish a full game (Classic, Family or Combos) or score it with the Scorekeeper|Ainda não há jogos. Termine um jogo completo (Clássico, Família ou Combos) ou anote-o com o Anotador
Cerrar temporada|Close season|Encerrar temporada
Temporadas pasadas|Past seasons|Temporadas passadas
Últimos juegos|Latest games|Últimos jogos
cartas|cards|cartas
carta|card|carta
Cartas|Cards|Cartas
Compartir tabla|Share table|Compartilhar tabela
Quitar el último juego|Remove the last game|Tirar o último jogo
Liga de amigos|Friends league|Liga de amigos
ANTES DE|BEFORE YOU|ANTES DE
EMPEZAR|START|COMEÇAR
Arde Aire · Evapora Agua · Incendia Tierra|Burns Air · Evaporates Water · Ignites Earth|Queima Ar · Evapora Água · Incendeia Terra
Vence a todo. Victoria inmediata: +5. Final total, nada puede detenerlo|Beats everything. Instant victory: +5. The total ending, nothing can stop it|Vence tudo. Vitória imediata: +5. Final total, nada pode detê-la
Edición Eclipse: es un remate, solo se lanza cuando te quedan 2 cartas o menos|Eclipse edition: it's a finisher, you can only play it with 2 cards or fewer left|Edição Eclipse: é um arremate, só se joga quando restam 2 cartas ou menos
Toca una carta resaltada para lanzarla. Si no tienes ninguna, estás cerrado: roba 1 o 2 cartas, y si alguna te sirve, juégala. Quédate sin cartas para ganar|Tap a highlighted card to play it. If you have none, you're blocked: draw 1 or 2 cards, and if one fits, play it. Run out of cards to win|Toque numa carta destacada para jogá-la. Se não tiver nenhuma, você está travado: compre 1 ou 2 cartas e, se alguma servir, jogue-a. Fique sem cartas para vencer
A jugar|Let's play|Vamos jogar
El original: 3 cartas, ganar +2 (con Caos +5). A 10 eres campeón; en −5 quedas fuera|The original: 3 cards, a win is +2 (with Caos +5). At 10 you're champion; at −5 you're out|O original: 3 cartas, vencer dá +2 (com Caos +5). Com 10 você é campeão; com −5 está fora
Sin Caos, nadie queda fuera y el marcador no baja de 0|No Caos, nobody is out and the score never drops below 0|Sem Caos, ninguém fica fora e o placar não fica abaixo de 0
2 a 6 jugadores, 6 cartas, tope 9. Combina dos elementos en una jugada|2 to 6 players, 6 cards, cap 9. Combine two elements in one play|2 a 6 jogadores, 6 cartas, limite 9. Combine dois elementos numa jogada
Tú contra el mazo: gana quien ponga primero 3 cartas|You against the deck: whoever lays down 3 cards first wins|Você contra o monte: vence quem puser 3 cartas primeiro
Humano|Human|Humano
Bot|Bot|Bot
Izq → Der|Left → Right|Esq → Dir
Der → Izq|Right → Left|Dir → Esq
Al azar|Random|Aleatório
Con las 2 cartas Caos|With both Caos cards|Com as 2 cartas Caos
Castigo cuando ganan con Caos|Penalty when someone wins with Caos|Castigo quando vencem com Caos
Según cartas (−1/−2/−3)|By cards (−1/−2/−3)|Pelas cartas (−1/−2/−3)
Si todos pasan, sale carta nueva|If everyone passes, a new card comes out|Se todos passarem, sai carta nova
Empezar|Start|Começar
Tipo|Type|Tipo
Nivel|Level|Nível
Quitar|Remove|Tirar
CÓMO SE|HOW TO|COMO SE
JUEGA|PLAY|JOGA
Gana la partida quien se queda sin cartas primero. Gana el juego quien llega a 10 puntos|The first to run out of cards wins the round. The first to reach 10 points wins the game|Vence a rodada quem ficar sem cartas primeiro. Vence o jogo quem chegar a 10 pontos
Quién vence a quién|Who beats whom|Quem vence quem
QUIÉN VENCE|WHO BEATS|QUEM VENCE
El mismo elemento no vence a sí mismo|An element never beats itself|O mesmo elemento não vence a si mesmo
La partida abre con una carta del mazo|The round opens with a card from the deck|A rodada abre com uma carta do monte
Lanza una carta que se sobreponga a la de la mesa|Play a card that beats the one on the table|Jogue uma carta que vença a da mesa
Se reparten 3 cartas|3 cards are dealt|São distribuídas 3 cartas
Si estás cerrado (ninguna te sirve) tomas 1 o 2 cartas del mazo, aunque ya tengas 3|If you're blocked (none fits) you draw 1 or 2 cards from the deck, even if you already hold 3|Se estiver travado (nenhuma serve) você compra 1 ou 2 cartas do monte, mesmo que já tenha 3
Si después de robar una carta te sirve, debes jugarla; si no, pasa el turno|If a card fits after drawing, you must play it; if not, pass|Se depois de comprar uma carta servir, você deve jogá-la; se não, passe a vez
Si todos pasan y vuelve a quien puso la carta, sale una carta nueva del mazo|If everyone passes and it comes back to whoever laid the card, a new card comes from the deck|Se todos passarem e voltar a quem pôs a carta, sai uma carta nova do monte
Si se acaba el mazo, se barajan las cartas de la mesa|If the deck runs out, the table cards are shuffled|Se o monte acabar, as cartas da mesa são embaralhadas
Puntos|Points|Pontos
Al terminar|At the end|Ao terminar
Con Caos|With Caos|Com Caos
Ganador (0 cartas)|Winner (0 cards)|Vencedor (0 cartas)
4 cartas o más|4 cards or more|4 cartas ou mais
O −3 a todos, según el ajuste. Se resta aunque tengas 0: en −5 quedas descalificado; con 10 eres el campeón, el rey de reyes|Or −3 to everyone, depending on the setting. It's subtracted even if you have 0: at −5 you're disqualified; at 10 you're the champion, the king of kings|Ou −3 para todos, conforme o ajuste. Desconta mesmo que você tenha 0: com −5 você é desclassificado; com 10 é o campeão, o rei dos reis
Cierre por lógica|Locked by logic|Fechamento por lógica
CIERRE POR LÓGICA|LOCKED BY LOGIC|FECHAMENTO POR LÓGICA
Si da una vuelta completa sin que nadie pueda jugar ni robar, la partida se cierra sin ganador: 1 carta no pierde, 2 cartas −1, 3 cartas −2|If a full lap goes by with nobody able to play or draw, the round closes without a winner: 1 card loses nothing, 2 cards −1, 3 cards −2|Se der uma volta completa sem que ninguém possa jogar nem comprar, a rodada fecha sem vencedor: 1 carta não perde, 2 cartas −1, 3 cartas −2
Modos|Modes|Modos
el original|the original|o original
sin Caos, nadie queda fuera, no baja de 0, solo pierde 1 quien quede con 3|no Caos, nobody is out, the score never drops below 0, only whoever is left with 3 loses 1|sem Caos, ninguém fica fora, não fica abaixo de 0, só perde 1 quem ficar com 3
(2–6): 6 cartas, tope 9; con n cartas al final pierdes n (1 carta no pierde)|(2–6): 6 cards, cap 9; with n cards at the end you lose n (1 card loses nothing)|(2–6): 6 cartas, limite 9; com n cartas no final você perde n (1 carta não perde)
Tú contra el mazo. Se parte la baraja en dos mitades de 25 (24 sin Caos). Mitad 1: tu mazo auxiliar, de ahí sale la carta inicial y las que robas. Mitad 2: sacas tus 3 cartas y el resto es el mazo rival (22, o 21 sin Caos). El mazo rival sale primero: voltea su carta; si se sobrepone a la mesa la pone, si es repetida (o no se sobrepone) la aparta y sigues tú. Gana quien gaste primero sus 3 cartas: la carta ganadora siempre es la 4ª, 5ª o 6ª de la mesa, contando la inicial|You against the deck. The pack is split into two halves of 25 (24 without Caos). Half 1: your spare deck; the opening card and the cards you draw come from it. Half 2: you take your 3 cards and the rest is the rival deck (22, or 21 without Caos). The rival deck goes first: it flips its card; if it beats the table it lays it down, if it's a repeat (or doesn't beat it) it sets it aside and it's your move. Whoever spends their 3 cards first wins: the winning card is always the 4th, 5th or 6th on the table, counting the opening one|Você contra o monte. O baralho é dividido em duas metades de 25 (24 sem Caos). Metade 1: seu monte auxiliar, de onde saem a carta inicial e as que você compra. Metade 2: você tira suas 3 cartas e o resto é o monte rival (22, ou 21 sem Caos). O monte rival joga primeiro: vira sua carta; se vencer a mesa, a põe; se for repetida (ou não vencer), a separa e é sua vez. Vence quem gastar primeiro suas 3 cartas: a carta vencedora é sempre a 4ª, 5ª ou 6ª da mesa, contando a inicial
COMBOS|COMBOS|COMBOS
Oxígeno maligno|Wicked oxygen|Oxigênio maligno
Lodo|Mud|Lodo
Fogata máxima|Max bonfire|Fogueira máxima
Evaporación masiva|Mass evaporation|Evaporação em massa
Vendaval|Gale|Vendaval
Tormenta|Storm|Tempestade
Mesa limpia: si todos pasan y el turno vuelve a quien puso la carta, sale una nueva del mazo|Clean table: if everyone passes and the turn returns to whoever laid the card, a new one comes from the deck|Mesa limpa: se todos passarem e a vez voltar a quem pôs a carta, sai uma nova do monte
Extras|Extras|Extras
El ganador tira primero la siguiente partida para mantener su racha; el que pierde reparte. Las partidas ganadas se cuentan para presumir|The winner leads the next round to keep their streak; the loser deals. Rounds won are counted for bragging rights|O vencedor começa a próxima rodada para manter a sequência; quem perde distribui. As rodadas vencidas contam para se gabar
Tu nombre|Your name|Seu nome
Sonido|Sound|Som
Música|Music|Música
Vibración|Vibration|Vibração
Reducir animaciones|Reduce animations|Reduzir animações
Siguiente partida automática|Automatic next round|Próxima rodada automática
Lanzar con un solo toque|Play with a single tap|Jogar com um só toque
Velocidad de los bots|Bot speed|Velocidade dos bots
Lenta|Slow|Lenta
Rápida|Fast|Rápida
Reverso de las cartas|Card back|Verso das cartas
Gama baja|Low|Simples
Gama media|Medium|Médio
Gama alta|High|Alto
Bot de pruebas|Test bot|Robô de testes
Ejecutar bot de pruebas|Run the test bot|Rodar o robô de testes
Tus datos|Your data|Seus dados
Historial|History|Histórico
aún no hay juegos terminados|no finished games yet|ainda não há jogos terminados
Exportar|Export|Exportar
Importar|Import|Importar
Borrar datos guardados|Delete saved data|Apagar dados salvos
Privacidad: tus datos se quedan en este dispositivo. El juego no tiene cuentas, publicidad ni analítica, y no envía nada a ningún servidor. Política completa: juanfeliperico369-stack.github.io/unonexus/privacidad.html|Privacy: your data stays on this device. The game has no accounts, ads or analytics, and sends nothing to any server. Full policy (in Spanish): juanfeliperico369-stack.github.io/unonexus/privacidad.html|Privacidade: seus dados ficam neste dispositivo. O jogo não tem contas, publicidade nem análise, e não envia nada a nenhum servidor. Política completa (em espanhol): juanfeliperico369-stack.github.io/unonexus/privacidad.html
Edición normal|Standard edition|Edição normal
Edición completa|Full edition|Edição completa
OneZero por Infinite Tree|OneZero by Infinite Tree|OneZero por Infinite Tree
Idioma|Language|Idioma
BOT DE PRUEBAS|TEST BOT|ROBÔ DE TESTES
Probando reglas, puntajes y pantallas|Testing rules, scores and screens|Testando regras, pontuações e telas
Cerrar|Close|Fechar
sin internet|no internet|sem internet
Crear sala|Create room|Criar sala
soy el anfitrión|I'm the host|sou o anfitrião
Unirme|Join|Entrar
tengo un código|I have a code|tenho um código
1 · El anfitrión crea la sala e invita · 2 · El invitado escanea o pega el código · 3 · El invitado muestra su respuesta · 4 · El anfitrión la escanea o pega · ¡Listo!|1 · The host creates the room and invites · 2 · The guest scans or pastes the code · 3 · The guest shows their reply · 4 · The host scans or pastes it · Done!|1 · O anfitrião cria a sala e convida · 2 · O convidado escaneia ou cola o código · 3 · O convidado mostra sua resposta · 4 · O anfitrião a escaneia ou cola · Pronto!
El modo Bluetooth funciona en la|Bluetooth mode works in the|O modo Bluetooth funciona no
app Android (APK)|Android app (APK)|app Android (APK)
Los navegadores no permiten conectar dos celulares por Bluetooth|Browsers can't connect two phones over Bluetooth|Os navegadores não permitem conectar dois celulares por Bluetooth
Alternativa en el navegador|Browser alternative|Alternativa no navegador
en el celular anfitrión activa «Compartir Internet por Bluetooth» (anclaje Bluetooth), conecta el otro celular a esa red y usa la sección Wi-Fi|on the host phone turn on Bluetooth tethering, connect the other phone to that network and use the Wi-Fi section|no celular anfitrião ative o «Compartilhar internet via Bluetooth» (ancoragem Bluetooth), conecte o outro celular a essa rede e use a seção Wi-Fi
Una carta suelta no vence a un combo. Toca 2 cartas para combinarlas|A single card doesn't beat a combo. Tap 2 cards to combine them|Uma carta solta não vence um combo. Toque em 2 cartas para combiná-las
Crear sala Bluetooth|Create Bluetooth room|Criar sala Bluetooth
anfitrión|host|anfitrião
Unirme por Bluetooth|Join over Bluetooth|Entrar por Bluetooth
celulares emparejados|paired phones|celulares pareados
Antes, empareja los celulares en Ajustes del sistema → Bluetooth. Hasta 7 invitados por Bluetooth|First pair the phones in System settings → Bluetooth. Up to 7 guests over Bluetooth|Antes, pareie os celulares em Configurações do sistema → Bluetooth. Até 7 convidados por Bluetooth
+ Invitar Wi-Fi|+ Invite over Wi-Fi|+ Convidar Wi-Fi
Abrir también por Bluetooth|Also open over Bluetooth|Abrir também por Bluetooth
Salir de la sala|Leave the room|Sair da sala
abriendo|opening|abrindo
sala abierta|room open|sala aberta
los invitados emparejados tocan «Unirme por Bluetooth»|paired guests tap «Join over Bluetooth»|os convidados pareados tocam «Entrar por Bluetooth»
conectado|connected|conectado
UNIRME POR|JOIN OVER|ENTRAR POR
Elige el celular del anfitrión (debe haber tocado «Crear sala Bluetooth»)|Pick the host's phone (they must have tapped «Create Bluetooth room»)|Escolha o celular do anfitrião (ele deve ter tocado em «Criar sala Bluetooth»)
Conectado. Esperando a que el anfitrión empiece|Connected. Waiting for the host to start|Conectado. Esperando o anfitrião começar
Te sirve! Debes jugar una carta resaltada|It fits! You must play a highlighted card|Serve! Você deve jogar uma carta destacada
Estás cerrado: roba 1 o 2 cartas (más cartas, más opciones… y más castigo si pierdes)|You're blocked: draw 1 or 2 cards (more cards, more options… and a bigger penalty if you lose)|Você está travado: compre 1 ou 2 cartas (mais cartas, mais opções… e mais castigo se perder)
Estás cerrado|You're blocked|Você está travado
y el mazo está vacío|and the deck is empty|e o monte está vazio
No te sirvió: pasa el turno|It didn't fit: pass|Não serviu: passe a vez
Pasar turno|Pass|Passar a vez
Pasar|Pass|Passar
Robar|Draw|Comprar
+ Jugador|+ Player|+ Jogador
+ Bot|+ Bot|+ Bot
+ Humano|+ Human|+ Humano
FINAL TOTAL|TOTAL ENDING|FINAL TOTAL
final total|total ending|final total
Tormenta del caos|Storm of Caos|Tempestade do caos
MESA LIMPIA: SALE|CLEAN TABLE: NEW CARD|MESA LIMPA: SAI
Tienes CAOS|You have CAOS|Você tem CAOS
Tu CAOS es un remate: lánzala con 2 cartas o menos|Your CAOS is a finisher: play it with 2 cards or fewer|Sua CAOS é um arremate: jogue-a com 2 cartas ou menos
Toca 1 o 2 cartas y lanza|Tap 1 or 2 cards and play|Toque em 1 ou 2 cartas e jogue
queda descalificado|is disqualified|fica desclassificado
GANASTE|YOU WON|VOCÊ VENCEU
GANA EL MAZO|THE DECK WINS|O MONTE VENCE
EMPATE|TIE|EMPATE
SIN CAMPEÓN|NO CHAMPION|SEM CAMPEÃO
Sin campeón|No champion|Sem campeão
Todos fuera|Everyone's out|Todos fora
Nadie pudo jugar ni robar en una vuelta completa: no hay ganador y se castiga por cartas|Nobody could play or draw for a full lap: there's no winner and cards are penalized|Ninguém pôde jogar nem comprar numa volta completa: não há vencedor e se castiga pelas cartas
Una carta Caos decidió la batalla|A Caos card decided the battle|Uma carta Caos decidiu a batalha
El mazo rival se agotó: gana quien gastó más cartas|The rival deck ran out: whoever spent more cards wins|O monte rival acabou: vence quem gastou mais cartas
Gastaste tus 3 cartas primero|You spent your 3 cards first|Você gastou suas 3 cartas primeiro
El mazo gastó sus 3 cartas primero|The deck spent its 3 cards first|O monte gastou suas 3 cartas primeiro
Marcador|Scoreboard|Placar
Pasa el dispositivo a|Pass the device to|Passe o aparelho para
Pausar|Pause|Pausar
Pausa|Paused|Pausa
MENÚ|MENU|MENU
Seguir jugando|Keep playing|Continuar jogando
Guardar y salir|Save and quit|Salvar e sair
Esperando al anfitrión|Waiting for the host|Esperando o anfitrião
CAMINO A LA|ROAD TO THE|CAMINHO PARA A
CORONA|CROWN|COROA
Rojo: zona negativa. En −5 quedas fuera; con 10 eres el rey de reyes|Red: negative zone. At −5 you're out; at 10 you're the king of kings|Vermelho: zona negativa. Com −5 você está fora; com 10 é o rei dos reis
Gana quien llegue a 10|First to 10 wins|Vence quem chegar a 10
No es tu turno|It's not your turn|Não é sua vez
Espera tu turno|Wait for your turn|Espere sua vez
Esa jugada no vence a la mesa|That play doesn't beat the table|Essa jogada não vence a mesa
No se sobrepone a la mesa|It doesn't beat the table|Não vence a mesa
Ya robaste este turno|You already drew this turn|Você já comprou nesta vez
Tienes jugada: no estás cerrado|You have a play: you're not blocked|Você tem jogada: não está travado
Tienes jugada: debes jugar una carta|You have a play: you must play a card|Você tem jogada: deve jogar uma carta
Estás cerrado: debes robar|You're blocked: you must draw|Você está travado: deve comprar
No puedes robar|You can't draw|Você não pode comprar
La Caos es un remate: lánzala cuando te queden 2 cartas o menos|The Caos is a finisher: play it when you have 2 cards or fewer|A Caos é um arremate: jogue-a quando restarem 2 cartas ou menos
Esa carta no está en tu mano|That card isn't in your hand|Essa carta não está na sua mão
Esa combinación no existe|That combination doesn't exist|Essa combinação não existe
No hay una partida guardada válida|There's no valid saved game|Não há um jogo salvo válido
Datos exportados|Data exported|Dados exportados
Datos importados|Data imported|Dados importados
Archivo demasiado grande|File too large|Arquivo grande demais
no es un archivo de Nexus Caos|it's not a Nexus Caos file|não é um arquivo do Nexus Caos
Borrar partida guardada, ajustes y récord|Delete saved game, settings and record|Apagar jogo salvo, ajustes e recorde
Empezar un juego nuevo con los mismos jugadores|Start a new game with the same players|Começar um jogo novo com os mesmos jogadores
Quitar de la liga el último juego|Remove the last game from the league|Tirar da liga o último jogo
Resultado copiado|Result copied|Resultado copiado
No se pudo copiar|Couldn't copy|Não foi possível copiar
Código copiado|Code copied|Código copiado
Copiar código|Copy code|Copiar código
Escanear con la cámara|Scan with the camera|Escanear com a câmera
O pega el código|Or paste the code|Ou cole o código
Conectar|Connect|Conectar
Invitado|Guest|Convidado
Error de conexión|Connection error|Erro de conexão
Se perdió la conexión con el anfitrión|The connection to the host was lost|A conexão com o anfitrião caiu
Conectando|Connecting|Conectando
Bluetooth solo en la app Android|Bluetooth only in the Android app|Bluetooth só no app Android
Concede el permiso de Bluetooth y vuelve a tocar|Grant the Bluetooth permission and tap again|Conceda a permissão de Bluetooth e toque de novo
Activa el Bluetooth y vuelve a tocar|Turn on Bluetooth and tap again|Ative o Bluetooth e toque de novo
Este dispositivo no tiene Bluetooth|This device has no Bluetooth|Este dispositivo não tem Bluetooth
No se pudo conectar por Bluetooth|Couldn't connect over Bluetooth|Não foi possível conectar por Bluetooth
Este navegador no permite conexiones directas (WebRTC). Prueba con Chrome, Edge o Firefox actualizados|This browser doesn't allow direct connections (WebRTC). Try an up-to-date Chrome, Edge or Firefox|Este navegador não permite conexões diretas (WebRTC). Tente com Chrome, Edge ou Firefox atualizados
Este navegador no admite Wi-Fi directo (WebRTC)|This browser doesn't support direct Wi-Fi (WebRTC)|Este navegador não suporta Wi-Fi direto (WebRTC)
Escanea o pega el código del anfitrión|Scan or paste the host's code|Escaneie ou cole o código do anfitrião
UNIRME|JOIN|ENTRAR
Pide al anfitrión que toque «+ Invitar» y te muestre su código|Ask the host to tap «+ Invite» and show you their code|Peça ao anfitrião que toque em «+ Convidar» e mostre o código
INVITAR|INVITE|CONVIDAR
Preparando código|Preparing code|Preparando código
Paso 1: el invitado escanea o pega este código|Step 1: the guest scans or pastes this code|Passo 1: o convidado escaneia ou cola este código
Paso 2: su respuesta|Step 2: their reply|Passo 2: a resposta
Pega o escanea el código|Paste or scan the code|Cole ou escaneie o código
Esperando a que el anfitrión lea tu respuesta|Waiting for the host to read your reply|Esperando o anfitrião ler sua resposta
TU RESPUESTA|YOUR REPLY|SUA RESPOSTA
Muéstrale este código al anfitrión para que lo escanee o pegue|Show this code to the host so they can scan or paste it|Mostre este código ao anfitrião para que ele o escaneie ou cole
Listo|Done|Pronto
Pega o escanea la respuesta|Paste or scan the reply|Cole ou escaneie a resposta
Sin nombre|No name|Sem nome
No hay celulares emparejados. Emparéjalos en Ajustes del sistema → Bluetooth y vuelve aquí|No paired phones. Pair them in System settings → Bluetooth and come back here|Não há celulares pareados. Pareie-os em Configurações do sistema → Bluetooth e volte aqui
código demasiado largo|code too long|código longo demais
código dañado|damaged code|código danificado
no es un código de Nexus Caos|it's not a Nexus Caos code|não é um código do Nexus Caos
esa respuesta es de otra invitación|that reply belongs to another invitation|essa resposta é de outro convite
no es una invitación de anfitrión|it's not a host invitation|não é um convite de anfitrião
Nadie|Nobody|Ninguém
nadie|nobody|ninguém
EL MAZO SACA|THE DECK DRAWS|O MONTE TIRA
REPETIDA|REPEAT|REPETIDA
SE APARTA|SET ASIDE|SEPARADA
SIGUES TÚ|YOUR MOVE|SUA VEZ
EL MAZO SE AGOTÓ|THE DECK RAN OUT|O MONTE ACABOU
PUESTAS|LAID|POSTAS
APARTADAS|ASIDE|SEPARADAS
Apartadas|Aside|Separadas
AUXILIAR|SPARE|AUXILIAR
RIVAL|RIVAL|RIVAL
PASA (CERRADO)|PASSES (BLOCKED)|PASSA (TRAVADO)
VENCE A|BEATS|VENCE
Récord solitario|Solitaire record|Recorde na paciência
Fecha|Date|Data
Eclipse|Eclipse|Eclipse
Original|Original|Original
ECLIPSE|ECLIPSE|ECLIPSE
Todo arde|Everything burns|Tudo queima
Ceniza para todos|Ashes for everyone|Cinzas para todos
Nadie apaga esta llama|Nobody puts out this flame|Ninguém apaga esta chama
Que arda el universo|Let the universe burn|Que o universo queime
Una chispa me queda|One spark left|Me resta uma faísca
Casi en llamas|Almost ablaze|Quase em chamas
Me apagaron|They put me out|Me apagaram
La marea siempre vuelve|The tide always returns|A maré sempre volta
Fluir es ganar|To flow is to win|Fluir é vencer
Gota a gota|Drop by drop|Gota a gota
Diluvio cósmico|Cosmic flood|Dilúvio cósmico
Una gota más|One more drop|Mais uma gota
Ya casi desemboco|Almost at the sea|Já quase deságuo
Me evaporé|I evaporated|Evaporei
Ni me viste pasar|You didn't even see me pass|Nem me viu passar
Ligero como el viento|Light as the wind|Leve como o vento
Soplo y listo|One gust and done|Um sopro e pronto
Un soplo y termino|One gust and I'm done|Um sopro e termino
Me lleva el viento|The wind carries me off|O vento me leva
Me disipé|I faded away|Me dissipei
Firme como roca|Solid as rock|Firme como rocha
Paciencia de montaña|A mountain's patience|Paciência de montanha
Echo raíces en la cima|I take root at the top|Crio raízes no topo
Terremoto|Earthquake|Terremoto
Una piedra me falta|One stone to go|Falta uma pedra
Firme hasta el final|Steady to the end|Firme até o fim
Me desmoroné|I crumbled|Desmoronei
Nexus Caos|Nexus Caos|Nexus Caos
coronas|crowns|coroas
corona|crown|coroa
`;
  // Patrones: [expresión, inglés, portugués]. $1… se traducen antes de entrar (los nombres quedan iguales).
  // Las filas con «Tú» van antes que la general: «YOU ARE», no «YOU IS».
  const ORD = n => { n = +n; const d = n % 100; return n + (d > 10 && d < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'); };
  const PATRONES = [
    [/^«([^»]+)» — (.+)$/, '«$1» — $2', '«$1» — $2'],
    [/^Reto del día #(\d+)$/i, 'Daily challenge #$1', 'Desafio do dia #$1'],
    [/^Reto #(\d+)$/i, 'Challenge #$1', 'Desafio #$1'],
    [/^racha (\d+) días?$/i, 'streak $1 days', 'sequência $1 dias'],
    [/^mejor (\d+)$/i, 'best $1', 'melhor $1'],
    [/^Próximo reto en (\d+) h (\d+) min$/i, 'Next challenge in $1 h $2 min', 'Próximo desafio em $1 h $2 min'],
    [/^([★♛☯]) (-?\d+) (.+)$/, '$1 $2 $3', '$1 $2 $3'],
    [/^Las mismas barajas para todos hoy: tú contra (.+) y ([^,]+), modo (.+)$/i, 'The same decks for everyone today: you against $1 and $2, $3 mode', 'Os mesmos baralhos para todos hoje: você contra $1 e $2, modo $3'],
    [/^RACHA ×(\d+)$/i, 'STREAK ×$1', 'SEQUÊNCIA ×$1'],
    [/^REPARTE (TÚ)$/i, 'YOU DEAL', 'VOCÊ DISTRIBUI'],
    [/^REPARTE (.+)$/i, '$1 DEALS', '$1 DISTRIBUI'],
    [/^INICIA (TÚ)$/i, 'YOU START', 'VOCÊ COMEÇA'],
    [/^INICIA (.+)$/i, '$1 STARTS', '$1 COMEÇA'],
    [/^Reparte: (.+)$/i, 'Deals: $1', 'Distribui: $1'],
    [/^Inicia: (.+)$/i, 'Starts: $1', 'Começa: $1'],
    [/^Tienes CAOS! (.+)$/, 'You have CAOS! $1', 'Você tem CAOS! $1'],
    [/^Para vencer a ([^:]+): (.+)$/i, 'To beat $1: $2', 'Para vencer $1: $2'],
    [/^(TÚ) ESTÁ CERRADO Y ROBA (\d+)$/i, 'YOU ARE BLOCKED AND DRAW $2', 'VOCÊ ESTÁ TRAVADO E COMPRA $2'],
    [/^(.+) ESTÁ CERRADO Y ROBA (\d+)$/i, '$1 IS BLOCKED AND DRAWS $2', '$1 ESTÁ TRAVADO E COMPRA $2'],
    [/^(TÚ) CEDE EL TURNO$/i, 'YOU PASS', 'VOCÊ PASSA A VEZ'],
    [/^(.+) CEDE EL TURNO$/i, '$1 PASSES', '$1 PASSA A VEZ'],
    [/^(TÚ) LANZA$/i, 'YOU PLAY', 'VOCÊ JOGA'],
    [/^(.+) LANZA$/i, '$1 PLAYS', '$1 JOGA'],
    [/^GANA (TÚ)$/i, 'YOU WIN', 'VOCÊ VENCE'],
    [/^GANA (.+)$/i, '$1 WINS', '$1 VENCE'],
    [/^Turno de (.+)$/i, "$1's turn", 'Vez de $1'],
    [/^CAOS! (.+) \+5$/, 'CAOS! $1 +5', 'CAOS! $1 +5'],
    [/^está a (\d+) de quedar fuera$/i, '— $1 from elimination', 'está a $1 de ficar fora'],
    [/^está a (\d+) de la corona$/i, '— $1 from the crown', 'está a $1 da coroa'],
    [/^queda descalificado \((-?\d+)\)$/i, 'is disqualified ($1)', 'fica desclassificado ($1)'],
    [/^Racha ×(\d+): (Tú) gana (\d+) partidas seguidas$/i, 'Streak ×$1: you win $3 rounds in a row', 'Sequência ×$1: você vence $3 rodadas seguidas'],
    [/^Racha ×(\d+): (.+) gana (\d+) partidas seguidas$/i, 'Streak ×$1: $2 wins $3 rounds in a row', 'Sequência ×$1: $2 vence $3 rodadas seguidas'],
    [/^Racha ×(\d+)$/i, 'Streak ×$1', 'Sequência ×$1'],
    [/^Campeón en (\d+) partidas$/i, 'Champion in $1 rounds', 'Campeão em $1 rodadas'],
    [/^Descalificado en la partida (\d+)$/i, 'Disqualified in round $1', 'Desclassificado na rodada $1'],
    [/^(\d+)\.º lugar$/i, m => ORD(m[1]) + ' place', '$1.º lugar'],
    [/^(\d+)\.º (-?\d+)$/, m => ORD(m[1]) + ' ' + m[2], '$1.º $2'],
    [/^Ganó (.+)$/, '$1 won', '$1 venceu'],
    [/^ganó (.+)$/, 'won by $1', 'venceu $1'],
    [/^Racha: (\d+) días(.*)$/i, 'Streak: $1 days$2', 'Sequência: $1 dias$2'],
    [/^Jugadores \((\d+) de (.+)\)$/i, 'Players ($1 of $2)', 'Jogadores ($1 de $2)'],
    [/^Asientos \((\d+) de (.+)\)$/i, 'Seats ($1 of $2)', 'Lugares ($1 de $2)'],
    [/^Caos de (.+)$/, "$1's Caos", 'Caos de $1'],
    [/^desde (.+)$/i, 'since $1', 'desde $1'],
    [/^(.+) es el rey de reyes$/i, '$1 is the king of kings', '$1 é o rei dos reis'],
    [/^Celular de (.+)$/, "$1's phone", 'Celular de $1'],
    [/^Conectando por Bluetooth con (.+)$/i, 'Connecting over Bluetooth to $1', 'Conectando por Bluetooth com $1'],
    [/^Lanzar (.+)$/, 'Play $1', 'Jogar $1'],
    [/^Robar (\d+)$/, 'Draw $1', 'Comprar $1'],
    [/^(Vence a todo\. .+ detenerlo)\. (Edición Eclipse: .+)$/, (m, T) => T(m[1]) + '. ' + T(m[2]), null],
    [/^(tú) (\d+) — (mazo) (\d+)$/i, '$1 $2 — $3 $4', '$1 $2 — $3 $4'],
    [/^(.+?), con la (\d+)ª carta de la mesa$/i, (m, T) => T(m[1]) + ', with the ' + ORD(m[2]) + ' card on the table', (m, T) => T(m[1]) + ', com a ' + m[2] + 'ª carta da mesa'],
    [/^EL MAZO SACA (.+?): REPETIDA, SE APARTA$/i, 'THE DECK DRAWS $1: REPEAT, SET ASIDE', 'O MONTE TIRA $1: REPETIDA, SEPARADA'],
    [/^EL MAZO SACA (.+?): NO SE SOBREPONE A (.+), SE APARTA$/i, "THE DECK DRAWS $1: DOESN'T BEAT $2, SET ASIDE", 'O MONTE TIRA $1: NÃO VENCE $2, SEPARADA'],
    [/^(.+) PASA \(CERRADO\)$/i, '$1 PASSES (BLOCKED)', '$1 PASSA (TRAVADO)'],
    [/^(.+?): (.+) VENCE A (.+)$/, (m, T) => T(m[1]) + ': ' + T(m[2]) + (L === 1 ? ' BEATS ' : ' VENCE ') + T(m[3]), null],
    [/^MESA LIMPIA: SALE (.+)$/i, 'CLEAN TABLE: $1 COMES OUT', 'MESA LIMPA: SAI $1'],
    [/^Soy (.+): ver mis cartas$/i, "I'm $1: show my cards", 'Sou $1: ver minhas cartas'],
    [/^Siguiente partida \((\d+)\)$/i, 'Next round ($1)', 'Próxima rodada ($1)'],
    [/^Pasa el dispositivo a (.+)$/i, 'Pass the device to $1', 'Passe o aparelho para $1'],
    [/^Soy (.+)$/, "I'm $1", 'Sou $1'],
    [/^Edición (normal|completa)$/i, m => (m[1].toLowerCase() === 'normal' ? 'Standard' : 'Full') + ' edition', m => 'Edição ' + (m[1].toLowerCase() === 'normal' ? 'normal' : 'completa')],
    [/^(Original|Eclipse) v([\d.]+)$/, '$1 v$2', '$1 v$2'],
    [/^SE BARAJA LA MESA \((\d+) CARTAS AL MAZO\)$/i, 'THE TABLE IS SHUFFLED ($1 CARDS TO THE DECK)', 'A MESA É EMBARALHADA ($1 CARTAS PARA O MONTE)'],
    [/^NO SE SOBREPONE A (.+)$/i, "DOESN'T BEAT $1", 'NÃO VENCE $1'],
    [/^Sumado a la liga «(.+)»$/i, 'Added to the league «$1»', 'Somado à liga «$1»'],
    [/^Cerrar la temporada «(.+)»\? La tabla final queda en Temporadas pasadas$/i, 'Close the season «$1»? The final table stays in Past seasons', 'Encerrar a temporada «$1»? A tabela final fica em Temporadas passadas'],
    [/^Guardado en (.+)$/i, 'Saved to $1', 'Salvo em $1'],
    [/^(.+) se desconectó: lo reemplaza un bot$/i, '$1 disconnected: a bot takes their place', '$1 desconectou: um bot entra no lugar'],
    [/^(.+?): (.+)$/, (m, T) => T(m[1]) + ': ' + T(m[2]), (m, T) => T(m[1]) + ': ' + T(m[2])],
    [/^(\p{Extended_Pictographic}+) (.+)$/u, '$1 $2', '$1 $2'],
    [/^\((.+) \+ (.+)\) vence a (.+)$/i, '($1 + $2) beats $3', '($1 + $2) vence $3'],
    [/^(.+?) ([+\-−]?\d+(?:\/\d+)?)$/, '$1 $2', '$1 $2'],
    [/^([+\-−]?\d+) (.+)$/, '$1 $2', '$1 $2']
  ];
  const DIC = new Map();
  FRASES.trim().split('\n').forEach(l => { const p = l.split('|'); if (p.length === 3) DIC.set(p[0].toLowerCase(), p); });
  const LETRAS = /\p{L}/u;
  const esMayus = s => s !== s.toLowerCase() && s === s.toUpperCase();
  function caso(fuente, clave, sal) {
    if (esMayus(fuente) && !esMayus(clave)) return sal.toUpperCase();
    if (fuente === clave) return sal;
    const f0 = fuente.match(LETRAS), k0 = clave.match(LETRAS);
    if (f0 && k0 && f0[0] !== f0[0].toUpperCase() && k0[0] === k0[0].toUpperCase()) return sal.replace(LETRAS, c => c.toLowerCase());
    if (f0 && k0 && f0[0] === f0[0].toUpperCase() && k0[0] !== k0[0].toUpperCase()) return sal.replace(LETRAS, c => c.toUpperCase());
    return sal;
  }
  let L = 0; // 0 es · 1 en · 2 pt
  const CACHE = [null, new Map(), new Map()];
  const BORDE = /^([\s·:¡¿!?.…,;*✦✓]*)([\s\S]*?)([\s·:!?.…,;*✦✓]*)$/;
  function T(s) {
    if (!L || !s || !LETRAS.test(s)) return s;
    const c = CACHE[L]; if (c.has(s)) return c.get(s);
    const r = traducir(s, 0); if (c.size > 4000) c.clear(); c.set(s, r); return r;
  }
  function patron(s, sub) {
    for (const [re, en, pt] of PATRONES) {
      const m = s.match(re); if (!m) continue;
      const plantilla = L === 1 ? en : (pt == null ? en : pt);
      let r = typeof plantilla === 'function' ? plantilla(m, sub) : plantilla.replace(/\$(\d)/g, (_, k) => sub(m[+k] || ''));
      if (r === s) continue;
      if (esMayus(s)) r = r.toUpperCase();
      return r;
    }
    return null;
  }
  function traducir(s, prof) {
    if (prof > 8 || !LETRAS.test(s)) return s;
    const sub = x => traducir(x, prof + 1);
    if (s.indexOf('\n') >= 0) return s.split('\n').map(sub).join('\n');
    const d = DIC.get(s.toLowerCase()); if (d) return caso(s, d[0], d[L]);
    if (s[0] === '«') { const pp = patron(s, sub); if (pp != null) return pp; }
    const b = s.match(BORDE);
    if (b && (b[1] || b[3]) && b[2]) {
      let pre = b[1].replace(/[¡¿]/g, ''); const nucleo = sub(b[2]);
      if (nucleo !== b[2] || DIC.has(b[2].toLowerCase()) || pre !== b[1]) return pre + nucleo + b[3];
    }
    const s2 = b && b[2] ? b[2] : s;
    if (s2.indexOf(' · ') >= 0) return (b ? b[1].replace(/[¡¿]/g, '') : '') + s2.split(' · ').map(sub).join(' · ') + (b ? b[3] : '');
    const p2 = patron(s2, sub);
    if (p2 != null) return (b ? b[1].replace(/[¡¿]/g, '') : '') + p2 + (b ? b[3] : '');
    if (s2.indexOf('. ') > 0) { const ps = s2.split('. '), tr = ps.map(sub); if (tr.some((x, i) => x !== ps[i])) return (b ? b[1].replace(/[¡¿]/g, '') : '') + tr.join('. ') + (b ? b[3] : ''); }
    if (s2.indexOf(', ') >= 0) return s2.split(', ').map(sub).join(', ');
    const pal = s2.split(' ');
    if (pal.length > 1 && pal.every(p => DIC.has(p.toLowerCase()))) return pal.map(sub).join(' ');
    return s;
  }
  // ── La capa sobre la página: traduce cada texto y los atributos que se leen en voz alta ──
  const ORIG = new WeakMap(), ATRS = ['aria-label', 'placeholder', 'title'];
  const SALTAR = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1 };
  function nodoTexto(n) {
    const p = n.parentNode; if (!p || SALTAR[p.nodeName] || (p.closest && p.closest('[data-no-tr]'))) return;
    const v = n.nodeValue, o = ORIG.get(n);
    if (o && o.sal === v) return;
    const es = v, sal = T(es);
    ORIG.set(n, { es, sal }); if (sal !== v) n.nodeValue = sal;
  }
  function elemento(e) {
    if (!e.getAttribute) return;
    let o = ORIG.get(e);
    for (const a of ATRS) {
      const v = e.getAttribute(a); if (v == null) continue;
      if (o && o[a] && o[a].sal === v) continue;
      const sal = T(v); o = o || {}; o[a] = { es: v, sal }; ORIG.set(e, o);
      if (sal !== v) e.setAttribute(a, sal);
    }
  }
  function recorrer(raizN) {
    if (raizN.nodeType === 3) return nodoTexto(raizN);
    if (raizN.nodeType !== 1 && raizN.nodeType !== 9 && raizN.nodeType !== 11) return;
    if (raizN.nodeType === 1) { if (SALTAR[raizN.nodeName]) return; elemento(raizN); }
    const w = document.createTreeWalker(raizN, 5 /* elementos y textos */);
    let n; while ((n = w.nextNode())) { if (n.nodeType === 3) nodoTexto(n); else elemento(n); }
  }
  // Al cambiar de idioma: cada nodo vuelve a su español y se traduce otra vez
  function retraducir() {
    const w = document.createTreeWalker(document.body, 5); let n;
    while ((n = w.nextNode())) {
      const o = ORIG.get(n);
      if (n.nodeType === 3) { if (o && o.sal === n.nodeValue) { n.nodeValue = o.es; ORIG.delete(n); } nodoTexto(n); }
      else { if (o) ATRS.forEach(a => { if (o[a] && n.getAttribute(a) === o[a].sal) n.setAttribute(a, o[a].es); }); ORIG.delete(n); elemento(n); }
    }
  }
  let obs = null;
  function vigilar() {
    if (obs || typeof MutationObserver === 'undefined' || !document.body) return;
    obs = new MutationObserver(ms => {
      if (!L) return;
      for (const m of ms) {
        if (m.type === 'childList') m.addedNodes.forEach(recorrer);
        else if (m.type === 'characterData') nodoTexto(m.target);
        else if (m.type === 'attributes') elemento(m.target);
      }
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATRS });
  }
  const CODIGOS = ['es', 'en', 'pt'];
  const I18N = {
    CODIGOS,
    NOMBRES: { es: 'Español', en: 'English', pt: 'Português' },
    get idioma() { return CODIGOS[L]; },
    t: s => T(s),
    poner(c) {
      const k = Math.max(0, CODIGOS.indexOf(c));
      if (k === L && obs) return;
      L = k;
      if (typeof document === 'undefined') return;
      document.documentElement.lang = CODIGOS[L];
      if (document.body) { vigilar(); retraducir(); }
    },
    traducir: (s, c) => { const a = L; L = Math.max(0, CODIGOS.indexOf(c)); const r = L ? traducir(s, 0) : s; L = a; return r; }
  };
  // Los diálogos del sistema también
  if (typeof window !== 'undefined' && window.confirm) {
    const c0 = window.confirm.bind(window), a0 = window.alert.bind(window);
    window.confirm = s => c0(T(String(s))); window.alert = s => a0(T(String(s)));
  }
  raiz.I18N = I18N;
  if (typeof module !== 'undefined' && module.exports) module.exports = I18N;
})(typeof window !== 'undefined' ? window : globalThis);
