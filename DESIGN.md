# Un día con Benito

## Brief
Página de fan estática (HTML, CSS, JS, sin build) con los ocho álbumes de estudio de Bad Bunny.
Audiencia: el dueño y sus amigos, fans. Trabajo de la página: recorrer la discografía y escuchar
adelantos. Idioma: español. Sin cuentas, sin backend. Reglas del dueño: sin hover que mueva o
agrande, sin eyebrows, sin rayas de color decorativas, sin rayas largas en el texto.

## Concepto (elegido entre tres)
| | A. Un día en Puerto Rico (lugar) | B. Las fotos que debimos tirar (nombre del álbum) | C. Dembow (material) |
|---|---|---|---|
| Idea | La discografía es un solo día: cada álbum aparece a la hora que le toca, del campo al amanecer hasta la madrugada | La discografía es un rollo de fotos que se revelan al bajar | Toda la página late en el patrón 3+3+2 del dembow |
| Ancla | DtMF es el campo de mañana; UVST atardece; YHLQMDLG es perreo de noche; NSLQVAPM es casi medianoche; X 100PRE salió a medianoche de Nochebuena | El título de DtMF | El ritmo del reggaetón |
| Firma | El cielo cambia con el scroll y cada portada sale como el sol a su hora | Flash y revelado por foto | Rejilla que pulsa |
| O/F/Fe/P | 4 / 5 / 4 / 2 | 4 / 4 / 4 / 3 | 4 / 3 / 3 / 3 |

Elegido A. De B se toma el cierre: "y mañana, otra vez".

```
Idea:        La discografía es un solo día en Puerto Rico; cada álbum sale a su hora.
Metáfora:    El cielo del Caribe en 24 horas.
Firma:       Un cielo en WebGL movido por una sola variable (la hora, que avanza con el scroll).
             Cada portada es el sol o la luna de su capítulo: sube por el arco solar hasta su hora.
Emoción:     Calor, nostalgia de verano, noche larga.
Verbo:       "pasa como el día": sube despacio, se posa, se apaga. expo.out, duraciones largas.
Captura:     Un Verano Sin Ti flotando sobre un atardecer naranja y violeta, con "6:30 p. m." enorme.
```

## Sistema
- Paleta: el fondo es el cielo (variable). Tinta de día #16110d, tinta de noche #fff4e6,
  línea = tinta al 14 %, telón del loader #070812. Sin acento: el color lo pone el cielo.
- Tipos: Big Shoulders Display (display, horas, títulos; condensada de cartel) + Host Grotesk (texto y UI).
- Escala: mega clamp(4rem, 1.2rem + 14vw, 16rem); xl clamp(2.5rem, 1.4rem + 4.8vw, 6rem); cuerpo 17px.
- Retícula: 12 columnas, gutter clamp(20px, 4vw, 48px), contenedor 1400px. Esquinas: nombre arriba
  izquierda, índice arriba derecha, reloj abajo izquierda, pista/reproductor abajo derecha.
- Forma: radio 4px en portadas, 999px en pastillas. Nada más redondeado.
- Movimiento: una sola familia (expo.out / expo.inOut). Scroll con Lenis sobre el ticker de GSAP.
- Capítulos: escenario pegajoso de 100svh sobre 220svh de recorrido; después, la lista de canciones.
  Orden por hora del día (no por año); la fecha real va en cada capítulo.

| Hora | Álbum | Lado del texto |
|---|---|---|
| 6:30 a. m. | DeBÍ TiRAR MáS FOToS | derecha |
| 10:00 a. m. | OASIS | derecha |
| 12:30 p. m. | LAS QUE NO IBAN A SALIR | abajo |
| 6:30 p. m. | Un Verano Sin Ti | izquierda |
| 9:00 p. m. | YHLQMDLG | izquierda |
| 11:30 p. m. | nadie sabe lo que va a pasar mañana | derecha |
| 12:00 a. m. | X 100PRE | derecha |
| 3:00 a. m. | EL ÚLTIMO TOUR DEL MUNDO | abajo |

## Prueba de genericidad
Un modelo genérico haría: fondo negro, tarjetas de álbum en grilla, hover con zoom. Aquí no hay
tarjetas ni grilla; el cielo es el layout. Cambié el orden cronológico por el orden del día para que
la idea mande. Reducido movimiento / sin WebGL: cada capítulo pinta su cielo con un degradado fijo.

## Ajustes del 7 de diciembre de 2026
- El sol o la luna del cielo nunca saltan: persiguen su objetivo con retraso y la luz baja mientras viajan. Cuando empieza un capítulo, el sol baja del cielo al punto por donde sale la portada y se funde con ella (la portada es el sol de ese capítulo).
- La portada sube desenfocada y se aclara al posarse; al final del tramo portada y texto se desvanecen para que el escenario se suelte vacío, sin corte.
- Arco realista: de día el sol cruza de izquierda (este) a derecha (oeste); de noche la luna se queda en la mitad derecha, lejos de las listas. En teléfonos, durante las listas, se va arriba detrás de la banda desenfocada.
- Banda superior con desenfoque progresivo (cinco capas con máscara) detrás de la marca y el índice.
- Cada canción muestra la hora a la que sonaría si el disco arranca a su hora. El final repite el día con las ocho portadas y lleva el crédito de Frederic Jasmin (Cahuita, Limón, Costa Rica).
- Portada: retrato real de Benito (Glenn Francis, 2019, CC BY-SA 4.0, Wikimedia Commons) en duotono con los colores del amanecer, fundido al cielo por los bordes, y su firma real (dominio público) bajo el texto. Crédito en el pie.
