# ⚔️ La Aventura Constitucional

Videojuego educativo con mecánicas RPG para preparar oposiciones: recorre el Reino Constitucional y conquista cada región respondiendo preguntas tipo test sobre la Constitución Española de 1978.

Web app sin dependencias (HTML + CSS + JavaScript). Funciona abriendo `index.html` en el navegador.

## Jugar

- Abre `index.html` (doble clic) o sirve la carpeta: `python3 -m http.server 8000` y entra en <http://localhost:8000>.
- Toca una región desbloqueada del mapa. Tienes **3 vidas** por intento; cada fallo resta una.
- **+10 XP** por acierto y **+40 XP** la primera vez que completas una región. Cada 100 XP subes de nivel.
- Las preguntas se eligen al azar del banco y las opciones se barajan en cada intento.
- Atajos: teclas `1`–`4` para responder, `Enter` para continuar.

## Estado: v0.6

| Función | Estado |
|---|---|
| Mapa interactivo con regiones bloqueadas/desbloqueadas | ✅ |
| Personaje visible que se mueve por el mapa | ✅ |
| XP, niveles y vidas | ✅ |
| Guardado automático (LocalStorage) | ✅ |
| Sonidos (WebAudio, con interruptor) | ✅ |
| 330 preguntas en 10 regiones | ✅ |
| Modo repaso de preguntas falladas | ✅ |
| Un NPC por región con pista de estudio | ✅ |
| Misión «Perfecta»: región sin fallos (+20 XP, una vez por región) | ✅ |
| Misión «Veloz»: región con menos de 12 s de media por pregunta (+15 XP) | ✅ |
| Misión «Repaso al día»: un repaso completado cada día (+10 XP) | ✅ |
| Temporizador por pregunta, contador de racha y 8 logros | ✅ |
| Estética pixel (fuente Press Start 2P) | ✅ |
| Sprites pixel art propios: héroe, 10 NPC y 10 edificios | ✅ |
| Animación de caminar del personaje | ✅ |
| Estadísticas por título y logros | ✅ |

Consulta [ROADMAP.md](ROADMAP.md) para lo que viene.

## Estructura

```
index.html        Interfaz
style.css         Estilos
js/questions.js   Regiones y banco de preguntas (aquí se añaden preguntas)
js/sprites.js     Sprites 16x16 dibujados en código (personajes y edificios)
js/logic.js       Reglas del juego (XP, niveles, logros) sin DOM, testeable
js/game.js        Interfaz: mapa, partida, estadísticas, guardado, sonido
tools/validate.js Valida el banco de preguntas y prueba la lógica
```

## Añadir preguntas

Edita `js/questions.js` y añade objetos a la región correspondiente:

```js
{ q: "Enunciado de la pregunta", o: ["Correcta", "Distractor 1", "Distractor 2", "Distractor 3"], a: 0, art: "Art. 14" }
```

`a` es el índice de la opción correcta en el array original (el juego baraja las opciones al jugar). Después ejecuta:

```bash
node tools/validate.js
```

Comprueba 4 opciones distintas, índice válido, referencia al artículo, duplicados y que cada región tenga suficientes preguntas.

> Verificación: las 200 primeras preguntas se contrastaron el 10/12/2026 con el texto de la CE del Ministerio de la Presidencia (edición 2025, con la reforma del art. 49). Las 130 añadidas el 12/12/2026 se redactaron del texto de la CE, las respondió a ciegas un revisor independiente sin ver la clave (130 de 130 coincidencias) y se contrastaron con el texto de La Moncloa, salvo las del Título Preliminar, que no pudieron abrirse. Si la Constitución se reforma, hay que revisarlas.

## Licencia

Pendiente de decidir por el autor.
