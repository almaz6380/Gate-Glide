"""Store-Texte beider Stores in allen 13 Sprachen.

Aufruf:  python3 scripts/store-texte.py   → store-assets/texte/<code>.json

Hier liegt die Wahrheit, nicht in den Konsolen. Wer in der Play Console oder in
App Store Connect einen Text von Hand aendert, zieht ihn hier nach.
Die Laengen prueft src/lib/store.test.ts (Play: Titel 30, Kurztext 80,
Volltext 4000; App Store: Name 30, Untertitel 30, Stichworte 100,
Werbetext 170, Beschreibung 4000).

⚠ Apple 4.3(a) („ähnliches Konzept“, LoonPop 30.10.2026): Zuerst steht, was es
so nur hier gibt: Tore aus zwei Pfosten mit Energie-Strahl, Eisblöcke mit
Zahl, Schlüssel und Schloss, 500 geprüfte Level in 10 Meeres-Kapiteln.
⚠ Nie den Namen eines anderen Spiels nennen, auch nicht das Video, das als
Anstoss diente.
"""
import json
from pathlib import Path

T = {}

# Name in App Store Connect, in allen Sprachen gleich: „Gate Glide“ allein war bei Apple vergeben (15.12.2026).
# Google Play nimmt weiter den Titel je Sprache. Auf dem Handy-Bildschirm heisst die App „Gate Glide“.
APPSTORE_NAME = 'Gate Glide Puzzle'

def L(titel, kurz, untertitel, stichworte, werbung, *text):
    return dict(titel=titel, kurz=kurz, untertitel=untertitel, stichworte=stichworte, werbung=werbung, text=list(text))

T['de'] = L('Gate Glide: Farbblock-Rätsel',
 'Schieb jeden Block durch das Tor in seiner Farbe – 500 Level voller Aha-Momente!',
 'Schieben, knobeln, gleiten',
 'puzzle,rätsel,blöcke,schiebepuzzle,farben,logik,denkspiel,knobeln,level,offline,gehirn,entspannen',
 'Bunte Blöcke, leuchtende Tore, 500 Level: Finde die richtige Reihenfolge und lass jeden Block durch das Tor seiner Farbe gleiten.',
 'Auf dem Spielfeld liegen bunte Blöcke, am Rand warten Tore in denselben Farben. Zieh jeden Block mit dem Finger zu seinem Tor – er gleitet hinaus, sobald der Weg frei ist. Klingt leicht? Die Blöcke versperren sich gegenseitig, und nur die richtige Reihenfolge räumt das Feld.',
 'TORE MIT ENERGIE-STRAHL\nJedes Tor besteht aus zwei Pfosten mit einem leuchtenden Strahl dazwischen. Greifst du einen Block, leuchten die Tore seiner Farbe auf. Ein kurzer Schwung Richtung Tor genügt, und der Block gleitet von selbst hinaus.',
 'EIS, SCHLÜSSEL UND SCHLOSS\n• Eisblöcke sind festgefroren: Die Zahl sagt, wie viele andere Blöcke erst hinaus müssen.\n• Ein Block mit Schloss bewegt sich erst, wenn der Block mit dem Schlüssel draußen ist.\n• Blöcke mit Pfeil fahren nur waagrecht oder nur senkrecht.',
 '500 LEVEL IN 10 KAPITELN\nVon der ruhigen Lagune bis in den Abgrund: Jedes Kapitel wird ein Stück kniffliger, zwischendurch gibt es Atempausen. Alle 500 Level sind geprüft lösbar. Danach geht es endlos weiter.',
 'AUSSERDEM\n• Bis zu drei Sterne je Level, Level-Karte mit deinem Fortschritt\n• Hilfen: Zurück, Hammer und Tipp\n• Vier Looks (Ozean, Nacht, Bonbon, Metall) und vier Block-Stile\n• Zeitlimit zum Zuschalten\n• 13 Sprachen\n• Spielt offline, kein Konto nötig\n• Werbung lässt sich mit einem einmaligen Kauf entfernen')

