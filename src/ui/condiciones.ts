import { ARMAS } from '../data/armas.ts';
import { JEFES } from '../data/jefes.ts';
import { pasajeAt } from '../data/pasajes.ts';
import type { UnlockCondition } from '../data/personajes.ts';
import { CIUDADES } from '../data/zonas.ts';
import { formatNumber, t } from '../i18n/index.ts';

/** The sentence that says how a character is unlocked. */
export function condicionTexto(u: UnlockCondition): string {
  switch (u.kind) {
    case 'inicio':
      return t('meta.condicion.inicio');
    case 'llegarA': {
      const city = CIUDADES.find((x) => x.id === u.ciudad);
      return t('meta.condicion.llegarA', { lugar: city ? t(city.i18n) : u.ciudad });
    }
    case 'total':
      return t(`meta.condicion.${u.stat}`, { n: formatNumber(u.cantidad) });
    case 'pasaje':
      return t('meta.condicion.pasaje', { nombre: t(`${pasajeAt(u.ganados - 1).i18n}.nombre`) });
    case 'vencer': {
      const boss = JEFES.find((j) => j.id === u.jefe);
      return t('meta.condicion.vencer', { jefe: boss ? t(`${boss.i18n}.nombre`) : u.jefe });
    }
    case 'arma': {
      const weapon = ARMAS.find((a) => a.id === u.arma);
      return t('meta.condicion.arma', { arma: weapon ? t(`${weapon.i18n}.nombre`) : u.arma, n: u.nivel });
    }
    case 'curar':
      return t('meta.condicion.curar', { n: formatNumber(u.cantidad) });
    case 'lucasPartida':
      return t('meta.condicion.lucasPartida', { n: formatNumber(u.cantidad) });
    case 'maldicion20':
      return t('meta.condicion.maldicion20');
    case 'nivel':
      return t('meta.condicion.nivel', { n: u.nivel });
    case 'hora':
      return t('meta.condicion.hora', { n: u.nivel });
    case 'horaTodos':
      return t('meta.condicion.horaTodos');
    case 'arcanas':
      return t('meta.condicion.arcanas', { n: u.cantidad });
    case 'coleccion':
      return t('meta.condicion.coleccion');
    case 'evolucion': {
      const weapon = ARMAS.find((a) => a.id === u.arma);
      return t('meta.condicion.evolucion', { arma: weapon ? t(`${weapon.i18n}.nombre`) : u.arma });
    }
  }
}
