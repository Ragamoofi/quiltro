# Plan maestro de la Fase 12 — QUILTRO según el documento de mecánicas

**Regla número uno (pedido del 1 de diciembre de 2026): el documento manda.** El documento "Quiltro: análisis completo de mecánicas" (lo tiene la persona dueña del proyecto) define las reglas y el equilibrio: **se respetan sus números**. Lo que QUILTRO ya tiene se acopla al lugar equivalente del documento y toma sus valores; lo que sobra sale; lo que falta se crea. Todo con **nombres, dibujos y textos chilenos y propios** (no se copian nombres, arte ni personajes del juego que el documento analiza).

Decisiones tomadas:
- **Viajes de 30 minutos** (15 o 20 en algunos escenarios). El objetivo es poder terminar el juego desbloqueando cosas.
- **Chile separado en niveles** que se desbloquean en cadena, con las fases y mapas que ya existen.

## Trabajo en rama
La Fase 12 se desarrolla en la rama `fase12`. La versión publicada (rama `main`) sigue siendo jugable y equilibrada hasta que un bloque completo esté coherente.

## 1. Niveles: Chile en escenarios

| Nivel | Escenario del documento | En QUILTRO | Se desbloquea |
| --- | --- | --- | --- |
| 1 | Bosque demente (30 min, +10 % movimiento) | **Norte Grande** (Arica y el desierto) | desde el inicio |
| 2 | Biblioteca (+25 % mov.) | **Santiago** | nivel 20 en el Norte |
| 3 | Planta lechera (+25 % mov., +20 % oro) | **Valparaíso y Viña** | nivel 40 en Santiago |
| 4 | Torre de Gallo (+25 %, +30 % oro) | **Sur y Chiloé** | nivel 60 en Valparaíso |
| 5 | Gran capilla (+40 %, +40 % oro) | **Patagonia** | nivel 80 en el Sur |

- Cada nivel dura 30 minutos, con oleadas por minuto según la tabla del documento, jefe del minuto 25 (abre el modo "Hora punta", equivalente a Híper) y **La Pelada** a los 30:00.
- Los cuatro jefes actuales pasan a ser jefes de escenario (Alicanto, Taco, Caleuche, Cai Cai Vilú) y hace falta uno para Santiago o el quinto nivel.
- Escenarios extra (15–20 min) en tandas posteriores: Rapa Nui (Resplandor lunar), La Antártica (modo infinito), Atacama de noche, La Tirana, Chuquicamata, etc.

## 2. Estadísticas (sección 2 del documento)
Las 26, con sus bases y límites. Ya hechas en la 12.1: suerte (4.ª opción 1 − 1/L, objeto propio 1 + 0,3x − 1/L), codicia, maldición, duración, espinas con represalia por armadura, desarme (máx. 50 %), conservación (máx. 50 %). Faltan: velocidad de proyectil, encanto, fiebre, sellar, invulnerabilidad base 240 ms, límites de potencia/área/cantidad/recarga.

## 3. Experiencia y niveles
Curva exacta: 5 EXP al nivel 2; +10 por nivel hasta 19; +600 en el 20; +13 de 21 a 39; +2.400 en el 40; +16 desde 41. +100 % crecimiento en los niveles 20 y 40. Gemas azul (≤2), verde (≤9), roja; tope de 400 en el suelo. "Paso" da 20 % del siguiente nivel (hecho).

## 4. Pasivas (23, equivalencias; toman los valores y rarezas del documento)
| Documento | QUILTRO | Documento | QUILTRO |
| --- | --- | --- | --- |
| Espinaca | El choro | Corazón hueco | La once |
| Armadura | Chalequito | Salsa de tomate | Mate |
| Candelabro | Cachái | Corona | Hambre de lunes |
| Brazal | Cola alegre | Máscara de piedra | El vuelto |
| Vinculahechizos | La sobremesa | Tomo vacío | Al tiro |
| Orbe de atracción | Olfato | Duplicador | La jauría |
| Trébol | Cachaña | Alas | Pata de perro |
| Calavera maníaca | Mal de ojo | Tiramisú | La siesta |
| Caja de Torrona | Poncho | Égida de parmesano | Gorro de lana |
| Maná de Karoma | Cascabel | Anillo de plata | Manada chica |
| Anillo de oro | Colmillo | Medallón izquierdo | Chasquilla |
| Medallón derecho | Cuchara de palo | | |