T['en'] = L('Gate Glide: Color Block Puzzle',
 'Slide every block through the gate of its colour – 500 levels of aha moments!',
 'Slide, think, glide out',
 'puzzle,blocks,sliding,colour,color,logic,brain,mind,level,offline,relax,unblock,gates,ice,key',
 'Colourful blocks, glowing gates, 500 levels: find the right order and let every block glide out through the gate of its colour.',
 'Colourful blocks lie on the board, and gates in the same colours wait at the edge. Drag each block with your finger to its gate – it glides out as soon as the way is clear. Sounds easy? The blocks get in each other’s way, and only the right order clears the board.',
 'GATES WITH AN ENERGY BEAM\nEvery gate is made of two posts with a glowing beam between them. When you grab a block, the gates of its colour light up. A quick flick towards the gate is enough, and the block glides out on its own.',
 'ICE, KEYS AND LOCKS\n• Ice blocks are frozen: the number shows how many other blocks must leave first.\n• A block with a lock only moves once the block with the key is out.\n• Blocks with an arrow only move horizontally or only vertically.',
 '500 LEVELS IN 10 CHAPTERS\nFrom the calm lagoon down to the abyss: each chapter gets a little trickier, with breathers along the way. All 500 levels are checked to be solvable. After that, the game goes on forever.',
 'ALSO\n• Up to three stars per level, a level map with your progress\n• Helpers: undo, hammer and hint\n• Four themes (Ocean, Night, Candy, Metal) and four block styles\n• Optional time limit\n• 13 languages\n• Plays offline, no account needed\n• Remove ads with a one-time purchase')

T['es'] = L('Gate Glide: puzle de bloques',
 'Desliza cada bloque por la puerta de su color: ¡500 niveles llenos de ingenio!',
 'Desliza, piensa y sal',
 'puzle,rompecabezas,bloques,deslizar,colores,lógica,mente,niveles,offline,relajante,puertas,hielo',
 'Bloques de colores, puertas brillantes, 500 niveles: encuentra el orden correcto y haz que cada bloque salga por la puerta de su color.',
 'En el tablero hay bloques de colores y en el borde esperan puertas de los mismos colores. Arrastra cada bloque con el dedo hasta su puerta: sale deslizándose en cuanto el camino está libre. ¿Parece fácil? Los bloques se estorban entre sí y solo el orden correcto despeja el tablero.',
 'PUERTAS CON RAYO DE ENERGÍA\nCada puerta tiene dos postes con un rayo brillante entre ellos. Al tocar un bloque, se iluminan las puertas de su color. Basta un pequeño impulso hacia la puerta y el bloque sale solo.',
 'HIELO, LLAVES Y CANDADOS\n• Los bloques de hielo están congelados: el número indica cuántos bloques deben salir antes.\n• Un bloque con candado solo se mueve cuando ha salido el bloque con la llave.\n• Los bloques con flecha solo se mueven en horizontal o en vertical.',
 '500 NIVELES EN 10 CAPÍTULOS\nDesde la laguna tranquila hasta el abismo: cada capítulo es un poco más difícil, con pausas para respirar. Los 500 niveles tienen solución comprobada. Después, el juego sigue sin fin.',
 'ADEMÁS\n• Hasta tres estrellas por nivel y un mapa con tu progreso\n• Ayudas: deshacer, martillo y pista\n• Cuatro temas (Océano, Noche, Caramelo, Metal) y cuatro estilos de bloque\n• Límite de tiempo opcional\n• 13 idiomas\n• Funciona sin conexión, sin cuenta\n• Quita los anuncios con una compra única')

