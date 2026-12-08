# Auditoría de Quiltro: balance, mecánicas, progresión y rendimiento

8 de diciembre de 2026. Las secciones 1 a 4 describen el juego **antes** de los arreglos; lo que se cambió después está al final.

## Resumen

1. **El Caleuchito está roto:** sin ninguna mejora llegó a la meta en 5 de 5 partidas.
2. **La Paloma de la paz hace demasiado daño y además es el arma que más traba el juego.**
3. **La dificultad de los niveles está desordenada:** el 2 es mucho más fácil que el 1 y el 3.
4. **Al principio se muere muy rápido y al final no se pierde.**
5. **No encontré fugas de memoria**, y el control antitrampas del ranking no debería bloquear puntajes legítimos.

## Cómo se midió

Unas 490 partidas de 15 minutos jugadas por el jugador automático del juego, más una prueba de carga en este PC y lectura del código.

**Ojo:** el jugador automático no es una persona. Cada cifra sale de pocas partidas (2 a 20), así que los porcentajes pueden moverse 15 o 20 puntos. Sirven para comparar, no como valor exacto. "Gana" significa llegar vivo al minuto 15.

## 1. Balance

### Niveles (con El Quiltro)

| Nivel | Sin mejoras | 35 mejoras | Todas |
|---|---|---|---|
| 1 Norte | 10% | 20% | 92% |
| 2 Santiago | 25% | **79%** | 83% |
| 3 Valparaíso | 5% | **8%** | 92% |
| 4 Sur y Chiloé | 25% | 27% | 100% (3 partidas) |
| 5 Patagonia | 5% | 17% | 100% (2 partidas) |

La columna "Todas" no incluye la mejora de maldición.

### Personajes (nivel 1, sin mejoras)

- **Muy fuertes:** Caleuchito (5 de 5), Sapito (3 de 3), Picaflor (4 de 4), Chucao (3 de 5), Lagartija (2 de 3). Duran entre 12 y 15 minutos.
- **Muy débiles (unos 2 minutos):** Chilla, Pingüino, Vizcacha, Tucán, Chinchilla, Cernícalo, Loica, Coipo, Huiña, Puma. El Quiltro inicial dura 3,4.
- Varios fuertes se desbloquean tarde (Hora punta), así que es un premio razonable. **El Caleuchito no:** basta subir la Maraña de cables a nivel 4, y tiene 90% menos de espera, justo el máximo que permite el juego. Las mejoras de espera no le sirven de nada.
- La Loica se desbloquea tarde y aun así es débil.
- Chilla (velocidad) y Coipo (rerolls) pueden salir perjudicados porque el jugador automático no aprovecha bien esas ventajas. Conviene probarlos a mano antes de tocarlos.

### Armas (parte del daño de la partida cuando se llevan)

- **Dominan:** Paloma de la paz 72%, Alas de jote 49%, Llamas del fogón 47%, Los cachureos 42%.
- **Casi no se notan:** Conjuro 3%, Polvo de estrellas 4%, Luminaria 4%, Rayuela 5%.

### Muertes

- Con un jugador novato, 13 de 20 partidas terminan en el minuto 2, y la mitad de las muertes son por el Guanaco bravo.
- Con un jugador medio y sin mejoras, la partida típica es "mueres temprano o te vuelves imparable".

### Modos

- **Hora punta** funciona: es más difícil (1 de 6, duran 4,8 minutos en vez de 9) y paga más por minuto.
- **15, 20 o 30 minutos** pagan parecido por minuto (330 a 410 lucas). Ninguna duración es claramente mejor.

## 2. Progresión y economía

- **Abrir el siguiente nivel** (partidas que alcanzan el nivel exigido):

| Paso | Exige | Sin mejoras | 35 mejoras |
|---|---|---|---|
| 1 → 2 | nivel 15 | 90% | 100% |
| 2 → 3 | nivel 30 | 45% | 100% |
| 3 → 4 | nivel 45 | **10%** | **33%** |
| 4 → 5 | nivel 60 | 25% | 73% |

- El paso de Valparaíso al Sur es la muralla del juego.
- **Mejoras permanentes:** 88 en total, 1,9 millones de lucas. Las primeras 35 cuestan unas 17 mil (5 a 8 partidas). Las últimas 8 cuestan 1,34 millones, el 70% del total.
- Completar todo toma, como estimación, más de 100 partidas (25 a 30 horas). Para entonces el juego ya no ofrece resistencia.
- **Sobres del álbum:** un jugador nuevo casi no recibe por enemigos comunes (0,07 por partida). Uno mejorado, con 30 a 55 mil bajas, recibe 1,5 a 3 por partida solo de comunes. El máximo diario sigue frenando el total.
- Solo hay **3 objetivos**, frente a 44 logros y 41 personajes. A media partida falta una meta cercana.

## 3. Mecánicas y código

- **Ranking:** el mayor daño legítimo que medí fue 26,6 millones, menos del 10% de lo que permite la regla.
- **Código sin uso:** los premios por pilar de La Cucha están vacíos (`data/cucha.ts`). No se muestran en pantalla, así que el jugador no lo nota.
- Los 41 personajes se pueden desbloquear.