## 5. Armas (equivalencias; estadísticas y niveles 2–8 de la pestaña "Armas nivel por nivel")
| Documento | QUILTRO | Documento | QUILTRO |
| --- | --- | --- | --- |
| Látigo | Pandero | Anillo de relámpagos | Cables |
| Varita mágica | Elástico | Ajo | Cacerola |
| Cuchillo | Choripán | Piñón sombrío | Chaya |
| Hacha | Rayuela | Pentagrama | Ronda |
| Agua bendita | Sopaipilla caliente | Lanceta de reloj | ¡Guau! |
| Biblia real | Volantín | Gatos amargos | Trompo |
| Varita de fuego | Fuegos artificiales | Brazalete | Boleadora |
| Cruz | Emboque | Trazarrunas | Bolitas |

Por crear (nombre chileno a definir en su tanda): Rayo espectral, Laurel, Bandada de murciélagos, Lluvia de munición, Jabalina sagrada, Piedra mágica, Paloma blanca, Alas de ébano, Fiera del infierno, Ocho el Gorrión, Canción de maná, Viento sagrado, Fandango de cristal, Mirada de Gea, Fáser, Pescado en la cara, Runa del caos, Espada de la victoria, Llamas del hechizo fallido, Arma divina, Gran jubileo, Caja de dulces y las de morfosis. 6 huecos de armas y 6 de pasivas.

**Evoluciones, uniones, regalos y morfosis:** las recetas y valores del documento, con arma al máximo + pasiva + cofre de jefe desde el minuto 10.

## 6. Cofres, objetos del suelo, oro y mejoras permanentes
- Cofres 1/3/5 con probabilidad × suerte, secuencia inicial 1,1,3,1,1,5, oro por cofre, Arcana en 11:00 y 21:00.
- Faroles (fuentes de luz) con la tabla de objetos y pesos (monedas, empanada, reloj, imán, bendición, longaniza, trébol dorado/fiebre, trébol pequeño, dado, dedo de oro).
- Mejoras permanentes completas con precio `inicial × (1 + r) + ⌊20 × 1,1^T⌋`, reembolso y apagado. Huevos de oro con la feriante.

## 7. Personajes
Los 34 estándar y 22 secretos del juego base, con su arma, bonos, desbloqueo y coste. Los 26 actuales ocupan el lugar de los que más se les parecen (por arma) y toman sus pasivas; se crean los que faltan con nombres chilenos. Los de expansiones solo tienen cifras en el documento, así que quedan fuera hasta tener sus datos.

## 8. La Pelada, modos, Arcanas y reliquias
La Pelada (muerte) al límite de tiempo y una más por minuto; modos Hora punta (Híper), Acelerado, Inverso, Infinito, Arcanas ("Naipes de la suerte", 22 + oscuras) y reliquias que desbloquean funciones.

## Lo que sale
Rarezas de cartas, pilares y cualquier regla que cambie el equilibrio del documento salen cuando su reemplazo esté listo. Se conservan mapas, jefes, eventos del camino (convertidos en los del documento: cofres, feriante/mercader), logros y bestiario.