T['fr'] = L('Gate Glide : puzzle de blocs',
 'Fais glisser chaque bloc par la porte de sa couleur – 500 niveaux malins !',
 'Glisse, réfléchis, sors',
 'puzzle,casse-tête,blocs,glisser,couleurs,logique,réflexion,niveaux,hors ligne,détente,portes,glace',
 'Des blocs colorés, des portes lumineuses, 500 niveaux : trouve le bon ordre et fais sortir chaque bloc par la porte de sa couleur.',
 'Des blocs colorés sont posés sur le plateau, et des portes des mêmes couleurs attendent sur le bord. Fais glisser chaque bloc du doigt jusqu’à sa porte : il sort dès que le chemin est libre. Facile ? Les blocs se gênent les uns les autres, et seul le bon ordre vide le plateau.',
 'DES PORTES À RAYON D’ÉNERGIE\nChaque porte est faite de deux poteaux reliés par un rayon lumineux. Quand tu saisis un bloc, les portes de sa couleur s’illuminent. Un petit élan vers la porte suffit, et le bloc sort tout seul.',
 'GLACE, CLÉS ET CADENAS\n• Les blocs de glace sont gelés : le nombre indique combien d’autres blocs doivent sortir d’abord.\n• Un bloc avec cadenas ne bouge que lorsque le bloc avec la clé est sorti.\n• Les blocs avec flèche ne bougent qu’à l’horizontale ou qu’à la verticale.',
 '500 NIVEAUX EN 10 CHAPITRES\nDu lagon paisible jusqu’aux abysses : chaque chapitre est un peu plus corsé, avec des pauses en chemin. Les 500 niveaux sont vérifiés et solubles. Ensuite, le jeu continue sans fin.',
 'AUSSI\n• Jusqu’à trois étoiles par niveau, une carte avec ta progression\n• Aides : annuler, marteau et indice\n• Quatre thèmes (Océan, Nuit, Bonbon, Métal) et quatre styles de blocs\n• Limite de temps en option\n• 13 langues\n• Fonctionne hors ligne, sans compte\n• Supprime les pubs avec un achat unique')

T['it'] = L('Gate Glide: puzzle di blocchi',
 'Fai uscire ogni blocco dalla porta del suo colore: 500 livelli da risolvere!',
 'Scorri, pensa, esci',
 'puzzle,rompicapo,blocchi,scorrere,colori,logica,mente,livelli,offline,relax,porte,ghiaccio,chiave',
 'Blocchi colorati, porte luminose, 500 livelli: trova l’ordine giusto e fai scivolare ogni blocco fuori dalla porta del suo colore.',
 'Sul tabellone ci sono blocchi colorati e sul bordo aspettano porte degli stessi colori. Trascina ogni blocco col dito fino alla sua porta: scivola fuori appena la strada è libera. Sembra facile? I blocchi si ostacolano a vicenda e solo l’ordine giusto libera il tabellone.',
 'PORTE CON RAGGIO DI ENERGIA\nOgni porta è fatta di due pali con un raggio luminoso in mezzo. Quando prendi un blocco, le porte del suo colore si illuminano. Basta una piccola spinta verso la porta e il blocco esce da solo.',
 'GHIACCIO, CHIAVI E LUCCHETTI\n• I blocchi di ghiaccio sono congelati: il numero dice quanti altri blocchi devono uscire prima.\n• Un blocco con lucchetto si muove solo quando è uscito il blocco con la chiave.\n• I blocchi con la freccia si muovono solo in orizzontale o solo in verticale.',
 '500 LIVELLI IN 10 CAPITOLI\nDalla laguna tranquilla fino all’abisso: ogni capitolo è un po’ più difficile, con pause lungo la strada. Tutti i 500 livelli sono verificati e risolvibili. Poi si continua all’infinito.',
 'INOLTRE\n• Fino a tre stelle per livello, una mappa con i tuoi progressi\n• Aiuti: annulla, martello e suggerimento\n• Quattro temi (Oceano, Notte, Caramella, Metallo) e quattro stili di blocco\n• Limite di tempo facoltativo\n• 13 lingue\n• Funziona offline, senza account\n• Rimuovi la pubblicità con un acquisto unico')

T['pt'] = L('Gate Glide: quebra-cabeça',
 'Deslize cada bloco pelo portão da sua cor – 500 níveis cheios de desafios!',
 'Deslize, pense, saia',
 'puzzle,quebra-cabeça,blocos,deslizar,cores,lógica,mente,níveis,offline,relaxar,portões,gelo,chave',
 'Blocos coloridos, portões brilhantes, 500 níveis: encontre a ordem certa e faça cada bloco sair pelo portão da sua cor.',
 'No tabuleiro há blocos coloridos e, na borda, portões das mesmas cores. Arraste cada bloco com o dedo até o seu portão: ele desliza para fora assim que o caminho estiver livre. Parece fácil? Os blocos atrapalham uns aos outros, e só a ordem certa limpa o tabuleiro.',
 'PORTÕES COM RAIO DE ENERGIA\nCada portão tem dois postes com um raio brilhante entre eles. Ao pegar um bloco, os portões da sua cor se acendem. Um pequeno impulso em direção ao portão basta, e o bloco sai sozinho.',
 'GELO, CHAVES E CADEADOS\n• Blocos de gelo estão congelados: o número mostra quantos outros blocos precisam sair antes.\n• Um bloco com cadeado só se move depois que o bloco com a chave sair.\n• Blocos com seta só se movem na horizontal ou só na vertical.',
 '500 NÍVEIS EM 10 CAPÍTULOS\nDa lagoa tranquila até o abismo: cada capítulo fica um pouco mais difícil, com pausas pelo caminho. Todos os 500 níveis têm solução verificada. Depois, o jogo continua sem fim.',
 'E MAIS\n• Até três estrelas por nível e um mapa com o seu progresso\n• Ajudas: desfazer, martelo e dica\n• Quatro temas (Oceano, Noite, Bala, Metal) e quatro estilos de bloco\n• Limite de tempo opcional\n• 13 idiomas\n• Funciona offline, sem conta\n• Remova os anúncios com uma compra única')