## 4. Rendimiento

Tiempo de cálculo y dibujo por cuadro, en este PC, con unos 200 enemigos. Para ir fluido a 60 cuadros por segundo hay que bajar de 16,7 ms.

| Armas | Promedio | Peores cuadros |
|---|---|---|
| 1 arma | 1,6 ms | 6 ms |
| 6 armas normales | 2 ms | 8 ms |
| Combinación del Ñandú (incluye Paloma de la paz) | 4,5 ms | **26 ms** |
| Combinación del Picaflor (Paloma, Bandada, fogón y otras) | 12,6 ms | **38 ms** |
| La misma, al final de una partida muy mejorada | 20 ms | **49 ms** |

- La causa principal son la **Paloma de la paz y la Bandada vándala**: disparan muchos proyectiles que atraviesan todo y duran 3 segundos, y el juego los redibujaba todos en cada cuadro (esto último era lo que más pesaba). Solas, al máximo, dan peores cuadros de 37 ms. Las Llamas del fogón vienen después (24 ms).
- **No medí en un teléfono.** Probablemente sea varias veces más lento que este PC (es una estimación), así que ahí se notarían los tirones, aunque el celular muestre menos enemigos.
- **Sin fugas de memoria** en 25 partidas seguidas.
- **Descarga:** unos 970 KB comprimidos, está bien. La hoja de dibujos mide 1024×2283 y podría dar problemas en teléfonos muy antiguos.

## Qué haría, en orden

| # | Cambio | Esfuerzo |
|---|---|---|
| 1 | Caleuchito: bajar de 90% a unos 35% menos de espera | Muy bajo |
| 2 | Paloma de la paz y Bandada: proyectiles que duren menos (4 → 2,5 s) y algo menos de daño. Arregla balance y tirones a la vez | Bajo |
| 3 | Suavizar los primeros 2 minutos (Guanaco bravo) | Bajo |
| 4 | Ordenar niveles: subir Santiago, bajar Valparaíso, y pedir nivel 35 en vez de 45 para abrir el Sur | Medio |
| 5 | Subir las armas flojas y los personajes débiles, después de probarlos a mano | Medio |
| 6 | Dar reto al jugador ya mejorado y abaratar las últimas mejoras | Medio |
| 7 | Más objetivos y borrar el código sin uso | Medio |

Los cambios 1 a 3 son los que más se notan por menos trabajo. Después de cada uno conviene volver a medir.

## Arreglos aplicados (sin publicar)

| Qué | Antes | Ahora |
|---|---|---|
| Caleuchito: menos espera | 90% | 60% |
| Paloma de la paz: daño por paloma (al máximo) | 10 (30) | 6 (14) |
| Paloma de la paz: enemigos que atraviesa | todos | 3 |
| Bandada vándala: daño / enemigos que atraviesa | 28 / todos | 18 / 5 |
| Duración de las palomas | 3 s | 2 s |
| Daño de los enemigos al empezar | completo | la mitad, sube hasta completo en el minuto 4 |

Además, las palomas y los jotes ahora se dibujan una sola vez y solo se mueven. Se ven igual.

### Corrección: el primer suavizado tenía un error

La mayoría de los enemigos de las oleadas se crean como si fuera el minuto 0. Por eso, en la primera versión publicada, pegaban **la mitad durante toda la partida**, y las mejoras que medí entonces (novato 5,5 minutos, jugador medio 7,9) eran efecto de ese error. Ya está corregido usando el reloj de la partida.

### Dificultad nueva (en un viaje de 15 minutos: desde el minuto 4, al máximo en el 8)

- **Perro muy mejorado:** desde 20 mejoras compradas, los enemigos aguantan y pegan más; con 80 o más, hasta 3 veces la vida y el doble de daño.
- **Santiago:** 50% más de vida y 25% más de daño.
- La ruta del día no cambia.

### Medido con todo corregido (llega a la meta)

| Caso | Antes de la auditoría | Ahora |
|---|---|---|
| Nivel 1, todas las mejoras | 92% | 9 de 12 |
| Nivel 2, sin mejoras | 25% | 1 de 12 |
| Nivel 2, 35 mejoras (*) | 79% | 4 de 8 |
| Nivel 2, todas | 83% | 4 de 6 |
| Nivel 3, todas | 92% | 1 de 6 |
| Nivel 1, sin mejoras | 10% | 2 de 20 |
| Caleuchito, sin mejoras | 5 de 5 | 2 de 10 |
| Picaflor / Sapito, sin mejoras | siempre | 7 de 8 / 5 de 5 |

- El jugador novato dura 3,7 minutos (antes 3,4) y 8 de 20 partidas terminan antes del minuto 3: el inicio quedó apenas más suave.
- (*) Medido con un castigo por mejoras algo menor que el final; debería quedar igual o un poco más difícil.
- No medí de nuevo los niveles 4 y 5.
