/* Banco de preguntas y definición del mapa.
 * Formato de pregunta: { q: enunciado, o: [4 opciones], a: índice correcto (0-3), art: referencia }
 * Las opciones se barajan en cada partida, así que el orden aquí no importa.
 * Revisa siempre las preguntas contra el texto vigente de la CE antes de estudiar con ellas.
 */
(function (root) {
  const REGIONS = [
    { id: "preliminar",  name: "Título Preliminar",        icon: "🌟", pos: [10, 84], run: 5, desc: "Arts. 1–9. Los cimientos del Reino." },
    { id: "derechos",    name: "Derechos y Libertades",    icon: "🛡️", pos: [28, 68], run: 5, desc: "Arts. 10–55. La armadura de los ciudadanos." },
    { id: "corona",      name: "La Corona",                icon: "👑", pos: [12, 50], run: 5, desc: "Arts. 56–65. El castillo del Jefe del Estado." },
    { id: "cortes",      name: "Cortes Generales",         icon: "🏛️", pos: [32, 36], run: 5, desc: "Arts. 66–96. La ciudad de las leyes." },
    { id: "gobierno",    name: "El Gobierno",              icon: "⚙️", pos: [52, 48], run: 5, desc: "Arts. 97–107. La fortaleza del Ejecutivo." },
    { id: "judicial",    name: "Poder Judicial",           icon: "⚖️", pos: [52, 24], run: 5, desc: "Arts. 117–127. El bosque de los tribunales." },
    { id: "territorial", name: "Organización Territorial", icon: "🏔️", pos: [72, 36], run: 5, desc: "Arts. 137–158. Las montañas de las autonomías." },
    { id: "economia",    name: "Economía y Hacienda",      icon: "💰", pos: [86, 54], run: 5, desc: "Arts. 128–136. El mercado del Reino." },
    { id: "reforma",     name: "Reforma Constitucional",   icon: "🔥", pos: [74, 74], run: 5, desc: "Arts. 166–169. La forja de la Constitución." },
    { id: "tribunal",    name: "Tribunal Constitucional Maestro", icon: "🐉", pos: [88, 14], run: 7, boss: true, desc: "Arts. 159–165. El guardián final del Reino." }
  ];

  const QUESTIONS = {
    preliminar: [
      { q: "¿Cuáles son los valores superiores del ordenamiento jurídico según el art. 1.1 CE?",
        o: ["Libertad, justicia, igualdad y pluralismo político", "Libertad, igualdad, fraternidad y solidaridad", "Justicia, paz, igualdad y democracia", "Libertad, seguridad, propiedad y pluralismo político"], a: 0, art: "Art. 1.1" },
      { q: "Según el art. 1.3 CE, la forma política del Estado español es:",
        o: ["La Monarquía parlamentaria", "La República parlamentaria", "La Monarquía federal", "La Monarquía absoluta con Cortes"], a: 0, art: "Art. 1.3" },
      { q: "Según el art. 1.2 CE, la soberanía nacional reside en:",
        o: ["El pueblo español, del que emanan los poderes del Estado", "El Rey y las Cortes Generales", "Las Cortes Generales", "El Gobierno y los Tribunales"], a: 0, art: "Art. 1.2" },
      { q: "Respecto al castellano, el art. 3.1 CE establece que:",
        o: ["Es la lengua oficial del Estado; todos los españoles tienen el deber de conocerla y el derecho a usarla", "Es la única lengua oficial en todo el territorio", "Es lengua oficial, pero solo existe el deber de conocerla en las CCAA sin lengua propia", "Es lengua oficial y solo existe el derecho a usarla, sin deber de conocerla"], a: 0, art: "Art. 3.1" },
      { q: "La bandera de España, según el art. 4.1 CE, está formada por:",
        o: ["Tres franjas horizontales: roja, amarilla y roja, siendo la amarilla de doble anchura", "Tres franjas horizontales de igual anchura: roja, amarilla y roja", "Dos franjas horizontales: roja y amarilla", "Tres franjas verticales: roja, amarilla y roja"], a: 0, art: "Art. 4.1" },
      { q: "¿Cuál de estos principios garantiza expresamente el art. 9.3 CE?",
        o: ["La interdicción de la arbitrariedad de los poderes públicos", "La irretroactividad de todas las leyes sin excepción", "La unidad jurisdiccional", "La supremacía del Poder Ejecutivo"], a: 0, art: "Art. 9.3" },
      { q: "Según el art. 6 CE, los partidos políticos son:",
        o: ["Instrumento fundamental para la participación política", "Órganos del Estado", "Titulares de la soberanía nacional", "Sujetos exclusivos de la iniciativa legislativa"], a: 0, art: "Art. 6" },
      { q: "Según el art. 8 CE, la misión de las Fuerzas Armadas es:",
        o: ["Garantizar la soberanía e independencia de España, defender su integridad territorial y el ordenamiento constitucional", "Garantizar la seguridad ciudadana y el libre ejercicio de los derechos", "Ejecutar la política exterior del Gobierno", "Defender únicamente el territorio peninsular e insular"], a: 0, art: "Art. 8.1" }
    ],

    derechos: [
      { q: "Según el art. 14 CE, los españoles son iguales ante la ley sin que pueda prevalecer discriminación alguna por razón de:",
        o: ["Nacimiento, raza, sexo, religión, opinión o cualquier otra condición o circunstancia personal o social", "Solo raza, sexo y religión", "Solo nacimiento y opinión", "Nacimiento, raza, sexo y nivel de renta únicamente"], a: 0, art: "Art. 14" },
      { q: "Sobre la pena de muerte, el art. 15 CE dispone que queda abolida:",
        o: ["Salvo lo que puedan disponer las leyes penales militares para tiempos de guerra", "Sin excepción alguna", "Salvo para delitos de terrorismo", "Salvo en casos de estado de excepción"], a: 0, art: "Art. 15" },
      { q: "La detención preventiva, según el art. 17.2 CE, no podrá durar más del tiempo estrictamente necesario y, en todo caso, un máximo de:",
        o: ["Setenta y dos horas", "Cuarenta y ocho horas", "Veinticuatro horas", "Cinco días"], a: 0, art: "Art. 17.2" },
      { q: "Según el art. 18.2 CE, la entrada o registro en un domicilio requiere consentimiento del titular o resolución judicial, salvo en caso de:",
        o: ["Flagrante delito", "Sospecha fundada de delito", "Orden de la autoridad gubernativa", "Cualquier delito grave"], a: 0, art: "Art. 18.2" },
      { q: "El derecho de reunión pacífica y sin armas, según el art. 21.1 CE:",
        o: ["No necesitará autorización previa", "Requiere autorización previa de la autoridad gubernativa", "Requiere autorización judicial", "Solo se reconoce en lugares cerrados"], a: 0, art: "Art. 21.1" },
      { q: "Según el art. 27.4 CE, la enseñanza básica es:",
        o: ["Obligatoria y gratuita", "Obligatoria, pero no necesariamente gratuita", "Gratuita, pero no obligatoria", "Obligatoria y gratuita solo en centros públicos"], a: 0, art: "Art. 27.4" },
      { q: "¿Qué derechos son tutelables mediante recurso de amparo ante el Tribunal Constitucional (art. 53.2 CE)?",
        o: ["El art. 14, la Sección 1.ª del Capítulo II del Título I y la objeción de conciencia (art. 30)", "Todos los derechos del Título I", "Solo los derechos del Capítulo III", "Solo el art. 14 y el derecho a la vida"], a: 0, art: "Art. 53.2" },
      { q: "Según el art. 12 CE, los españoles son mayores de edad a los:",
        o: ["Dieciocho años", "Dieciséis años", "Veintiún años", "Diecisiete años"], a: 0, art: "Art. 12" },
      { q: "El derecho de petición, según el art. 29 CE, puede ejercerse:",
        o: ["Individual y colectivamente, por escrito, en la forma y con los efectos que determine la ley", "Solo individualmente", "Solo colectivamente por asociaciones", "Solo de forma oral ante la Administración"], a: 0, art: "Art. 29" },
      { q: "El Defensor del Pueblo, regulado en el art. 54 CE, es:",
        o: ["Alto comisionado de las Cortes Generales para la defensa de los derechos del Título I", "Un órgano dependiente del Gobierno", "Un órgano integrado en el Poder Judicial", "Un miembro del Tribunal Constitucional"], a: 0, art: "Art. 54" }
    ],

    corona: [
      { q: "Según el art. 56.1 CE, el Rey es:",
        o: ["Jefe del Estado, símbolo de su unidad y permanencia", "Jefe del Estado y del Gobierno", "Jefe del Estado y del Poder Judicial", "Jefe de las Cortes Generales"], a: 0, art: "Art. 56.1" },
      { q: "Según el art. 56.3 CE, la persona del Rey es:",
        o: ["Inviolable y no está sujeta a responsabilidad", "Inviolable, aunque responde ante el Tribunal Supremo", "Responsable ante las Cortes Generales", "Responsable solo en materia civil"], a: 0, art: "Art. 56.3" },
      { q: "Según el art. 57.1 CE, la Corona de España es hereditaria en:",
        o: ["Los sucesores de S. M. Don Juan Carlos I de Borbón, legítimo heredero de la dinastía histórica", "Los descendientes de Alfonso XIII", "La línea designada por las Cortes Generales", "Los sucesores designados libremente por el Rey"], a: 0, art: "Art. 57.1" },
      { q: "Según el art. 62 CE, corresponde al Rey, entre otras funciones:",
        o: ["Sancionar y promulgar las leyes", "Aprobar los Presupuestos Generales del Estado", "Dirigir la política exterior", "Nombrar libremente al Presidente del Gobierno"], a: 0, art: "Art. 62.a" },
      { q: "Los actos del Rey, según el art. 64 CE, serán refrendados por:",
        o: ["El Presidente del Gobierno y, en su caso, los Ministros competentes", "El Presidente del Congreso", "El Presidente del Tribunal Supremo", "El Consejo de Estado"], a: 0, art: "Art. 64.1" },
      { q: "Según el art. 65.2 CE, el Rey nombra y releva libremente a:",
        o: ["Los miembros civiles y militares de su Casa", "Los Ministros del Gobierno", "Los Magistrados del Tribunal Supremo", "Los Presidentes de las Comunidades Autónomas"], a: 0, art: "Art. 65.2" },
      { q: "Según el art. 56.2 CE, el título del Rey es:",
        o: ["Rey de España, pudiendo utilizar los demás que correspondan a la Corona", "Rey de las Españas", "Jefe de la Nación", "Rey constitucional de España"], a: 0, art: "Art. 56.2" }
    ],

    cortes: [
      { q: "Según el art. 66.1 CE, las Cortes Generales están formadas por:",
        o: ["El Congreso de los Diputados y el Senado", "El Congreso, el Senado y el Gobierno", "El Congreso y el Consejo de Estado", "El Senado y las Asambleas Autonómicas"], a: 0, art: "Art. 66.1" },
      { q: "¿Cuál es una función de las Cortes Generales según el art. 66.2 CE?",
        o: ["Ejercer la potestad legislativa del Estado, aprobar sus Presupuestos y controlar la acción del Gobierno", "Dirigir la política interior y exterior", "Administrar la justicia", "Nombrar a los Presidentes de las Comunidades Autónomas"], a: 0, art: "Art. 66.2" },
      { q: "El Congreso de los Diputados se compone, según el art. 68.1 CE, de un mínimo de 300 y un máximo de:",
        o: ["400 Diputados", "350 Diputados", "450 Diputados", "500 Diputados"], a: 0, art: "Art. 68.1" },
      { q: "El mandato de los Diputados y Senadores termina, según el art. 68.4 CE, a los:",
        o: ["Cuatro años de su elección o el día de la disolución de la Cámara", "Cinco años de su elección", "Seis años de su elección", "Tres años de su elección"], a: 0, art: "Art. 68.4" },
      { q: "En cada provincia peninsular se eligen, por sufragio, según el art. 69.2 CE:",
        o: ["Cuatro Senadores", "Dos Senadores", "Tres Senadores", "Cinco Senadores"], a: 0, art: "Art. 69.2" },
      { q: "La aprobación de una ley orgánica exige, según el art. 81.2 CE:",
        o: ["Mayoría absoluta del Congreso en una votación final sobre el conjunto del proyecto", "Mayoría simple del Congreso", "Mayoría de dos tercios de ambas Cámaras", "Mayoría absoluta del Senado"], a: 0, art: "Art. 81.2" },
      { q: "La iniciativa legislativa popular requiere, según el art. 87.3 CE, no menos de:",
        o: ["500.000 firmas acreditadas", "100.000 firmas acreditadas", "250.000 firmas acreditadas", "1.000.000 de firmas acreditadas"], a: 0, art: "Art. 87.3" },
      { q: "Los Diputados y Senadores son inviolables, según el art. 71.1 CE, por:",
        o: ["Las opiniones manifestadas en el ejercicio de sus funciones", "Cualquier acto realizado durante su mandato", "Los delitos cometidos dentro del recinto parlamentario", "Las deudas contraídas durante su mandato"], a: 0, art: "Art. 71.1" },
      { q: "El Senado es, según el art. 69.1 CE:",
        o: ["La Cámara de representación territorial", "La Cámara de revisión judicial", "La Cámara de control económico", "La Cámara de designación real"], a: 0, art: "Art. 69.1" }
    ],

    gobierno: [
      { q: "Según el art. 97 CE, el Gobierno:",
        o: ["Dirige la política interior y exterior, la Administración civil y militar y la defensa del Estado", "Ejerce la potestad legislativa del Estado", "Administra justicia en nombre del Rey", "Aprueba los Presupuestos Generales del Estado"], a: 0, art: "Art. 97" },
      { q: "Según el art. 98.1 CE, el Gobierno se compone de:",
        o: ["El Presidente, los Vicepresidentes en su caso, los Ministros y los demás miembros que establezca la ley", "El Presidente y los Ministros únicamente", "El Presidente, los Ministros y los Secretarios de Estado", "El Presidente y el Consejo de Estado"], a: 0, art: "Art. 98.1" },
      { q: "¿Quién propone el candidato a la Presidencia del Gobierno, según el art. 99 CE?",
        o: ["El Rey, previa consulta con los representantes de los grupos políticos y a través del Presidente del Congreso", "El Presidente del Congreso por sí solo", "El Presidente saliente del Gobierno", "El Senado por mayoría absoluta"], a: 0, art: "Art. 99.1" },
      { q: "El Gobierno cesa, según el art. 101.1 CE, tras:",
        o: ["La celebración de elecciones generales, la pérdida de confianza parlamentaria o la dimisión o fallecimiento de su Presidente", "Cada reforma de los Presupuestos", "Cada cambio en la composición del Senado", "La disolución del Senado únicamente"], a: 0, art: "Art. 101.1" },
      { q: "El Gobierno responde solidariamente en su gestión política ante:",
        o: ["El Congreso de los Diputados", "El Senado", "El Rey", "El Tribunal Supremo"], a: 0, art: "Art. 108" },
      { q: "La moción de censura debe ser propuesta, según el art. 113.2 CE, al menos por:",
        o: ["La décima parte de los Diputados, e incluir un candidato a la Presidencia del Gobierno", "La mitad de los Diputados", "Una quinta parte de los Senadores", "Un tercio de los Diputados, sin candidato alternativo"], a: 0, art: "Art. 113" },
      { q: "El estado de alarma es declarado, según el art. 116.2 CE, por el Gobierno mediante decreto por un plazo máximo de:",
        o: ["Quince días, dando cuenta al Congreso", "Treinta días", "Sesenta días", "Ocho días"], a: 0, art: "Art. 116.2" },
      { q: "Según el art. 103.1 CE, la Administración Pública sirve con objetividad los intereses generales y actúa de acuerdo con los principios de:",
        o: ["Eficacia, jerarquía, descentralización, desconcentración y coordinación, con sometimiento pleno a la ley y al Derecho", "Eficacia, rapidez, transparencia y economía", "Legalidad, eficiencia y publicidad", "Jerarquía, secreto administrativo y centralización"], a: 0, art: "Art. 103.1" }
    ],

    judicial: [
      { q: "Según el art. 117.1 CE, la justicia emana del pueblo y se administra en nombre de:",
        o: ["El Rey, por Jueces y Magistrados independientes, inamovibles, responsables y sometidos únicamente al imperio de la ley", "El Gobierno, por Jueces y Magistrados nombrados por el Ejecutivo", "Las Cortes Generales", "El Consejo General del Poder Judicial"], a: 0, art: "Art. 117.1" },
      { q: "El art. 117.6 CE dispone que se prohíben:",
        o: ["Los Tribunales de excepción", "Los Tribunales de Jurado", "Los Juzgados de Paz", "Los tribunales consuetudinarios"], a: 0, art: "Art. 117.6" },
      { q: "El Consejo General del Poder Judicial, según el art. 122.3 CE, está presidido por el Presidente del Tribunal Supremo y compuesto por:",
        o: ["Veinte miembros nombrados por el Rey por cinco años", "Doce miembros nombrados por diez años", "Quince miembros nombrados por seis años", "Veinticinco miembros nombrados por cuatro años"], a: 0, art: "Art. 122.3" },
      { q: "Según el art. 124 CE, el Ministerio Fiscal tiene por misión:",
        o: ["Promover la acción de la justicia en defensa de la legalidad, de los derechos de los ciudadanos y del interés público", "Juzgar y hacer ejecutar lo juzgado", "Gobernar el Poder Judicial", "Defender únicamente los intereses del Gobierno"], a: 0, art: "Art. 124.1" },
      { q: "El art. 125 CE reconoce a los ciudadanos la posibilidad de:",
        o: ["Ejercer la acción popular y participar en la Administración de Justicia mediante el Jurado", "Dictar sentencias en causas menores", "Nombrar directamente a los Jueces", "Recurrir directamente al Tribunal Constitucional"], a: 0, art: "Art. 125" },
      { q: "Las sentencias, según el art. 120.3 CE, serán siempre:",
        o: ["Motivadas y se pronunciarán en audiencia pública", "Secretas hasta su firmeza", "Motivadas, pero comunicadas solo por escrito", "Públicas, pero sin necesidad de motivación"], a: 0, art: "Art. 120.3" },
      { q: "Según el art. 123.1 CE, el Tribunal Supremo es:",
        o: ["El órgano jurisdiccional superior en todos los órdenes, salvo lo dispuesto en materia de garantías constitucionales", "El órgano jurisdiccional superior sin excepción alguna", "El órgano de gobierno de los jueces", "El máximo intérprete de la Constitución"], a: 0, art: "Art. 123.1" },
      { q: "Según el art. 119 CE, la justicia será gratuita:",
        o: ["Cuando así lo disponga la ley y, en todo caso, respecto de quienes acrediten insuficiencia de recursos para litigar", "Siempre, para todos los ciudadanos", "Solo en el orden penal", "Solo para los españoles residentes en territorio nacional"], a: 0, art: "Art. 119" }
    ],

    territorial: [
      { q: "Según el art. 137 CE, el Estado se organiza territorialmente en:",
        o: ["Municipios, provincias y Comunidades Autónomas", "Municipios, comarcas y regiones", "Provincias, regiones y Comunidades Autónomas", "Municipios y Comunidades Autónomas"], a: 0, art: "Art. 137" },
      { q: "¿Qué prohíbe el art. 145.1 CE?",
        o: ["La federación de Comunidades Autónomas", "La creación de Comunidades uniprovinciales", "La existencia de lenguas cooficiales", "La agrupación de municipios"], a: 0, art: "Art. 145.1" },
      { q: "Según el art. 140 CE, el gobierno y administración de los municipios corresponde a:",
        o: ["Sus Ayuntamientos, integrados por Alcaldes y Concejales", "Las Diputaciones Provinciales", "El delegado del Gobierno", "Las Asambleas autonómicas"], a: 0, art: "Art. 140" },
      { q: "Según el art. 141.2 CE, el gobierno y la administración autónoma de las provincias corresponden a:",
        o: ["Diputaciones u otras Corporaciones de carácter representativo", "Los Gobernadores civiles", "Los Alcaldes de las capitales de provincia", "Las Delegaciones del Gobierno"], a: 0, art: "Art. 141.2" },
      { q: "Para adoptar medidas contra una Comunidad Autónoma que atente gravemente al interés general de España, el art. 155 CE exige la aprobación de:",
        o: ["La mayoría absoluta del Senado", "La mayoría absoluta del Congreso", "Los tres quintos del Congreso", "Las dos terceras partes de las Cortes Generales"], a: 0, art: "Art. 155.1" },
      { q: "¿Cuál de estas materias es competencia exclusiva del Estado según el art. 149.1 CE?",
        o: ["Nacionalidad, inmigración, emigración, extranjería y derecho de asilo", "Ordenación del territorio, urbanismo y vivienda", "Asistencia social", "Cultura y patrimonio autonómico"], a: 0, art: "Art. 149.1.2.ª" },
      { q: "El art. 143.1 CE permite acceder al autogobierno a las provincias limítrofes con:",
        o: ["Características históricas, culturales y económicas comunes", "Más de un millón de habitantes", "Frontera con otro país", "Capital con puerto marítimo"], a: 0, art: "Art. 143.1" },
      { q: "El art. 147.2 CE establece que los Estatutos de Autonomía deben contener, entre otros extremos:",
        o: ["La denominación, delimitación territorial, organización y sede de las instituciones y las competencias asumidas", "El sistema fiscal completo de la Comunidad", "La política exterior de la Comunidad", "La designación de los Magistrados del Tribunal Supremo en su territorio"], a: 0, art: "Art. 147.2" }
    ],

    economia: [
      { q: "Según el art. 128.1 CE, toda la riqueza del país, sea cual fuere su titularidad, está:",
        o: ["Subordinada al interés general", "Sujeta a nacionalización", "Reservada al sector público", "Exenta de intervención pública"], a: 0, art: "Art. 128.1" },
      { q: "Según el art. 131.1 CE, el Estado, mediante ley, podrá:",
        o: ["Planificar la actividad económica general para atender las necesidades colectivas", "Prohibir la iniciativa privada", "Fijar el precio de todos los bienes", "Nacionalizar los sectores estratégicos sin indemnización"], a: 0, art: "Art. 131.1" },
      { q: "La potestad originaria para establecer tributos corresponde, según el art. 133.1 CE:",
        o: ["Exclusivamente al Estado, mediante ley", "A las Comunidades Autónomas", "Al Gobierno mediante decreto", "A las Corporaciones locales"], a: 0, art: "Art. 133.1" },
      { q: "El Gobierno debe presentar los Presupuestos Generales del Estado al Congreso, al menos:",
        o: ["Tres meses antes de la expiración de los del año anterior", "Un mes antes de su expiración", "Seis meses antes de su expiración", "Quince días antes de su expiración"], a: 0, art: "Art. 134.3" },
      { q: "El sistema tributario justo, según el art. 31.1 CE, se inspira en los principios de:",
        o: ["Igualdad y progresividad, sin alcance confiscatorio", "Proporcionalidad y regresividad", "Generalidad y confiscación progresiva", "Neutralidad y gratuidad"], a: 0, art: "Art. 31.1" },
      { q: "El Tribunal de Cuentas es, según el art. 136 CE:",
        o: ["El supremo órgano fiscalizador de las cuentas y de la gestión económica del Estado y del sector público", "Un órgano del Poder Judicial", "Un órgano dependiente del Gobierno", "El órgano que aprueba los Presupuestos"], a: 0, art: "Art. 136.1" },
      { q: "Los miembros del Tribunal de Cuentas, según el art. 136.3 CE, gozan de:",
        o: ["La misma independencia e inamovilidad que los Jueces", "Inmunidad parlamentaria", "Dependencia jerárquica del Gobierno", "Mandato revocable por el Congreso"], a: 0, art: "Art. 136.3" }
    ],

    reforma: [
      { q: "La iniciativa de reforma constitucional (art. 166 CE) se ejerce en los términos del art. 87.1 y 2, es decir, corresponde, entre otros, a:",
        o: ["El Gobierno, el Congreso, el Senado y las Asambleas de las Comunidades Autónomas", "Solo el Gobierno y el Rey", "Solo el Congreso y el Senado", "El Rey y el Tribunal Constitucional"], a: 0, art: "Art. 166" },
      { q: "En el procedimiento ordinario de reforma, los proyectos deben aprobarse por mayoría de:",
        o: ["Tres quintos de cada una de las Cámaras", "Mayoría absoluta del Congreso", "Dos tercios de cada Cámara", "Mayoría simple de las Cortes"], a: 0, art: "Art. 167.1" },
      { q: "En el procedimiento ordinario, el referéndum de ratificación se celebra si lo solicita, en quince días, una:",
        o: ["Décima parte de los miembros de cualquiera de las Cámaras", "Quinta parte de los Diputados", "Mayoría absoluta del Senado", "Cuarta parte de los Senadores"], a: 0, art: "Art. 167.3" },
      { q: "La revisión total de la Constitución, o parcial que afecte al Título Preliminar, Título II o Sección 1.ª del Capítulo II del Título I, exige aprobación por:",
        o: ["Dos tercios de cada Cámara, disolución inmediata de las Cortes, ratificación y nueva aprobación por dos tercios, y referéndum", "Tres quintos de cada Cámara y referéndum facultativo", "Mayoría absoluta de ambas Cámaras", "Mayoría simple del Congreso y referéndum obligatorio"], a: 0, art: "Art. 168" },
      { q: "Según el art. 169 CE, no podrá iniciarse la reforma constitucional:",
        o: ["En tiempo de guerra o de vigencia de alguno de los estados del art. 116", "Durante los seis meses previos a unas elecciones", "En el primer año de legislatura", "Mientras el Congreso esté disuelto exclusivamente"], a: 0, art: "Art. 169" },
      { q: "En 2011 la Constitución se reformó para modificar el artículo:",
        o: ["135, sobre estabilidad presupuestaria", "49, sobre protección de personas con discapacidad", "1, sobre la forma de Estado", "155, sobre coerción estatal"], a: 0, art: "Reforma de 2011" }
    ],

    tribunal: [
      { q: "El Tribunal Constitucional se compone, según el art. 159.1 CE, de:",
        o: ["12 miembros nombrados por el Rey", "9 miembros nombrados por el Gobierno", "15 miembros nombrados por las Cortes", "20 miembros nombrados por el CGPJ"], a: 0, art: "Art. 159.1" },
      { q: "De los 12 Magistrados del TC, ¿cuántos se proponen por el Congreso?",
        o: ["Cuatro, por mayoría de tres quintos", "Dos, por mayoría simple", "Seis, por mayoría absoluta", "Cuatro, por mayoría simple"], a: 0, art: "Art. 159.1" },
      { q: "Los Magistrados del TC son designados por un período de:",
        o: ["Nueve años, renovándose por terceras partes cada tres", "Cinco años, renovándose por mitades", "Seis años, renovándose por terceras partes cada dos", "Nueve años, renovándose todos a la vez"], a: 0, art: "Art. 159.3" },
      { q: "Los Magistrados del TC deben ser juristas de reconocida competencia con más de:",
        o: ["Quince años de ejercicio profesional", "Diez años de ejercicio profesional", "Veinte años de ejercicio profesional", "Cinco años de ejercicio profesional"], a: 0, art: "Art. 159.2" },
      { q: "Según el art. 161.1.a) CE, el TC conoce del recurso de inconstitucionalidad contra:",
        o: ["Leyes y disposiciones normativas con fuerza de ley", "Reglamentos y circulares administrativas", "Sentencias del Tribunal Supremo", "Cualquier acto de la Administración"], a: 0, art: "Art. 161.1.a" },
      { q: "¿Quiénes están legitimados para interponer el recurso de inconstitucionalidad (art. 162.1.a CE)?",
        o: ["El Presidente del Gobierno, el Defensor del Pueblo, 50 Diputados, 50 Senadores y los órganos de las CCAA", "Cualquier ciudadano español", "Solo el Presidente del Gobierno y el Rey", "El Consejo de Estado y el Tribunal Supremo"], a: 0, art: "Art. 162.1.a" },
      { q: "La cuestión de inconstitucionalidad (art. 163 CE) la plantea:",
        o: ["Un órgano judicial cuando considere que una norma con rango de ley aplicable al caso pueda ser contraria a la Constitución", "El Defensor del Pueblo ante cualquier norma", "Cualquier ciudadano ante el TC", "El Presidente del Congreso"], a: 0, art: "Art. 163" },
      { q: "Las sentencias del TC, según el art. 164 CE, se publican en el BOE y:",
        o: ["Tienen valor de cosa juzgada a partir del día siguiente de su publicación y no cabe recurso contra ellas", "Pueden recurrirse ante el Tribunal Supremo", "Producen efectos solo entre las partes, sin efectos generales", "Requieren ratificación por las Cortes"], a: 0, art: "Art. 164" },
      { q: "¿Qué norma regula el funcionamiento del Tribunal Constitucional, según el art. 165 CE?",
        o: ["Una ley orgánica", "Un reglamento del Gobierno", "Una ley ordinaria", "Un decreto del Rey"], a: 0, art: "Art. 165" }
    ]
  };

  const api = { REGIONS: REGIONS, QUESTIONS: QUESTIONS };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else { root.REGIONS = REGIONS; root.QUESTIONS = QUESTIONS; }
})(typeof window !== "undefined" ? window : globalThis);