T['tr'] = L('Gate Glide: Blok Bulmaca',
 'Her bloğu kendi rengindeki kapıdan kaydır – 500 seviyelik zekâ oyunu!',
 'Kaydır, düşün, çıkar',
 'bulmaca,blok,kaydırma,renk,mantık,zeka,beyin,seviye,çevrimdışı,rahatlatıcı,kapı,buz,anahtar',
 'Renkli bloklar, parlayan kapılar, 500 seviye: doğru sırayı bul ve her bloğu kendi rengindeki kapıdan dışarı kaydır.',
 'Oyun alanında renkli bloklar, kenarda ise aynı renklerde kapılar var. Her bloğu parmağınla kapısına sürükle; yol açılır açılmaz dışarı kayar. Kolay mı görünüyor? Bloklar birbirinin yolunu keser ve alanı sadece doğru sıra temizler.',
 'ENERJİ IŞINLI KAPILAR\nHer kapı, arasında parlayan bir ışın olan iki direkten oluşur. Bir bloğu tuttuğunda kendi rengindeki kapılar parlar. Kapıya doğru küçük bir hamle yeter, blok kendiliğinden çıkar.',
 'BUZ, ANAHTAR VE KİLİT\n• Buz bloklar donmuştur: Sayı, önce kaç bloğun çıkması gerektiğini gösterir.\n• Kilitli blok, anahtarlı blok dışarı çıkınca hareket eder.\n• Oklu bloklar yalnızca yatay ya da yalnızca dikey hareket eder.',
 '10 BÖLÜMDE 500 SEVİYE\nSakin lagünden derin uçuruma: Her bölüm biraz daha zorlaşır, arada nefes molaları vardır. 500 seviyenin hepsinin çözülebildiği doğrulandı. Sonrasında oyun sonsuza dek sürer.',
 'AYRICA\n• Seviye başına üç yıldıza kadar, ilerlemeni gösteren seviye haritası\n• Yardımcılar: geri al, çekiç ve ipucu\n• Dört tema (Okyanus, Gece, Şeker, Metal) ve dört blok stili\n• İsteğe bağlı süre sınırı\n• 13 dil\n• Çevrimdışı oynanır, hesap gerekmez\n• Reklamları tek seferlik satın alımla kaldır')

T['pl'] = L('Gate Glide: kolorowe klocki',
 'Przesuń każdy klocek przez bramę w jego kolorze – 500 poziomów łamigłówek!',
 'Przesuń, pomyśl, wyjdź',
 'puzzle,łamigłówka,klocki,przesuwanie,kolory,logika,umysł,poziomy,offline,relaks,bramy,lód,klucz',
 'Kolorowe klocki, świecące bramy, 500 poziomów: znajdź właściwą kolejność i wyprowadź każdy klocek przez bramę w jego kolorze.',
 'Na planszy leżą kolorowe klocki, a na brzegu czekają bramy w tych samych kolorach. Przeciągnij palcem każdy klocek do jego bramy – wyślizgnie się, gdy tylko droga będzie wolna. Proste? Klocki blokują się nawzajem i tylko właściwa kolejność oczyści planszę.',
 'BRAMY Z PROMIENIEM ENERGII\nKażda brama to dwa słupki ze świecącym promieniem pomiędzy nimi. Gdy chwycisz klocek, bramy w jego kolorze się rozświetlają. Wystarczy krótki ruch w stronę bramy, a klocek sam wyjedzie.',
 'LÓD, KLUCZE I KŁÓDKI\n• Lodowe klocki są zamrożone: liczba mówi, ile innych klocków musi najpierw wyjść.\n• Klocek z kłódką ruszy się dopiero, gdy wyjdzie klocek z kluczem.\n• Klocki ze strzałką jeżdżą tylko poziomo albo tylko pionowo.',
 '500 POZIOMÓW W 10 ROZDZIAŁACH\nOd spokojnej laguny aż po otchłań: każdy rozdział jest trochę trudniejszy, a po drodze są chwile na oddech. Wszystkie 500 poziomów ma sprawdzone rozwiązanie. Potem gra trwa bez końca.',
 'PONADTO\n• Do trzech gwiazdek na poziom i mapa z twoimi postępami\n• Pomoce: cofnij, młotek i podpowiedź\n• Cztery motywy (Ocean, Noc, Cukierek, Metal) i cztery style klocków\n• Opcjonalny limit czasu\n• 13 języków\n• Działa offline, bez konta\n• Usuń reklamy jednym zakupem')