## Orden de trabajo (rama `fase12`)
1. **12.1 Estadísticas** (parte hecha).
2. **12.2 Experiencia, pasivas y huecos 6+6** — HECHA: curva exacta, +100 % en los niveles 20 y 40, tope de 400 piezas con gema única, 240 ms de invulnerabilidad, las 23 pasivas con niveles, valores y rarezas, 6 armas y 6 pasivas, sin rarezas de cartas ni pilares. Pendiente de esas pasivas: la fiebre (12.5) y que el encanto sea un número de enemigos por oleada (12.4, hoy sube un poco la aparición). Limpiar el código viejo que ya no se usa (anillo del cascabel, perritos).
3. **12.3 Armas con sus niveles** — HECHA en los datos: las 15 armas de ranura toman daño, espera, proyectiles, área, velocidad, duración, perforación y niveles 1–8 (6 la Boleadora/Brazalete) del documento, sus números evolucionados y sus recetas; el volantín aparece y descansa como la Biblia; la Ronda borra la pantalla cada 90 s como el Pentagrama. **Pendiente (12.3b):** que cada arma use de verdad perforación, empuje, intervalo, golpes críticos y la probabilidad del Pentagrama; que las que se comportan distinto se parezcan a la del documento (Elástico apunta como la varita, Cables sin cadena, Cacerola como aura continua); convertir el ¡Guau! en la Lanceta (12.4). Medido con el bot: con los números del documento y los enemigos actuales se muere al minuto 3; se equilibra con las oleadas y la vida de enemigos de la 12.4.
4. **12.4 Nivel 1 completo de 30 minutos**: oleadas, jefes, cofres, evoluciones, La Pelada y desbloqueo del nivel 2. **Primer punto publicable.**
   Avance 2026-12-01 (publicado para probar): oleadas por minuto, estadísticas del documento de enemigos, jefes de oleada con caja, enjambres y muros de flores, Alicanto en el minuto 25, La Pelada a los 30:00 y +500 lucas por sobrevivir (`src/data/oleadas.ts`). El bot experto llega entre los minutos 3 y 8. **Falta:** cofres 1/3/5 y evoluciones según el documento, desbloqueo del nivel 2, Híper, dibujos propios (La Pelada, momia, enemigos repetidos), 12.3b. El viaje por las otras zonas queda fuera hasta la 12.7. Vida estimada (no viene en el documento): zancudos luminoso y plateado.
5. 12.5 Cofres, faroles y mejoras permanentes.
6. 12.6 Personajes.
7. 12.7 Niveles 2–5.
8. 12.8 Armas restantes y uniones.
9. 12.9 Arcanas, reliquias, modos y escenarios extra.

## Cómo se comprueba
Pruebas que comparan los datos del juego con los números del documento; `npm run check`; el bot (habrá que rehacer la línea base: los 30 minutos cambian todo) y tus partidas.

## Nota sobre la 12.1
Medida con el bot (40 partidas, juego aún de 12 minutos): la versión anterior daba 25 % de victorias y 10,1 min; con las estadísticas nuevas, 17,5 % y 6,9 min. Por eso se queda en la rama y no se publica: el equilibrio se recompone al completar 12.4 con las reglas del documento.

## Enemigos: equivalencias con el documento (Norte Grande, oleadas en `src/data/oleadas.ts`)

Regla del usuario: acoplar nuestros enemigos a los del documento y crear los que falten.

| Documento | Quiltro |
|---|---|
| Murciélago | Zancudo |
| Zombi | Rata del puerto |
| Esqueleto | Guanaco bravo |
| Fantasma | Chonchón |
| Hombre de barro | Lobo de Arica / Lobo cano |
| Murciélago gigante | Jote gigante |
| Hombre lobo | Puma |
| Mantícora | Basilisco |
| Momia grande | Momia chinchorro (nuevo) |
| Muro de flores | Añañuca (nuevo) |
| Venus | Copao carnívoro (nuevo) |
| La Parca | La Pelada (nuevo) |

Sin usar en este nivel, para sus niveles (12.7): paloma, micro, colectivo, gaviota (Santiago y Valparaíso), camahueto (Sur), témpano y chingue (Patagonia).

## Avance 12.3b (2026-12-01)

Hecho: empuje y críticos propios de cada arma, perforación de la Rayuela, el Elástico dispara al más cercano, la Cacerola es un aura continua. Pendiente: intervalo entre proyectiles en el resto, probabilidad del Pentagrama, ¡Guau! como Lanceta. El bot experto sigue muriendo entre los minutos 1 y 5 (6 partidas, media 3,4): revisar la causa (arma inicial, daño por contacto, conducta del bot) antes de tocar cifras del documento.

