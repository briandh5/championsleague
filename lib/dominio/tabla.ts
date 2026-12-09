// Lógica pura del dominio, sin React ni navegador: se prueba con Vitest.
import type { Equipo, FilaTabla, Partido } from "./tipos";

const dg = (f: FilaTabla) => f.gf - f.gc;

/**
 * Criterios de desempate de la fase de liga, en el orden del artículo 18 del reglamento
 * de la UEFA Champions League 2026/27. No hay enfrentamiento directo en esta fase.
 * Los criterios 9 (puntos de disciplina) y 10 (coeficiente UEFA) necesitan datos que la app
 * no tiene, así que el último recurso es el orden alfabético.
 */
export const CRITERIOS_DESEMPATE: { clave: string; nombre: string; valor: (f: FilaTabla) => number }[] = [
  { clave: "dg", nombre: "Diferencia de goles", valor: dg },
  { clave: "gf", nombre: "Goles a favor", valor: (f) => f.gf },
  { clave: "gfVisita", nombre: "Goles a favor de visitante", valor: (f) => f.gfVisita },
  { clave: "g", nombre: "Partidos ganados", valor: (f) => f.g },
  { clave: "gVisita", nombre: "Partidos ganados de visitante", valor: (f) => f.gVisita },
  { clave: "rivalesPts", nombre: "Puntos de los rivales enfrentados", valor: (f) => f.rivalesPts },
  { clave: "rivalesDg", nombre: "Diferencia de goles de los rivales", valor: (f) => f.rivalesDg },
  { clave: "rivalesGf", nombre: "Goles a favor de los rivales", valor: (f) => f.rivalesGf },
];

/** Compara dos filas: primero puntos, luego cada criterio de desempate y al final el nombre. */
export function compararFilas(x: FilaTabla, y: FilaTabla): number {
  if (y.pts !== x.pts) return y.pts - x.pts;
  for (const c of CRITERIOS_DESEMPATE) {
    const d = c.valor(y) - c.valor(x);
    if (d !== 0) return d;
  }
  return x.equipo.nombre.localeCompare(y.equipo.nombre, "es");
}

/** Tabla de la fase de liga con los partidos terminados y los que están en juego (cuenta el marcador del momento). */
export function calcularTabla(partidos: Partido[]): FilaTabla[] {
  const filas = new Map<string, FilaTabla>();
  const fila = (eq: Equipo) => {
    let f = filas.get(eq.id);
    if (!f)
      filas.set(
        eq.id,
        (f = { equipo: eq, pos: 0, pj: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0, pts: 0, gfVisita: 0, gVisita: 0, rivales: [], rivalesPts: 0, rivalesDg: 0, rivalesGf: 0 }),
      );
    return f;
  };
  for (const m of partidos) {
    if (m.fase !== "Fase de liga" || m.local.id === "tbd") continue;
    const l = fila(m.local);
    const v = fila(m.visita);
    if (m.estado === "programado" || m.golesLocal === undefined || m.golesVisita === undefined) continue;
    const a = m.golesLocal;
    const b = m.golesVisita;
    l.pj++;
    v.pj++;
    l.gf += a;
    l.gc += b;
    v.gf += b;
    v.gc += a;
    v.gfVisita += b;
    l.rivales.push(v.equipo.id);
    v.rivales.push(l.equipo.id);
    if (a > b) {
      l.g++;
      l.pts += 3;
      v.p++;
    } else if (a < b) {
      v.g++;
      v.gVisita++;
      v.pts += 3;
      l.p++;
    } else {
      l.e++;
      v.e++;
      l.pts++;
      v.pts++;
    }
  }
  // Criterios 6 a 8: lo que suman, en conjunto, los rivales que cada club ya enfrentó.
  for (const f of filas.values()) {
    for (const id of f.rivales) {
      const r = filas.get(id)!;
      f.rivalesPts += r.pts;
      f.rivalesDg += dg(r);
      f.rivalesGf += r.gf;
    }
  }
  const orden = [...filas.values()].sort(compararFilas);
  orden.forEach((f, i) => (f.pos = i + 1));
  return orden;
}

export const zonaTabla = (pos: number) => (pos <= 8 ? "octavos" : pos <= 24 ? "playoff" : "fuera");
