import type { SpriteDef } from '../types.ts';
import { volantin } from './armas.ts';
import { cohete, confeti, tejo, trompo } from './armas2.ts';
import { iconos } from './iconos.ts';
import { decoAntartica, decoNorte, decoPatagonia, decoSur } from './decoracion2.ts';
import { enemigosFase3, nubeToxica, proyectiles, remolinoDef, roca } from './enemigos2.ts';
import { jefesSprites } from './jefes.ts';
import { cuchaDef, moaiDef, objetosCucha, vecinosDef } from './cucha.ts';
import { personajesSprites } from './personajes.ts';
import { personajesSprites2 } from './personajes2.ts';
import { personajesSprites3 } from './personajes3.ts';
import { personajesSprites4 } from './personajes4.ts';
import { elencoSprites } from './elenco.ts';
import { importedFauna } from './faunaImported.ts';
import { manoDef, martinaDef, teclaDef, volantinAzul } from './historia.ts';
import { sueloAntartica, sueloCosta, sueloLagos, sueloNorte, sueloPatagonia, sueloSantiago, sueloSur } from './suelos.ts';
import { caja, chorrillana, completo, moteConHuesillo, silbido, sobre, temblor } from './objetos.ts';
import { carro, grifo, poste, quiosco } from './decoracion.ts';
import { digitos, globoGuau, hueso, rondaPunto, sombras, sopaipilla } from './efectos.ts';
import { paloma, zancudo } from './enemigos.ts';
import { quiltro } from './quiltro.ts';
import { sueloCentro } from './suelos.ts';
import { ciudadesSprites } from './ciudades.ts';
import { bolitas, emboqueBola } from './armas3.ts';
import { enemigosCiudad } from './enemigos3.ts';
import { enemigosDesierto } from './enemigos4.ts';
import { enemigosCiudades } from './enemigos5.ts';
import { enemigosFauna } from './enemigos6.ts';
import { jefesNiveles } from './jefes2.ts';
import { vidaSprites } from './vida.ts';
import { mapasSprites } from './mapas.ts';
import { mapasSurSprites } from './mapas2.ts';
import { mapasPatagoniaSprites } from './mapas3.ts';
import { mapasSantiagoSprites } from './mapas4.ts';
import { eventosSprites } from './eventos.ts';

/** Every sprite in the game. The build script and /sprites.html read this list. */
export const SPRITES: readonly SpriteDef[] = [
  elencoSprites.find(sprite => sprite.name === 'quiltro') ?? quiltro,
  zancudo,
  paloma,
  volantin,
  trompo,
  tejo,
  cohete,
  confeti,
  sopaipilla,
  completo,
  chorrillana,
  moteConHuesillo,
  silbido,
  temblor,
  caja,
  sobre,
  iconos,
  sombras,
  digitos,
  rondaPunto,
  globoGuau,
  hueso,
  poste,
  quiosco,
  carro,
  grifo,
  sueloCentro,
  sueloNorte,
  sueloSur,
  sueloPatagonia,
  sueloAntartica,
  sueloSantiago,
  sueloCosta,
  sueloLagos,
  ...decoNorte,
  ...decoSur,
  ...decoPatagonia,
  ...decoAntartica,
  ...enemigosFase3,
  proyectiles,
  roca,
  nubeToxica,
  remolinoDef,
  ...jefesSprites,
  ...personajesSprites.map((sprite) => importedFauna.find((updated) => updated.name === sprite.name) ?? elencoSprites.find(updated => updated.name === sprite.name) ?? sprite),
  ...personajesSprites3,
  ...personajesSprites4,
  ...personajesSprites2.map((sprite) => importedFauna.find((updated) => updated.name === sprite.name) ?? elencoSprites.find(updated => updated.name === sprite.name) ?? sprite),
  objetosCucha,
  cuchaDef,
  vecinosDef,
  moaiDef,
  martinaDef,
  volantinAzul,
  manoDef,
  teclaDef,
  ...ciudadesSprites,
  bolitas,
  emboqueBola,
  ...enemigosCiudad,
  ...enemigosDesierto,
  ...enemigosCiudades,
  ...enemigosFauna,
  ...jefesNiveles,
  ...vidaSprites,
  ...mapasSprites,
  ...mapasSurSprites,
  ...mapasPatagoniaSprites,
  ...mapasSantiagoSprites,
  ...eventosSprites,
];
