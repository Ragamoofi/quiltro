import { Container, Graphics } from 'pixi.js';
import { formatNumber, t } from '../i18n/index.ts';
import { MAPAS, ordenar, ponerNombre, traer, type Tabla } from '../meta/ranking.ts';
import { PixelText } from './text.ts';
import { C, panel } from './widgets.ts';

const FILAS = 5;
const ROW = 12;
export const RANKING_HEIGHT = 34 + FILAS * ROW + 15;

/** El mapa elegido se recuerda mientras el juego está abierto (null = todos). */
let mapaElegido: number | null = null;

/** Número corto para que quepa: 12.345 → 12,3 mil; 4.500.000 → 4,5 M. */
export function corto(n: number): string {
  const una = (v: number): string => (v >= 100 ? String(Math.floor(v)) : String(Math.floor(v * 10) / 10).replace('.', ','));
  if (n >= 1e6) return `${una(n / 1e6)} M`;
  return n >= 1e4 ? `${una(n / 1e3)} mil` : formatNumber(n);
}

/**
 * Panel del menú con las 5 partidas de más daño. Las flechas cambian de mapa y la línea de abajo
 * deja cambiar el nombre con el que sales.
 */
export function rankingPanel(width: number): Container {
  const root = new Container();
  const bg = new Graphics();
  panel(bg, 0, 0, width, RANKING_HEIGHT, 'K', 'k', 'g', 'k');
  bg.rect(1, 14, width - 2, 1).fill(C('k'));
  const body = new Container();
  const title = new PixelText(t('ranking.titulo'), { color: 'a', outline: 'k' });
  title.position.set(Math.round((width - title.width) / 2), 3);
  root.addChild(bg, title, body);
  let tabla: Tabla | null = null;
  let estado = t('ranking.cargando');

  const text = (value: string, color: string, x: number, y: number, align: 'left' | 'right' | 'center' = 'left'): PixelText => {
    const p = new PixelText(value, { color, outline: 'k' });
    p.position.set(Math.round(align === 'left' ? x : align === 'right' ? x - p.width : x - p.width / 2), y);
    body.addChild(p);
    return p;
  };
  /** Zona tocable más grande que la letra (es para dedos); va encima de ella para que no la tape. */
  const touch = (x: number, y: number, w: number, h: number, fn: () => void): void => {
    const hit = new Graphics();
    hit.rect(x, y, w, h).fill({ color: 0xffffff, alpha: 0.001 });
    hit.eventMode = 'static';
    hit.cursor = 'pointer';
    hit.on('pointertap', (e) => {
      e.stopPropagation();
      fn();
    });
    body.addChild(hit);
  };

  const draw = (): void => {
    body.removeChildren().forEach((c) => c.destroy({ children: true }));
    const opciones: (number | null)[] = [null, ...MAPAS];
    const cambiar = (dir: number): void => {
      mapaElegido = opciones[(opciones.indexOf(mapaElegido) + dir + opciones.length) % opciones.length] ?? null;
      draw();
    };
    text('<', 'w', 8, 18);
    text('>', 'w', width - 8, 18, 'right');
    touch(0, 14, 34, 18, () => cambiar(-1));
    touch(width - 34, 14, 34, 18, () => cambiar(1));
    text(mapaElegido === null ? t('ranking.todos') : t(`niveles.${mapaElegido}.nombre`), 'i', width / 2, 18, 'center');

    const filas = tabla ? ordenar(tabla.base, mapaElegido, FILAS) : [];
    if (filas.length === 0) {
      const aviso = new PixelText(tabla ? t('ranking.vacio') : estado, { color: 'G', outline: 'k', maxWidth: width - 16, align: 'center' });
      aviso.position.set(Math.round((width - aviso.width) / 2), 50);
      body.addChild(aviso);
    }
    filas.forEach((f, i) => {
      const y = 34 + i * ROW;
      const mio = f.uid === tabla?.uid;
      text(`${i + 1}.`, i === 0 ? 'a' : 'G', 6, y);
      const dano = text(corto(f.d), i === 0 ? 'a' : 'w', width - 6, y, 'right');
      // El nombre se acorta hasta que quepa antes del número.
      let nombre = f.a;
      const label = text(nombre, mio ? 'V' : 'w', 20, y);
      while (nombre.length > 2 && label.x + label.width > dano.x - 4) {
        nombre = nombre.slice(0, -1);
        label.text = `${nombre}.`;
      }
    });
    if (tabla) {
      const y = RANKING_HEIGHT - 12;
      const clave = tabla.delAlbum ? 'ranking.tuAlias' : 'ranking.tuNombre';
      text(t(clave, { n: tabla.nombre }), 's', width / 2, y, 'center');
      if (!tabla.delAlbum)
        touch(0, y - 4, width, 16, () => {
          const nuevo = window.prompt(t('ranking.pedirNombre'), tabla?.nombre ?? '');
          if (nuevo !== null && ponerNombre(nuevo)) cargar();
        });
    }
  };

  const cargar = (): void => {
    void traer()
      .then((r) => {
        tabla = r;
      })
      .catch(() => {
        estado = t('ranking.sinConexion');
      })
      .finally(() => {
        if (!root.destroyed) draw();
      });
  };

  draw();
  cargar();
  return root;
}