T['ru'] = L('Gate Glide: цветные блоки',
 'Проведи каждый блок через ворота его цвета – 500 уровней головоломок!',
 'Двигай, думай, выводи',
 'головоломка,блоки,пазл,цвета,логика,мозг,уровни,офлайн,расслабление,ворота,лёд,ключ,задачи',
 'Цветные блоки, светящиеся ворота, 500 уровней: найди правильный порядок и выведи каждый блок через ворота его цвета.',
 'На поле лежат цветные блоки, а по краям ждут ворота тех же цветов. Тяни каждый блок пальцем к его воротам – он выскользнет, как только путь свободен. Кажется простым? Блоки мешают друг другу, и только правильный порядок очищает поле.',
 'ВОРОТА С ЛУЧОМ ЭНЕРГИИ\nКаждые ворота – это два столбика со светящимся лучом между ними. Когда берёшь блок, ворота его цвета загораются. Достаточно лёгкого движения к воротам, и блок выедет сам.',
 'ЛЁД, КЛЮЧИ И ЗАМКИ\n• Ледяные блоки вмёрзли: число показывает, сколько других блоков должно выйти сначала.\n• Блок с замком двигается, только когда блок с ключом вышел.\n• Блоки со стрелкой ездят только по горизонтали или только по вертикали.',
 '500 УРОВНЕЙ В 10 ГЛАВАХ\nОт тихой лагуны до бездны: каждая глава чуть сложнее, а по пути есть передышки. Все 500 уровней проверены и имеют решение. Дальше игра продолжается бесконечно.',
 'А ЕЩЁ\n• До трёх звёзд за уровень и карта твоего прогресса\n• Помощники: отмена, молот и подсказка\n• Четыре темы (Океан, Ночь, Конфета, Металл) и четыре стиля блоков\n• Ограничение времени по желанию\n• 13 языков\n• Играй офлайн, без аккаунта\n• Убери рекламу одной покупкой')

T['ja'] = L('Gate Glide：カラーブロックパズル',
 'ブロックを同じ色のゲートへすべらせよう。500レベルのひらめきパズル！',
 'すべらせて、考えて、外へ',
 'パズル,ブロック,スライド,色,ロジック,脳トレ,頭脳,レベル,オフライン,癒し,ゲート,氷,カギ,謎解き',
 'カラフルなブロック、光るゲート、500のレベル。正しい順番を見つけて、すべてのブロックを同じ色のゲートから外へ出そう。',
 '盤面にはカラフルなブロック、ふちには同じ色のゲートが待っています。指でブロックをゲートまで動かすと、道が空いたとたんにすべり出ます。かんたん？ブロック同士がじゃまし合うので、正しい順番でなければ盤面は空になりません。',
 'エネルギービームのゲート\nゲートは2本の柱と、その間に光るビームでできています。ブロックをつかむと同じ色のゲートが光ります。ゲートの方へ軽くはじくだけで、ブロックは自分で出ていきます。',
 '氷、カギ、ロック\n• 氷のブロックは凍っています。数字の数だけ他のブロックを先に出すと、とけます。\n• ロックのブロックは、カギのブロックが出るまで動きません。\n• 矢印のブロックは横だけ、または縦だけに動きます。',
 '10章・500レベル\n静かなラグーンから深淵まで。章が進むほど少しずつ難しくなり、ところどころにひと息つけるレベルも。500レベルすべて解けることを確認済み。その後はエンドレスで続きます。',
 'さらに\n• 各レベル最大3つの星、進み具合がわかるレベルマップ\n• お助け：戻す、ハンマー、ヒント\n• 4つのテーマ（海、夜、キャンディ、メタル）と4つのブロックスタイル\n• 選べる制限時間\n• 13言語\n• オフラインで遊べて、アカウント不要\n• 1回の購入で広告を削除')