## 12.6 Personajes: tabla propuesta (pendiente de aprobación)
Documento: 34 estándar + 22 secretos. Primero van los 16 cuyo arma inicial ya existe; el resto entra con sus armas en 12.8.

| Doc | Arma (nuestra) | Nuestro animal | Pasiva del documento | Desbloqueo (adaptado) |
| --- | --- | --- | --- | --- |
| Antonio | Látigo (Pandero) | Quiltro | 120 vida, +1 armadura, +10% daño cada 10 niv (máx 50%) | Inicial |
| Imelda | Varita mágica (Elástico) | Quiltra | +10% EXP cada 5 niv (máx 30%) | Inicial |
| Pasqualina | Trazarrunas (Bolitas) | Monito | +10% vel. proyectil, más cada 5 niv | Inicial |
| Gennaro | Cuchillo (Choripán) | Zorro | 120 vida, +1 proyectil | Inicial |
| Arca | Varita de fuego (Fuegos) | Paloma rebelde | +10% potencia, −5% recarga cada 10 niv | Fuegos nivel 4 |
| Porta | Anillo de relámpagos (Cables) | Caleuchito | +30% área, −90% recarga | Cables nivel 4 |
| Lama | Hacha (Rayuela) | Puma | +10% potencia/vel/maldición, +5% cada 10 niv | 20 min con 10% Mal de ojo |
| Poe | Ajo (Cacerola) | Lobo marino | 70 vida, +25% imán | Cacerola nivel 7 |
| Sor Clerici | Agua bendita (Sopaipilla caliente) | Capibara | 150 vida, +0,5 regeneración | Curar 1.000 en total |
| Dommario | Biblia real (Volantín) | Huemul | +40% vel. proyectil y duración, −40% movimiento | 5.000 lucas en una partida |
| Krochi | Cruz (Emboque) | Gato | +30% movimiento, +1 reanimación (otra al niv 33) | 100.000 bajas |
| Christine | Pentagrama (Ronda) | Vizcacha | 50 vida, −25% recarga, −35% potencia | Ronda nivel 7 |
| Giovanna | Gatos amargos (Trompo) | Cóndor | +1% vel. proyectil por nivel | Cofre secreto del nivel 2 |
| Concetta | Piñón sombrío (Chaya) | Pingüino | +1% área por nivel, +10% maldición | Cofre secreto del nivel 3 |
| Gallo Valletto | Lanceta de reloj (¡Guau!) | Flamenco | Crecimiento, duración, recarga; −50% codicia | Terminar el nivel 5 |
| Gyorunton (secreto) | Brazalete (Boleadora) | Llama | (sin bonos en el doc) | Derrotar a todos los jefes de un nivel con la Boleadora |

Faltan armas (12.8) para: Pugnala, Poppea, Mortaccio, Yatta, Bianca, O'Sole, Don Ambrojoe, Divano, Zi'Assunta, Reina Sigma, Roberto, Zi'Appunta, Gran Alborotador, Eeta, Para, Santa Ladonna, Gazebo, Chula-Reh, Tipo del espacio y los 21 secretos restantes. Animales reservados: Chingue, Chinchilla, Tucán, Jaguar, Carpintero, Dieciocho, Pillán, Trauco.

**12.6 avance (2026-12-01):** tabla aprobada y programada: 16 personajes con arma inicial, pasivas (con crecimiento por nivel) y desbloqueos del documento. Los desbloqueos de nivel (Giovanna 2, Concetta 3, Gallo 5) quedan esperando 12.7; los otros 40 personajes entran con sus armas en 12.8. Los animales sin puesto estan en PERSONAJES_RESERVADOS.

