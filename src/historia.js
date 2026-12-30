/* NEXUS CAOS — La historia (3.0). Solo datos y cuentas: la interfaz la pinta juego.js.
 * Diez temporadas de tres capítulos. Cada capítulo: título, tres viñetas, dos decisiones (la primera pesa hacia el Orden,
 * la segunda hacia el Caos), sus respuestas y un «problema» que se juega con el motor de siempre.
 * Base del autor: «El caos crea y destruye» · «Toda la belleza surge de lo caótico, y del orden también rompe en caos» ·
 * «Así el espacio temporal inicia sin un fin, y el fin sin un inicio». */
(function (raiz) {
  'use strict';
  const PROLOGO = ['Antes del primer día', 'Antes del primer día no había nadie que contara los días.', 'Había un mazo. Cien cartas en orden perfecto y dos que nadie puso ahí.', 'Alguien tenía que barajar. Abriste la mano.'];
  // [temporada, lema, personaje, lugar]
  const TIERRAS = [
    ['Chispa', 'Lo que arde también alumbra', 'Ígnea', 'volcan'], ['Arcilla', 'Lo que se pisa también sostiene', 'Raíz', 'monte'], ['Marea', 'Lo que se va vuelve distinto', 'Marea', 'mar'],
    ['Aliento', 'Lo que no se ve mueve lo demás', 'Céfiro', 'aire'], ['Savia', 'Lo que crece aprende a caer', 'Savia', 'bosque'], ['Filo', 'Lo que se rompe se puede firmar', 'Filo', 'engranes'],
    ['Escarcha', 'Lo que se detiene recuerda', 'Escarcha', 'glaciar'], ['Trueno', 'Lo que asusta también guía', 'Centella', 'tormenta'], ['La regla', 'Lo perfecto no se mueve', 'Orden', 'orden'], ['Vórtice', 'Lo que termina ya empezó', 'Caos', 'caos']
  ];
  // problema: [modo, jugadores, nivel, meta, dato, rivales]
  //   metas: gana N rondas · cierra con el elemento E · racha N seguidas · combo de N cartas · fusion N · campeon a N puntos
  const CAPS = [[
    [['La primera carta', 'Despiertas en un círculo de piedra. Arriba hay un sol negro. En tu mano, tres cartas tibias.', 'Una figura sin rostro te mira. «Llegas tarde», dice. «O demasiado temprano. Aquí da igual.»', '«Soy Nadie. Aquel volcán lleva mil años discutiendo consigo mismo. Ve y gánale una mano.»',
      'Preguntar por las reglas', 'Pedir que reparta ya', '«El agua apaga el fuego y el fuego evapora el agua. Lo demás lo aprendes perdiendo.»', '«Así empezó todo: sin permiso.»'], ['clasico', 2, 1, 'gana', 1, ['Brasa']], 'nexo', 'Nadie'],
    [['Ígnea', 'El volcán tiene guardiana. Ígnea talla su nombre en la lava y la lava lo borra.', '«Heráclito dijo que el mundo es un fuego que se enciende y se apaga con medida», te cuenta.', '«Yo perdí la medida. Ayúdame a encontrarla o quémate conmigo.»',
      'Contar las brasas una por una', 'Soplar con todas tus fuerzas', 'Las cuentas. Son cien. Faltan dos y nadie sabe dónde.', 'La llama sube tres metros. Por un instante ves a alguien sentado detrás del humo.'], ['sincaos', 2, 1, 'gana', 1, ['Ígnea']]],
    [['Lo que el fuego guarda', 'Prometeo robó el fuego escondido en un tallo de hinojo. Ígnea lo escondió en una carta.', '«Quien la tenga puede calentar una casa o borrarla del mapa.»', 'La carta arde en tu mano y no te quema. Todavía.',
      'Guardarla apagada', 'Dejarla encendida', 'Ígnea asiente. «Eso hace un hogar: un fuego con paredes.»', 'Ígnea ríe. «Eso hace un incendio: un fuego con ganas.»'], ['clasico', 3, 1, 'cierra', 'fuego', ['Ígnea', 'Lava']]]
  ], [
    [['Huevo de piedra', 'La lava se enfría y ya es suelo. Así nace la tierra: del fuego cansado.', 'Raíz te recibe con barro en las manos. «Dicen que Pangu dormía en un huevo y que al estirarse separó el cielo del suelo.»', '«Nadie le preguntó al huevo si quería romperse.»',
      'Juntar las dos mitades', 'Meter el pie en la grieta', 'Encajan, pero ya no cabe nadie adentro.', 'El suelo cruje y se hace valle. Donde hubo un golpe, ahora corre un río.'], ['clasico', 3, 1, 'gana', 1, ['Raíz', 'Musgo']]],
    [['Gente de barro', 'Raíz amasa figuras. En China cuentan que Nüwa hizo así a la gente; en muchas otras tierras cuentan algo parecido.', '«Las primeras me salían perfectas», dice. «Se quedaban quietas. Perfectas y quietas.»', '«Entonces se me cayó una. Se levantó cojeando y empezó a cantar.»',
      'Arreglarle la pierna', 'Pedirle otra canción', 'Camina derecha. Ya no canta, pero te da las gracias.', 'Canta desafinada toda la noche. Las demás figuras abren los ojos.'], ['combos', 2, 1, 'combo', 3, ['Roca']]],
    [['La deuda', 'En los Andes la tierra no se regala: se le devuelve. La Pachamama come primero.', 'Raíz abre un hoyo y espera. «Algo tuyo. Algo que te duela un poquito.»', 'En el fondo del hoyo hay una carta blanca con la forma de tu mano.',
      'Ofrecer una carta buena', 'Ofrecer una carta al azar', 'El hoyo se cierra. Al día siguiente hay un brote del tamaño de un dedo.', 'El hoyo se ríe. A la tierra también le gustan las sorpresas.'], ['sincaos', 3, 1, 'gana', 2, ['Raíz', 'Roca']]]
  ], [
    [['La sal de antes', 'Detrás del monte está el mar, y el mar estaba antes que el monte.', '«En Babilonia me llamaron Tiamat», dice Marea. «En Egipto, Nun. El agua de la que sale todo.»', '«Todos cuentan que me vencieron. Mira bien: ¿te parezco vencida?»',
      'Construir una barca', 'Entrar caminando', 'La barca flota. Marea la deja flotar, que no es lo mismo.', 'El agua te llega al cuello y te sostiene.'], ['clasico', 2, 2, 'gana', 1, ['Marea']]],
    [['El sabio y la cascada', 'Una vez el agua cubrió la sabana. Los muiscas cuentan que Bochica tocó la roca con su vara.', 'La roca se abrió y nació el salto del Tequendama. El agua no perdió: encontró por dónde seguir.', 'Ahora la sabana está inundada otra vez y la vara la tienes tú.',
      'Golpear donde la roca es débil', 'Golpear con los ojos cerrados', 'Un hilo, un chorro, una cascada. La medida exacta.', 'Aparecen siete cascadas. Nadie había visto tanta agua contenta.'], ['combos', 3, 1, 'combo', 4, ['Marea', 'Ola']]],
    [['El mismo río', '«No puedes entrar dos veces en el mismo río», te recuerda Marea. «Eso dicen que dijo Heráclito.»', 'En el reflejo no estás tú. Está Nadie, y mueve los labios cuando tú hablas.', 'Tiras una piedra. Las ondas tardan demasiado en llegar a la orilla.',
      'Esperar a que el agua se calme', 'Tirar otra piedra', 'El reflejo vuelve a ser tuyo. Casi.', 'Las ondas se cruzan y dibujan un círculo sin principio.'], ['clasico', 3, 2, 'cierra', 'agua', ['Marea', 'Ola']]]
  ], [
    [['El saco de los vientos', 'Las islas de arriba flotan porque nadie les ha dicho que no.', 'Céfiro lleva un saco amarrado. «Eolo le dio uno igual a Ulises. La tripulación lo abrió buscando oro.»', '«Ya veían su casa en el horizonte cuando lo abrieron.»',
      'Revisar el nudo', 'Preguntar qué se siente abrirlo', 'El nudo aguanta. Céfiro duerme por primera vez en un siglo.', '«Se siente como volver a empezar», dice, y afloja un dedo.'], ['sincaos', 3, 2, 'gana', 1, ['Céfiro', 'Bruma']]],
    [['La misma palabra', 'Ruaj, pneuma, qi, espíritu. En muchas lenguas el aliento y el alma se dicen con una sola palabra.', 'Céfiro te pide que soples dentro de una carta vacía. La carta empieza a respirar.', 'Respira al mismo ritmo que tú. Cuando te asustas, se asusta.',
      'Respirar despacio', 'Contener el aire', 'La carta se duerme. En el reverso aparece una línea recta.', 'La carta te gana: sigue respirando sin ti.'], ['clasico', 4, 2, 'gana', 1, ['Céfiro', 'Niebla', 'Ráfaga']]],
    [['Una mariposa', 'Edward Lorenz repitió un cálculo del clima con unos decimales menos. El cielo le salió distinto.', '«Por eso nadie sabe qué tiempo hará dentro de un mes», dice Céfiro. «No es ignorancia. Es caos con buenos modales.»', 'Una mariposa se posa en tu carta. Si la mueves, algo cambiará muy lejos.',
      'No mover ni un dedo', 'Mover la carta', 'La mariposa se va sola. También eso cambió algo.', 'Lejos, en un faro, alguien ve llegar la lluvia.'], ['clasico', 3, 2, 'cierra', 'aire', ['Céfiro', 'Ráfaga']]]
  ], [
    [['El árbol que sostiene', 'Los nórdicos lo llamaron Yggdrasil. Los mayas, ceiba. Un árbol en el centro y el mundo colgado de sus ramas.', 'Savia vive adentro. Dice una palabra por estación y hoy ya habló.', 'Te señala un tronco cortado. Los anillos se mueven.',
      'Contar los anillos', 'Poner la oreja', 'Llegas a cien y encuentras dos más, torcidos.', 'Muy adentro, alguien baraja.'], ['ataque', 2, 1, 'fusion', 1, ['Savia']]],
    [['El giro de los cinco', '«Wu Xing», dice Savia. Cinco fases que se empujan, no cinco cosas quietas.', '«La madera alimenta el fuego. El fuego deja tierra. La tierra guarda metal. El metal junta agua. El agua levanta madera.»', '«Y también se frenan entre ellas. Sin freno, ninguna rueda sirve.»',
      'Dejarla girar a su ritmo', 'Empujarla más rápido', 'Cinco vueltas. En cada una algo muere y algo le da las gracias.', 'Las estaciones pasan en un minuto. Savia envejece, florece y se ríe.'], ['ataque', 2, 1, 'gana', 1, ['Savia']]],
    [['Debajo', 'Debajo del bosque hay otro bosque. Hongos y raíces se pasan agua y azúcar en la oscuridad.', 'Un árbol caído sigue dando de comer. Su tronco es la cuna de los que vienen.', 'Entre las raíces hay una puerta de hierro, cerrada desde este lado.',
      'Buscar la llave', 'Tumbar la puerta', 'La llave estaba en tu bolsillo. No recuerdas haberla guardado.', 'La puerta cae. Al otro lado suenan martillos.'], ['combos', 3, 2, 'gana', 1, ['Savia', 'Corteza']]]
  ], [
    [['Hierro de estrella', 'El hierro de tu sangre se hizo dentro de una estrella, mucho antes de que hubiera sangre.', 'Filo no deja de golpear el yunque. «No hago espadas. Hago que el metal recuerde de dónde viene.»', 'Te pasa el martillo. Pesa lo mismo que una decisión.',
      'Golpear parejo', 'Golpear con rabia', 'Una hoja recta. Filo la aprueba sin levantar la vista.', 'La hoja sale ondulada, como una llama fría. Filo la cuelga en la pared.'], ['ataque', 2, 2, 'cierra', 'metal', ['Filo']]],
    [['Plomo y oro', 'Los alquimistas quisieron volver oro el plomo. Fallaron, y de tanto fallar ayudaron a nacer la química.', 'En la laguna de Guatavita, un cacique cubierto de oro en polvo se hundía en el agua para devolverlo.', 'Filo pone dos monedas en la mesa. «Una brilla. La otra sirve.»',
      'Elegir la que sirve', 'Elegir la que brilla', 'Abre la puerta siguiente. Para eso era.', 'No abre nada, pero alumbra todo el camino.'], ['clasico', 4, 2, 'gana', 2, ['Filo', 'Yunque', 'Brasa']]],
    [['La grieta de oro', 'Se te cae una taza. En Japón hay quien la repara con laca y oro, y la grieta queda a la vista.', '«Kintsugi», dice Filo. «Lo roto no se esconde. Se firma.»', 'En el fondo de la taza hay un dibujo: tú, repartiendo cartas a alguien que acaba de despertar.',
      'Repararla', 'Dejarla en pedazos', 'Queda más fuerte por donde se rompió.', 'Cada pedazo refleja una cara distinta. Una es la de Nadie.'], ['ataque', 3, 2, 'fusion', 2, ['Filo', 'Yunque']]]
  ], [
    [['El hueco', 'Al principio, cuentan los nórdicos, había un hueco: Ginnungagap. Hielo de un lado, fuego del otro.', 'Donde se tocaron, goteó. De esas gotas salió Ymir, y de Ymir, el mundo.', 'Escarcha camina por el borde. «El frío no es una cosa. Es calor que se fue.»',
      'Caminar por el borde', 'Saltar el hueco', 'Un paso, otro paso. El vacío te respeta.', 'Por un segundo no hay arriba ni abajo. Luego caes de pie, al otro lado del mismo lado.'], ['ataque', 2, 2, 'gana', 1, ['Escarcha']]],
    [['Seis puntas', 'Kepler le regaló a un amigo un librito sobre la nieve. Preguntaba por qué siempre seis puntas.', 'Cada copo sigue la misma regla y cada uno cae por un aire distinto. Por eso casi nunca se repiten.', 'Escarcha te pone uno en la palma. «Orden con caos. No hay otra receta.»',
      'Dibujarlo antes de que se derrita', 'Dejar que se derrita', 'El dibujo queda bien. El copo ya no está.', 'Te queda una gota. La gota se acuerda del mar.'], ['sincaos', 4, 2, 'gana', 2, ['Escarcha', 'Témpano', 'Marea']]],
    [['Memoria blanca', 'El hielo guarda burbujas de aire viejísimo. En la Antártida hay cielo de hace ochocientos mil años.', 'Escarcha rompe un bloque. Adentro hay una carta congelada con tu letra.', 'Dice: «No dejes que el Orden termine el juego».',
      'Guardar la carta', 'Preguntar cuándo la escribiste', 'La guardas junto a las otras. Ya casi completas la mano.', '«Todavía no», responde Escarcha. «Por eso está fría.»'], ['clasico', 3, 2, 'racha', 2, ['Escarcha', 'Témpano']]]
  ], [
    [['El martillo', 'Zeus, Thor, Shangó, Indra, Raijin. Cada pueblo le puso un rostro al trueno para poder gritarle.', 'Centella no tiene paciencia para los nombres. «El rayo no castiga. El rayo busca por dónde pasar.»', 'Abajo hay una ciudad a oscuras. Arriba, una nube a punto de decidir.',
      'Levantar un pararrayos', 'Levantar la mano', 'El rayo baja mansito hasta la tierra. Se prenden las ventanas.', 'Te atraviesa y te deja una pregunta con olor a ozono.'], ['ataque', 3, 2, 'gana', 1, ['Centella', 'Trueno']]],
    [['El faro del Catatumbo', 'Donde el río Catatumbo entra al lago de Maracaibo hay tormenta casi la mitad de las noches del año.', 'Los marineros se guiaban por ella. La tormenta más terca del mundo, usada de faro.', 'Centella sonríe. «¿Ves? Hasta yo puedo ser puntual.»',
      'Contar los segundos hasta el trueno', 'Bailar bajo el agua', 'Tres segundos: un kilómetro. El miedo también se puede medir.', 'El trueno te lleva el compás.'], ['solitario', 1, 2, 'gana', 1, []]],
    [['La chispa primera', 'En 1952 unos científicos metieron gases y agua en un frasco y le dieron chispas. Salieron piezas de la vida.', '«No hicieron vida», aclara Centella. «Hicieron la pregunta en voz alta.»', 'La nube se abre. Detrás hay una escalera recta, blanca, demasiado limpia.',
      'Subir peldaño por peldaño', 'Subir de tres en tres', 'Cada peldaño mide igual. Empieza a darte frío.', 'Te tropiezas. La escalera se corrige sola, molesta.'], ['ataque', 3, 3, 'fusion', 3, ['Centella', 'Trueno']]]
  ], [
    [['Cien cartas', 'Aquí todo está en su sitio. Ni una sombra fuera de la línea.', 'El Orden te espera con cien cartas alineadas. «Veinticinco, veinticinco, veinticinco y veinticinco. ¿No es hermoso?»', 'Señala dos huecos vacíos. «Faltan las que sobran. Dámelas y el juego termina bien.»',
      'Escuchar su razón', 'Esconder las dos cartas', '«En Egipto pesaban el corazón contra una pluma. Yo solo quiero que la balanza se quede quieta.»', 'El Orden te mira la manga y no dice nada. Lo anota.'], ['sincaos', 2, 3, 'racha', 2, ['Orden']]],
    [['Siete agujeros', 'Zhuangzi contó que Caos era un rey amable y sin rostro. Dos amigos quisieron hacerle un favor.', 'Le abrieron un agujero cada día, para que viera, oyera y comiera como todos. Al séptimo día, Caos murió.', 'El Orden cierra el libro. «Nunca entendí por qué la gente llora con esa historia.»',
      'Explicárselo con calma', 'Volver a abrir el libro de un golpe', 'Te escucha hasta el final. En la pared aparece una grieta finita.', 'El golpe suena por todo el templo. En la pared aparece una grieta enorme.'], ['sincaos', 4, 3, 'gana', 2, ['Orden', 'El Mazo', 'Yunque']]],
    [['La última fila', 'Las cien cartas avanzan en fila. Lo que tocan se queda quieto para siempre: nadie roba, nadie lanza.', 'Ígnea, Raíz, Marea, Céfiro. Todos quietos, perfectos, como las primeras figuras de barro.', 'Te quedan dos cartas en la mano. Son las que nadie puso ahí.',
      'Poner una y guardar la otra', 'Tirar las dos al aire', 'El Orden parpadea. Por primera vez no sabe qué sigue.', 'El Orden parpadea. Por primera vez, sonríe.'], ['clasico', 2, 3, 'campeon', 5, ['Orden']]]
  ], [
    [['El bostezo', 'En griego antiguo, caos no quería decir desorden. Quería decir hueco, boca abierta, bostezo.', 'Caos tiene media cara tuya. «No vine a romper nada. Soy el espacio donde cabe lo que sigue.»', 'Detrás de su hombro, las estrellas se barajan.',
      'Preguntarle para qué sirve', 'Bostezar también', '«Para lo mismo que el silencio en la música.»', 'Se ríen los dos. Nace una galaxia chiquita.'], ['clasico', 2, 3, 'gana', 2, ['Caos']]],
    [['La carta que falta', 'Un mazo de cincuenta y dos cartas se puede ordenar de más maneras que átomos tiene la Tierra.', 'Cada vez que barajas bien, lo más probable es que ese orden no haya existido nunca.', '«Esa es toda mi magia», dice Caos. «¿Cómo lo harás tú?»',
      'Barajar con cuidado', 'Lanzar el mazo al cielo', 'Las cartas caen una sobre otra, como si se conocieran.', 'Llueven cien cartas. Y dos más.'], ['ataque', 4, 3, 'gana', 1, ['Caos', 'Centella', 'Filo']]],
    [['La última página', 'La serpiente se muerde la cola. Los griegos la llamaron uróboros: el final se alimenta del principio.', 'El Nexo vuelve a estar vacío. Sobre la piedra hay una capa negra, de tu talla.', 'Alguien está por despertar en el círculo. Va a necesitar tres cartas.',
      'Ordenar el mazo para quien llega', 'Barajarlo para quien llega', 'Que sepa dónde pisa.', 'Que empiece como empezamos todos.'], ['clasico', 4, 3, 'campeon', 6, ['Caos', 'Orden', 'Nadie']]]
  ]];
  const FINALES = {
    orden: ['El jardín', 'Elegiste la medida. Cada cosa encontró su sitio y el mundo respiró hondo.', 'Pero dejaste dos huecos abiertos, por si acaso. El Orden finge que no los ve.', 'jardin'],
    caos: ['La tormenta', 'Elegiste el salto. Nada quedó donde estaba y casi todo quedó más vivo.', 'De la tormenta salió un orden nuevo, que nadie había pedido y todos reconocieron.', 'caos'],
    nexo: ['El Nexo', 'Elegiste las dos manos. Una ordena, la otra baraja, y ninguna manda.', 'El círculo gira. El caos crea y destruye; el orden guarda y se rompe.', 'nexo']
  };
  const CIERRE = ['Te pones la capa. No pesa. Siempre fue tuya.', '«Llegas tarde», le dices a quien despierta. «O demasiado temprano. Aquí da igual.»', 'Toda la belleza surge de lo caótico, y del orden también rompe en caos.', 'Así el espacio temporal inicia sin un fin, y el fin sin un inicio.'];
  // Códice: cuatro datos ciertos por temporada
  const DATOS = [
    ['En el Wu Xing, el Fuego es el verano, el sur, el color rojo y el corazón.', 'En Roma, las vestales cuidaban un fuego sagrado: que se apagara era mal presagio.', 'En la noche anterior al último miércoles del año persa, la gente salta hogueras para dejar atrás lo malo.', 'En órbita, la llama de una vela es casi redonda: sin gravedad, el aire caliente no sube.'],
    ['En el Wu Xing, la Tierra es el centro. En el ciclo es una fase más, entre el Fuego y el Metal.', 'En buena parte de los Andes, agosto es el mes de darle de comer a la Pachamama.', '«Humano» y «humus», el suelo fértil, vienen de una misma raíz muy antigua.', 'Una cucharada de suelo sano puede tener más microbios que personas hay en el mundo.'],
    ['En el Wu Xing, el Agua es el invierno, el norte, el color negro y el miedo. Aquí lo leemos como cuidado.', 'Según Aristóteles, Tales de Mileto pensó que todo venía del agua: una respuesta sin recurrir a mitos.', 'El hielo flota porque el agua se expande al congelarse. Muy pocas sustancias lo hacen.', 'Menos de un tercio del fondo del océano está cartografiado en detalle.'],
    ['Empédocles habló de cuatro elementos y Aristóteles sumó un quinto, el éter. En India y Japón también cuentan cinco.', 'En 1972, una charla de Edward Lorenz preguntó si el aleteo de una mariposa en Brasil podía causar un tornado en Texas.', 'La palabra «gas» la inventó Van Helmont en el siglo XVII, inspirado en la palabra griega «caos».', 'En el aire que respiras, casi ocho de cada diez partes son nitrógeno, no oxígeno.'],
    ['En el Wu Xing, la Madera es la primavera, el este y el verde azulado. Aquí la leemos como el impulso de empezar.', 'Hay pinos en California que ya llevaban siglos vivos cuando se levantaban las pirámides de Egipto.', 'Buda despertó, según la tradición, sentado debajo de una higuera.', 'Los anillos de un árbol guardan sequías, incendios y hasta la huella química de grandes tormentas solares.'],
    ['En el Wu Xing, el Metal es el otoño, el oeste, el color blanco y la tristeza. Aquí lo leemos como soltar.', 'El oro es más viejo que la Tierra: nació en choques de estrellas de neutrones y quizá en algunas explosiones.', 'Según la tradición yoruba, Ogún abrió con su machete de hierro el camino de los demás dioses.', 'El mercurio es líquido a temperatura ambiente. Para Paracelso era el espíritu de la materia; el azufre, su alma.'],
    ['El hielo no aparece en el Wu Xing. Aquí lo leemos como el Agua en su momento más quieto.', 'Kepler escribió en 1611 un libro sobre los copos de nieve y lo regaló por Año Nuevo.', 'Los relatos nórdicos hablan del Fimbulvetr: tres inviernos seguidos sin un verano en medio.', 'Se dice que el agua caliente puede congelarse antes que la fría. Los experimentos cuidadosos no logran confirmarlo.'],
    ['En el I Ching, el trueno, Zhen, es lo que despierta: una línea firme debajo de dos que ceden.', 'Un rayo calienta el aire a unas cinco veces la temperatura de la superficie del Sol.', 'Raijin, el dios japonés del trueno, lo hace sonar con tambores. Su estatua guarda la entrada de un templo de Tokio.', 'Cuando un rayo cae en la arena puede dejar un tubo de vidrio con su forma: una fulgurita.'],
    ['En Egipto, Maat era la verdad, la justicia y el orden. Contra su pluma se pesaba el corazón de los muertos.', 'Leibniz ya tenía su sistema binario cuando reconoció sus ceros y unos en los hexagramas del I Ching.', 'Un pájaro de la bandada solo mira a unos pocos vecinos. El orden sale solo, sin nadie que mande.', 'Según la segunda ley de la termodinámica, en un sistema aislado el desorden total no baja. Por eso el tiempo tiene dirección.'],
    ['Para Hesíodo, Caos surgió primero. Después vinieron la Tierra, el Tártaro y el Amor.', 'El punto blanco en lo negro y el punto negro en lo blanco: en el taijitu cada fuerza lleva la semilla de la otra.', 'Con tres astros que se atraen, casi siempre el futuro lejano se vuelve imposible de predecir.', 'Zhuangzi soñó que era una mariposa. Al despertar no supo si era un hombre que soñó o una mariposa soñando.']
  ];
  const id = (t, c) => t + '.' + c;
  const Historia = {
    PROLOGO, TIERRAS, CAPS, FINALES, CIERRE, DATOS, id,
    // nivel que abre cada capítulo: al empezar la temporada, a los 3 y a los 6 niveles
    nivelDe: (t, c) => t * 10 + [0, 1, 3][c],
    cap(t, c) { const x = CAPS[t][c], T = TIERRAS[t]; return { t, c, id: id(t, c), titulo: x[0][0], v: x[0].slice(1, 4), op: x[0].slice(4, 6), res: x[0].slice(6, 8), p: { modo: x[1][0], n: x[1][1], dif: x[1][2], meta: x[1][3], dato: x[1][4], rivales: x[1][5] }, lugar: x[2] || T[3], quien: x[3] || T[2] }; },
    // Tao: de -1 (orden) a 1 (caos)
    tao(caps) { let o = 0, k = 0; Object.values(caps || {}).forEach(c => { if (c.o === 0) o++; else if (c.o === 1) k++; }); return o + k ? (k - o) / (o + k) : 0; },
    final(caps) { const t = Historia.tao(caps); return t <= -.34 ? 'orden' : t >= .34 ? 'caos' : 'nexo'; },
    siguiente(caps) { for (let t = 0; t < 10; t++) for (let c = 0; c < 3; c++) if (!(caps[id(t, c)] && caps[id(t, c)].r)) return [t, c]; return null; },
    // todos los textos, para la traducción
    textos() { const s = PROLOGO.slice(); TIERRAS.forEach(t => s.push(t[0], t[1])); CAPS.forEach(t => t.forEach(c => s.push(...c[0]))); Object.values(FINALES).forEach(f => s.push(...f.slice(0, 3))); s.push(...CIERRE); DATOS.forEach(d => s.push(...d)); return s; }
  };
  raiz.Historia = Historia;
  if (typeof module !== 'undefined' && module.exports) module.exports = Historia;
})(typeof window !== 'undefined' ? window : globalThis);
