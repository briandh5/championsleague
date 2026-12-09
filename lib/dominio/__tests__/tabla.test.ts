import { describe, expect, it } from "vitest";
import { calcularTabla, compararFilas, CRITERIOS_DESEMPATE, zonaTabla } from "../tabla";
import type { FilaTabla } from "../tipos";
import { equipo, partido, resultado } from "./fabrica";

const rma = equipo("rma", "Real Madrid");
const bar = equipo("bar", "Barcelona");
const liv = equipo("liv", "Liverpool");
const ars = equipo("ars", "Arsenal");

describe("calcularTabla", () => {
  it("suma 3 por victoria, 1 por empate y lleva goles", () => {
    const tabla = calcularTabla([resultado(rma, bar, 2, 1), resultado(liv, ars, 1, 1)]);
    const de = (id: string) => tabla.find((f) => f.equipo.id === id)!;
    expect(de("rma")).toMatchObject({ pj: 1, g: 1, e: 0, p: 0, gf: 2, gc: 1, pts: 3 });
    expect(de("bar")).toMatchObject({ pj: 1, g: 0, p: 1, pts: 0 });
    expect(de("liv")).toMatchObject({ e: 1, pts: 1 });
    expect(de("ars")).toMatchObject({ e: 1, pts: 1 });
  });

  it("con los mismos puntos ordena por diferencia de goles", () => {
    const tabla = calcularTabla([
      resultado(rma, bar, 3, 0),
      resultado(liv, ars, 4, 2),
      resultado(ars, bar, 2, 0),
      resultado(bar, liv, 1, 0),
    ]);
    // Los cuatro tienen 3 puntos: RMA +3, LIV +1, ARS 0, BAR -4.
    expect(tabla.map((f) => [f.equipo.id, f.pts, f.gf - f.gc, f.pos])).toEqual([
      ["rma", 3, 3, 1],
      ["liv", 3, 1, 2],
      ["ars", 3, 0, 3],
      ["bar", 3, -4, 4],
    ]);
  });

  it("con misma DG gana quien anotó más, y luego el orden alfabético", () => {
    // RMA y LIV ganan por uno, BAR y ARS pierden por uno: decide quién anotó más.
    expect(calcularTabla([resultado(rma, bar, 3, 2), resultado(liv, ars, 1, 0)]).map((f) => f.equipo.id)).toEqual(["rma", "liv", "bar", "ars"]);
  });

  it("cuenta el marcador en vivo pero no los partidos programados", () => {
    const tabla = calcularTabla([
      resultado(rma, bar, 1, 0, { estado: "vivo" }),
      partido(liv, ars, { estado: "programado" }),
    ]);
    expect(tabla.find((f) => f.equipo.id === "rma")?.pts).toBe(3);
    expect(tabla.find((f) => f.equipo.id === "liv")).toMatchObject({ pj: 0, pts: 0 });
  });

  it("ignora eliminatorias y cruces por definir", () => {
    const tbd = equipo("tbd", "Por definir");
    const tabla = calcularTabla([resultado(rma, bar, 5, 0, { fase: "Octavos" }), resultado(tbd, liv, 1, 0)]);
    expect(tabla).toEqual([]);
  });
});