## 12.8 Armas restantes: diseño (sin código todavía, 2026-12-01)
Se corta por limite de uso antes de programar. Plan: un archivo `src/game/weapons/doc.ts` con clases por arquetipo (bala: cercano/azar/cuatro/circulo/opuestos; zona: columna/aura/lineas; escudo; contraataque), iconos procedurales, y datos en armas.ts con las tablas del documento (lineas 2355-3060 de doc.txt; evoluciones 3118-3550).
Nombres chilenos propuestos: Fiera del cerro (Fiera del infierno), Chincol (Ocho el Gorrion), Luz de la animita (Cancion de mana), Caracu (Hueso), Cuete (Bomba de cereza), Carretilla (Carrito), Polvo de estrellas (Polvo celestial), Los cachureos (Los cachivaches), Escapulario (Laurel), Viento puelche (Viento sagrado), Sable del roto (Espada de la victoria), Bandada de queltehues (Bandada de murcielagos), Perdigones (Lluvia de municion), Luz mala (Rayo espectral), Cueca helada (Fandango de cristal), Mirada de la Pachamama (Mirada de Gea), Rayo de neon (Faser), Piedra de la machi (Piedra magica), Lanza de toqui (Jabalina sagrada), Conjuro (Runa del caos), Paloma de la paz (Paloma blanca), Alas de jote (Alas de ebano), Llamas del fogon (Llamas del hechizo fallido).
Faltan en el motor: `explode` en DocStats/WeaponLevelUp; las uniones (Paloma vandala, Rayos de la fiera, Torbellino); Pescado en la cara, Gran jubileo, Caja de dulces, Arma divina. Los personajes nuevos usan los animales de PERSONAJES_RESERVADOS mientras no haya arte nuevo.