T['ko'] = L('Gate Glide: 컬러 블록 퍼즐',
 '블록을 같은 색 게이트로 밀어 보내세요. 500개 레벨의 두뇌 퍼즐!',
 '밀고, 생각하고, 빠져나가기',
 '퍼즐,블록,슬라이드,색깔,논리,두뇌,브레인,레벨,오프라인,힐링,게이트,얼음,열쇠,수수께끼',
 '알록달록한 블록, 빛나는 게이트, 500개 레벨. 올바른 순서를 찾아 모든 블록을 같은 색 게이트로 내보내세요.',
 '게임판에는 알록달록한 블록이 있고, 가장자리에는 같은 색 게이트가 기다립니다. 손가락으로 블록을 게이트까지 끌면 길이 열리는 순간 미끄러져 나갑니다. 쉬워 보이나요? 블록들이 서로 길을 막아서 올바른 순서만이 판을 비울 수 있어요.',
 '에너지 빔 게이트\n게이트는 두 개의 기둥과 그 사이의 빛나는 빔으로 되어 있어요. 블록을 잡으면 같은 색 게이트가 빛납니다. 게이트 쪽으로 살짝 튕기기만 하면 블록이 스스로 빠져나가요.',
 '얼음, 열쇠, 자물쇠\n• 얼음 블록은 얼어 있어요. 숫자만큼 다른 블록이 먼저 나가야 녹아요.\n• 자물쇠 블록은 열쇠 블록이 나가야 움직여요.\n• 화살표 블록은 가로로만, 또는 세로로만 움직여요.',
 '10개 장, 500개 레벨\n잔잔한 석호에서 깊은 심연까지. 장이 넘어갈수록 조금씩 어려워지고, 중간중간 쉬어 가는 레벨도 있어요. 500개 레벨 모두 풀 수 있는지 확인했어요. 그 뒤로는 끝없이 이어집니다.',
 '그리고\n• 레벨마다 최대 별 3개, 진행 상황을 보여 주는 레벨 지도\n• 도우미: 되돌리기, 망치, 힌트\n• 4가지 테마(바다, 밤, 캔디, 메탈)와 4가지 블록 스타일\n• 선택형 시간 제한\n• 13개 언어\n• 오프라인 플레이, 계정 필요 없음\n• 한 번 구매로 광고 제거')

T['zh'] = L('Gate Glide：彩色方块解谜',
 '把每个方块推出同色的门——500个关卡，越玩越聪明！',
 '推一推，想一想，滑出去',
 '解谜,方块,滑块,推箱,颜色,逻辑,益智,烧脑,关卡,离线,休闲,大门,冰块,钥匙,智力',
 '彩色方块、发光的门、500个关卡：找出正确的顺序，让每个方块从同色的门滑出去。',
 '棋盘上摆着彩色方块，边缘有同样颜色的门。用手指把每个方块拖到它的门前——道路一通，它就会滑出去。听起来简单？方块会互相挡路，只有正确的顺序才能清空棋盘。',
 '能量光束之门\n每扇门由两根柱子和中间一道发光的光束组成。拿起一个方块，同色的门就会亮起来。朝门的方向轻轻一甩，方块就会自己滑出去。',
 '冰块、钥匙和锁\n• 冰块被冻住了：数字表示还要先出去几个方块。\n• 带锁的方块要等带钥匙的方块出去后才能移动。\n• 带箭头的方块只能横着走或只能竖着走。',
 '10章，500关\n从平静的泻湖到深渊：每一章都更难一点，途中也有轻松的关卡让你喘口气。全部500关都经过验证，保证有解。之后游戏无限继续。',
 '还有\n• 每关最多三颗星，关卡地图显示你的进度\n• 帮手：撤销、锤子和提示\n• 四种主题（海洋、夜晚、糖果、金属）和四种方块风格\n• 可选的限时模式\n• 13种语言\n• 可离线游玩，无需账号\n• 一次购买即可去除广告')