describe("criterios de desempate (reglamento UEFA 2026/27, art. 18)", () => {
  /** Fila con todo empatado; cada prueba cambia solo lo que quiere comparar. */
  const base = (eq: ReturnType<typeof equipo>, cambios: Partial<FilaTabla> = {}): FilaTabla => ({
    equipo: eq, pos: 0, pj: 8, g: 4, e: 0, p: 4, gf: 10, gc: 10, pts: 12,
    gfVisita: 5, gVisita: 2, rivales: [], rivalesPts: 90, rivalesDg: 0, rivalesGf: 80,
    ...cambios,
  });
  const primero = (a: FilaTabla, b: FilaTabla) => [a, b].sort(compararFilas)[0].equipo.id;

  it("están en el orden oficial y sin enfrentamiento directo", () => {
    expect(CRITERIOS_DESEMPATE.map((c) => c.clave)).toEqual(["dg", "gf", "gfVisita", "g", "gVisita", "rivalesPts", "rivalesDg", "rivalesGf"]);
  });

  it("los puntos van antes que cualquier desempate", () => {
    expect(primero(base(rma, { pts: 12, gf: 5 }), base(liv, { pts: 13, gf: 1 }))).toBe("liv");
  });

  // Cada caso: Liverpool gana SOLO por ese criterio, aunque pierda en todos los que siguen.
  it.each([
    ["1. diferencia de goles", { gf: 11, gc: 9, gfVisita: 0, g: 0, gVisita: 0, rivalesPts: 0, rivalesDg: -50, rivalesGf: 0 }, {}],
    ["2. goles a favor", { gf: 12, gc: 12, gfVisita: 0, g: 0, gVisita: 0, rivalesPts: 0 }, {}],
    ["3. goles de visitante", { gfVisita: 6, g: 0, gVisita: 0, rivalesPts: 0 }, {}],
    ["4. partidos ganados", { g: 5, e: 0, p: 3, gVisita: 0, rivalesPts: 0 }, {}],
    ["5. ganados de visitante", { gVisita: 3, rivalesPts: 0, rivalesDg: -50 }, {}],
    ["6. puntos de los rivales", { rivalesPts: 91, rivalesDg: -50, rivalesGf: 0 }, {}],
    ["7. diferencia de goles de los rivales", { rivalesDg: 1, rivalesGf: 0 }, {}],
    ["8. goles de los rivales", { rivalesGf: 81 }, {}],
  ])("%s", (_nombre, ganaLiv, ganaRma) => {
    expect(primero(base(rma, ganaRma), base(liv, ganaLiv as Partial<FilaTabla>))).toBe("liv");
  });

  it("si todo empata, decide el nombre (no hay datos de disciplina ni coeficiente)", () => {
    expect(primero(base(liv), base(ars))).toBe("ars");
  });
});

describe("datos para desempatar", () => {
  it("cuenta goles y victorias de visitante", () => {
    const tabla = calcularTabla([resultado(rma, bar, 1, 3), resultado(bar, liv, 0, 2), resultado(liv, rma, 2, 2)]);
    const de = (id: string) => tabla.find((f) => f.equipo.id === id)!;
    expect(de("bar")).toMatchObject({ gfVisita: 3, gVisita: 1 });
    expect(de("liv")).toMatchObject({ gfVisita: 2, gVisita: 1 });
    expect(de("rma")).toMatchObject({ gfVisita: 2, gVisita: 0 });
  });

  it("suma puntos, diferencia y goles de los rivales enfrentados", () => {
    // RMA 2-0 BAR y BAR 1-1 LIV. Los rivales de RMA son solo BAR (1 pt, DG -2, 1 GF).
    const tabla = calcularTabla([resultado(rma, bar, 2, 0), resultado(bar, liv, 1, 1)]);
    const de = (id: string) => tabla.find((f) => f.equipo.id === id)!;
    expect(de("rma")).toMatchObject({ rivales: ["bar"], rivalesPts: 1, rivalesDg: -2, rivalesGf: 1 });
    // Rivales de BAR: RMA (3 pts, +2, 2 GF) y LIV (1 pt, 0, 1 GF).
    expect(de("bar")).toMatchObject({ rivalesPts: 4, rivalesDg: 2, rivalesGf: 3 });
  });

  it("decide por puntos de los rivales cuando lo demás empata", () => {
    const ata = equipo("ata", "Atalanta");
    const bod = equipo("bod", "Bodø/Glimt");
    // RMA y LIV ganan 1-0 en casa con el mismo marcador; el rival de LIV (ARS) sumó más puntos.
    const tabla = calcularTabla([resultado(rma, bar, 1, 0), resultado(liv, ars, 1, 0), resultado(ars, ata, 1, 0), resultado(bar, bod, 0, 0)]);
    const pos = (id: string) => tabla.find((f) => f.equipo.id === id)!.pos;
    expect(pos("liv")).toBeLessThan(pos("rma"));
  });
});

describe("zonaTabla", () => {
  it.each([
    [1, "octavos"],
    [8, "octavos"],
    [9, "playoff"],
    [24, "playoff"],
    [25, "fuera"],
    [36, "fuera"],
  ])("el lugar %i va a %s", (pos, zona) => {
    expect(zonaTabla(pos)).toBe(zona);
  });
});