**12.8 avance (2026-12-01):** programadas 23 armas del documento (src/game/weapons/doc.ts: familias Bala y Zona + Escapulario; datos en armas.ts, evoluciones, textos e iconos procedurales) y 10 personajes nuevos con los animales reservados (Pugnala, Poppea, Mortaccio, Yatta, Bianca, O'Sole, Don Ambrojoe, Divano, Zi'Assunta, Roberto). Pendiente: uniones (Paloma vandala, Rayos de la fiera, Torbellino), Pescado en la cara, Gran jubileo, Caja de dulces, Arma divina, el golpe extra de Viento puelche al caminar, desarme de Pachamama, ralentizar de Cueca helada, y 8 personajes sin animal (Reina Sigma, Zi'Appunta, Gran Alborotador, Eeta, Santa Ladonna, Gazebo, Chula-Reh, Tipo del espacio) que esperan arte nuevo.

**12.7 avance (2026-12-01, sin publicar en main):** cinco niveles jugables (src/data/niveles.ts): Norte Grande, Santiago, Valparaiso y Vina, Sur y Chiloe, Patagonia, con las 30 oleadas por minuto del documento (Biblioteca, Planta lechera, Torre de Gallo, Gran capilla), jefes de oleada genericos por nivel (luminoso, plateado, jefe, grande), jefe de escenario en el minuto 25 (Taco, Caleuche, Cai Cai; Valparaiso usa un lobo marino colosal), bonos de movimiento y oro por nivel y selector de nivel en la pantalla de personaje (cada nivel abre al llegar al nivel 20/40/60/80 del anterior). Debug: ?debug&nivel=N. Pendiente: arte propio de los enemigos nuevos (hoy reusan dibujos), aviso de que se abrio un nivel, Hora punta tras el jefe del minuto 25, y que el modo diario/Antartica sigan el viaje antiguo.

**12.8 segunda parte (2026-12-01, sin publicar en main):** uniones funcionando (Bandada vandala = Paloma de la paz + Alas de jote; Fiera desatada = Fiera del cerro + Chincol con La siesta: las dos armas se funden y liberan un hueco), Luminaria (Gran jubileo), golpe extra del Viento puelche al caminar y espera mas corta del Polvo de estrellas al caminar. Quedan fuera por ahora: Torbellino de latigos (necesita la evolucion del Pandero), Pescado en la cara, Caja de dulces y Arma divina (piden una pantalla para elegir arma), desarme de la Pachamama, hielo de la Cueca helada.

**12.5 avance (2026-12-01, sin publicar en main):** La Cucha con las 23 mejoras permanentes del documento (rangos, efecto por rango y precio inicial) y su formula de precio: inicial x (1 + rangos de esa) + 20 x 1,1^(rangos totales); el primero cuesta solo el inicial. Sin bonos por pilar (no estan en el documento) y el panel pasa de a 3 mejoras por pagina. Las mejoras sin objeto en el patio solo tienen su fila. Pendiente: Saltar, Sellar, Huevos de oro, Hiper/Hora punta, y ajustar cuantas lucas se ganan por viaje frente a precios del documento.

## Pendientes finales (el usuario pidio hacerlos TODOS al final)
- Arma: Torbellino de latigos (evolucion del Pandero), Pescado en la cara (cadena de atunes), Caja de dulces y Arma divina (pantalla para elegir arma), desarme de la Pachamama, hielo de la Cueca helada, Atunamoto para Para Kooleo.
- Personajes sin animal (necesitan imagenes del usuario): Reina Sigma, Zi'Appunta, Gran Alborotador, Eeta, Santa Ladonna, Gazebo, Chula-Reh, Tipo del espacio, y los 21 secretos restantes.
- Niveles: dibujos propios de los enemigos nuevos, aviso de que se abrio un nivel, modo diario y La Antartica con el viaje nuevo, jefe propio para Valparaiso.
- La Cucha: Saltar, Sellar, Huevos de oro, equilibrio de lucas por viaje vs precios del documento, objetos en el patio para las mejoras nuevas.
- Arcanas: las que no se hagan en esta tanda (Geminis, Requiem, Princesa tragica, Caos, Zarabanda, Voluntad de hierro azul, Ritmo demente, Vals de las perlas, Fuera de los limites, Estacion maldita, Fauces, Disco de oro, Cuadro perdido, Bugalu, Corazon de fuego, Astronomia de sangre, Fin de la partida) y las Arcanas oscuras.
- Modos: Acelerado, Inverso, Infinito, Aventuras, Superacion del limite, reliquias, eventos aleatorios.
- 12.3b: intervalo entre proyectiles en otras armas, probabilidad del Pentagrama, Lanceta de reloj para el Guau.
- Bot: la muerte temprana (minutos 1 a 5) sin tocar cifras del documento.

**12.9 avance (2026-12-01, sin publicar en main):** Hora punta = Hiper: se abre por nivel al vencer al jefe del minuto 25 (enemigos 30% mas rapidos y 25% mas numerosos; tu perro corre +70%, lanza +20% mas rapido y encuentra +50% de lucas); se quito el pasaje Ultimo bus (no esta en el documento). Arcanas: cinco (Para partir bien, Filo de barrio, Resucitado, Armadura de abuela, Rincon tranquilo), una al partir y otras en los minutos 11 y 21 entre las que tengas abiertas (nivel 50 con su personaje o pasar el minuto 31 de un nivel); debug: ?debug&arcanas=1. Las demas arcanas y las oscuras quedan en Pendientes finales.

**Pendientes finales, avance (2026-12-01):** hechos Torbellino de pandero (union Viento puelche + Pandero evolucionado), Bolsa de la feria y Ofrenda (eliges arma o pasiva), mejora Saltar con usos limitados (3 + 2 por rango), y los 8 personajes que faltaban dibujados en codigo (Cisne, Tricahue, Huina, Lechuza, Quique, Nandu, Coipo, Zorro chilla) con sus armas y desbloqueos. Siguen en la lista: Pescado en la cara, desarme de la Pachamama, hielo de la Cueca helada, Sellar y Huevos de oro, resto de Arcanas y oscuras, modos Acelerado/Inverso/Infinito/Aventuras/Superacion del limite, dibujos propios de enemigos nuevos, aviso de nivel abierto, jefe propio de Valparaiso, Ruta del dia y Antartica con el viaje nuevo, 21 personajes secretos.

**Pendientes finales, avance 2:** hechos Huevos de oro (10.000 lucas, un bono al azar por personaje), aviso de nivel abierto, desarme de la Pachamama, hielo de la Cueca helada y modos Acelerado / Inverso / Infinito (se abren con Hora punta en 1, 3 y 5 niveles; debug: ?debug&modo=infinito). Siguen: Pescado en la cara, Sellar, resto de Arcanas y oscuras, Aventuras, Superacion del limite, dibujos de enemigos nuevos, Ruta del dia y Antartica con el viaje nuevo, 21 secretos.

**Pendientes finales, avance 3:** hecho Pescado en la cara (cadena de seis pescados: cada forma al nivel 6 evoluciona a la siguiente, sin pasiva), colores y tamano propio para los enemigos y jefes de los niveles 2 a 5, Compas de feria y Boca de oro. La Ruta del dia sigue siendo el nivel 1 y La Antartica se reemplazo por el modo Infinito. Siguen: Sellar, Milagro de la multiplicacion, resto de Arcanas y oscuras, Aventuras, Superacion del limite, dibujos propios completos de los enemigos, 21 secretos.

**Pendientes finales, avance 4:** hecha la Superacion del limite (se abre al tener Hora punta en los cinco niveles: un arma al maximo sigue subiendo +1% de poder y area por carta) y cuatro Arcanas mas que suben y bajan con el reloj o al caminar (Cuadro torcido, Baile del barrio, Noche de verbena, Paso de reina); ya son once. Siguen: Sellar, Milagro de la multiplicacion, las Arcanas que faltan y las oscuras, Aventuras, dibujos propios completos de los enemigos y los 21 personajes secretos.

**Avance 5 (2026-12-02):** corregido que el juego seguia corriendo mientras se elegia reliquia o bifurcacion (ahora se detiene); 7 enemigos con dibujo propio (brujo, anima, toro, pillo, tabano, huillin, marinero) y 7 personajes secretos dibujados (chucao, picaflor, sapito de Darwin, lagartija, loica, colo-colo, cernicalo) que se abren venciendo al jefe del minuto 25 (uno por nivel, los cinco, y 6 Arcanas). Quedan 14 secretos del documento, Sellar, Aventuras y las Arcanas faltantes.

**Avance 6 (2026-12-02):** armas y pasivas en dos columnas a la izquierda; 5 jefes grandes y 13 enemigos con dibujo propio; jefes de nivel con ataques propios (bus y toros embisten, lobo marino aplasta, camahueto carga, puma salta, condor pica); duracion del viaje a eleccion (30 / 20 / 15 minutos, las mismas oleadas comprimidas; debug ?debug&duracion=15); arcanas Sanacion de la abuela y Temporada de cosecha.

**Avance 7 (2026-12-02): viajes de 15 minutos.** Cada nivel dura 15 minutos (opciones 20 y 30 en la pantalla de personaje). Las 30 oleadas del documento se comprimen con un reloj que alarga los primeros 6 minutos del documento (src/data/oleadas.ts: segundoDoc / segundoReal) para que el comienzo no sea una carrera. Cofres con evolucion, Arcanas (al partir, 11 y 21 del documento), desbloqueo de secretos y la maldicion de 20 minutos usan ese reloj. Lucas al terminar: x2 en 15 min para que un viaje rinda lo mismo. Niveles se abren con nivel 15/30/45/60 del perro. Medicion con bot experto sin invencibilidad: nivel 1 sobrevive 4,2 min en promedio (antes 3,4 con 30 min), nivel 3 3,7 min; invencible completa los niveles 1, 3, 4 y 5 sin errores.

**Avance 8 (2026-12-02):** jefes grandes en cola (ninguno antes de los 2:30, uno cada 55 s como minimo; los mosquitos luminosos y plateados no hacen cola) y arreglo del tiron al pegar: el golpe critico ya no congela el juego (antes 0,04 s por critico, decenas por segundo con el Volantin) y los temblores de los golpes de arma ya no se acumulan (Shake.addSoft). Medicion: con todas las armas y el equipo al maximo el juego gasta unos 3,7 ms por cuadro (update 0,7 + dibujo 3).