T['ar'] = L('Gate Glide: لغز المكعبات',
 'حرّك كل مكعب عبر البوابة التي بلونه – 500 مستوى من الألغاز الذكية!',
 'حرّك، فكّر، اخرج',
 'لغز,ألغاز,مكعبات,انزلاق,ألوان,منطق,ذكاء,مستويات,بدون انترنت,استرخاء,بوابات,جليد,مفتاح',
 'مكعبات ملونة وبوابات مضيئة و500 مستوى: اعثر على الترتيب الصحيح وأخرج كل مكعب عبر البوابة التي بلونه.',
 'على اللوحة مكعبات ملونة، وعلى الحافة بوابات بالألوان نفسها. اسحب كل مكعب بإصبعك إلى بوابته، فينزلق خارجًا حالما يصبح الطريق حرًا. يبدو سهلًا؟ المكعبات تعيق بعضها، ولا يُفرغ اللوحة إلا الترتيب الصحيح.',
 'بوابات بشعاع طاقة\nكل بوابة مكوّنة من عمودين بينهما شعاع مضيء. عندما تمسك مكعبًا تضيء البوابات التي بلونه. تكفي حركة سريعة نحو البوابة لينزلق المكعب وحده.',
 'جليد ومفاتيح وأقفال\n• مكعبات الجليد متجمدة: يبيّن الرقم عدد المكعبات التي يجب أن تخرج أولًا.\n• لا يتحرك المكعب المقفل إلا بعد خروج المكعب الذي يحمل المفتاح.\n• المكعبات ذات السهم تتحرك أفقيًا فقط أو عموديًا فقط.',
 '500 مستوى في 10 فصول\nمن البحيرة الهادئة حتى الهاوية: كل فصل أصعب قليلًا، مع استراحات على الطريق. جميع المستويات الـ500 قابلة للحل وتم التحقق منها. بعدها تستمر اللعبة بلا نهاية.',
 'وأيضًا\n• حتى ثلاث نجوم لكل مستوى وخريطة تُظهر تقدّمك\n• مساعدات: تراجع ومطرقة وتلميح\n• أربعة مظاهر (المحيط، الليل، الحلوى، المعدن) وأربعة أنماط للمكعبات\n• حد زمني اختياري\n• 13 لغة\n• تعمل دون إنترنت ولا تحتاج إلى حساب\n• أزل الإعلانات بعملية شراء واحدة')

# Welcher Store-Code zu welcher Sprache gehoert. ⚠ Apple und Google nennen
# dieselbe Sprache verschieden (es-419 ↔ es-MX, zh-CN ↔ zh-Hans, it-IT ↔ it).
STORE_CODES = {
 'de': (['de-DE'], ['de-DE']), 'en': (['en-US', 'en-GB'], ['en-US', 'en-GB']),
 'es': (['es-ES', 'es-419'], ['es-ES', 'es-MX']), 'fr': (['fr-FR'], ['fr-FR']),
 'it': (['it-IT'], ['it']), 'pt': (['pt-BR', 'pt-PT'], ['pt-BR', 'pt-PT']),
 'tr': (['tr-TR'], ['tr']), 'pl': (['pl-PL'], ['pl']), 'ru': (['ru-RU'], ['ru']),
 'ja': (['ja-JP'], ['ja']), 'ko': (['ko-KR'], ['ko']), 'zh': (['zh-CN'], ['zh-Hans']),
 'ar': (['ar'], ['ar-SA']),
}

ziel = Path('store-assets/texte')
ziel.mkdir(parents=True, exist_ok=True)
for code, t in T.items():
    voll = '\n\n'.join(t['text'])
    play, apple = STORE_CODES[code]
    daten = {
        'storeCodes': {'play': play, 'appstore': apple},
        'play': {'title': t['titel'], 'shortDescription': t['kurz'], 'fullDescription': voll},
        'appstore': {'name': APPSTORE_NAME, 'subtitle': t['untertitel'], 'keywords': t['stichworte'],
                     'promotionalText': t['werbung'], 'description': voll},
    }
    (ziel / f'{code}.json').write_text(json.dumps(daten, ensure_ascii=False, indent=2) + '\n')
print(len(T), 'Sprachen nach', ziel)
