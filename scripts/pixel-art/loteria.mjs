// Cartas de lotería: un nahual por etapa. Son simétricas, así que solo se dibuja la mitad izquierda.
import { PixelCanvas } from "./canvas.mjs";
import { SHADOW } from "./player.mjs";

export const CARD = 40;

const COLORS = {
  K: SHADOW, W: "#fff3df", R: "#d8293f", r: "#8f1733", Y: "#f4b23c", O: "#ee8434", N: "#8a4a2a", n: "#6b3420",
  T: "#2f9c95", E: "#3f9a5a", e: "#1f6644", P: "#f59ab0", p: "#e2708f", B: "#2f5fb3", G: "#5a4a74", g: "#8d7aa8", M: "#6b3a2a", m: "#ffc4cf", F: "#f0b98c", A: "#2f9c95",
};

const HALVES = {
  // Tecolote: la escuela.
  utel: ["..NN............", "..NNN...........", "..NNNN..........", "..NNNNNNN.......", "..NNNNNNNNNNNNNN", "..NNNNNNNNNNNNNN", "..NWWWWWWWNNNNNN", "..WWWWWWWWWNNNNN", "..WWYYYYYWWWNNNN", "..WYYYYYYYWWNNNN", "..WYYKKKYYWWWNNN", "..WYYKKKYYWWWYYN", "..WYYKKKYYWWWYYY", "..WYYYYYYYWWWYYY", "..WWYYYYYWWW.YYY", "..NWWWWWWWW..YYY", "..NNWWWWWW....YY", "..NNNNNN.......Y", "................", "TT.NNNNNNNNNNNNN", "TT.NWWNWWNWWNWWN", "TT.NNWNNWNNWNNWN", "TT.NNNNNNNNNNNNN", "TT..NWWNWWNWWNWW", "TTT.NNWNNWNNWNNW", ".TT.NNNNNNNNNNNN", ".TTT..NNNNNNNNNN", "..TT............", "...T..YY.YY.....", "......YY.YY.....", ".....YYYYYYY...."],
  // Mono: Ozomatli, el del juego.
  kataplum: ["..........RR.RRR", ".........RRR.RRR", ".....MMMMMMMMMMM", "...MMMMMMMMMMMMM", "..MMMMMMMMMMMMMM", "..MMMMMMMMMMMMMM", "..MMMFFFFFFMMMMM", "MMMMFFFFFFFFFMMM", "MFMMFFWWWWFFFFFM", "MFMMFWWWWWWFFFFF", "MFMMFWWKKWWFFFFF", "MFMMFWWKKWWFFFFF", "MMMMFFWWWWFFFFFF", "YMMMFFFFFFFFFFFF", "YYMMFFFFFFFFFKKF", "YYMMMFFFFFFFFKFF", "YY.MMFFFFFFFFFFF", ".Y.MMFKKKKKKKKKK", "...MMFKRRRRRRRRR", "...MMFFKWWRWWRWW", "....MMFFKRRRRRRR", "....MMMFFKKKKKKK", ".....MMMFFFFFFFF", "......MMMMMMMMMM", "................", "..RR.RRRRRRRRRRR", "..RR.RYYRYYRYYRY", "..RR.RRRRRRRRRRR", "......R..R..R..R"],
  // Guacamaya: la que habla por teléfono.
  supervecino: [".............RR.", "...........R.RRR", "...........RRRRR", ".......RRRRRRRRR", ".....RRRRRRRRRRR", "....RRRRRRRRRRRR", "...RRRWWWWWWRRRR", "...RRWWWWWWWWRRR", "...RWWWWWWWWWWRR", "...RWWBBBBWWWWRR", "...RWWBKKBWWWKKK", "...RWWBKKBWWKKKK", "...RWWBBBBWWKKKK", "...RWWWWWWWWKKKK", "...RRWKWKWWWKKKK", "...RRWWWWWWWKKKK", "....RRWWWWW.KKKK", ".....RRRRR..KKKK", ".............KKK", "..............KK", "BB.EE.RRRRRRR..K", "BB.EE.RRRRRRRRRR", "BB.EE.RRWRRWRRWR", "BB.EE.RRRRRRRRRR", "BB.EE.RRWRRWRRWR", "BBB.EE.RRRRRRRRR", ".BB.EE.RRRRRRRRR", ".BBB.EE..RRRRRRR", "..BB............", "...B..KK.KK.....", "......KK.KK....."],
  // Xoloitzcuintle: el guía de AfterLife.
  afterlife: ["GG..............", "GGG.............", "GgGG............", "GggGG...........", "GggGGG....K.K.K.", "GgggGGG..KKKKKKK", ".GggGGGGGGGGGGGG", ".GggGGGGGGGGGGGG", ".GGgGGGGGGGGGGGG", "..GGGGGGGGGGGGGg", "..GGGYYYYGGGGGGg", "..GGYYKKYYGGGGgg", "..GGYYKKYYGGGGgg", "..GGGYYYYGGGGGgg", "...GGGGGGGGGGGgg", "...GGGGGGGGGGggg", "....GGGGGGGGgggg", "....GGGGGGGggKKK", ".....GGGGGGgKKKK", ".....GGGGGGggKKK", "......GGGGGggggK", "......GGGGKKKKKK", ".......GGGWgWgRR", "........GGGgggRR", "..............RR", "..OO.OO.OO.OO.OO", ".OOOOOOOOOOOOOOO", ".OYOOYOOYOOYOOYO", ".OOOOOOOOOOOOOOO", "..OO.OO.OO.OO.OO"],
  // Serpiente: la medicina.
  asofarma: ["..R..T..R..T..R.", "..R..T..R..T..R.", "..RR.TT.RR.TT.RR", "..RR.TT.RR.TT.RR", "...TTTTTTTTTTTTT", "................", "..EEEEEEEEEEEEEE", ".EEEEEEEEEEEEEEE", ".EEWWWWWWEEEEEEE", ".EWWWWWWWWEEeeEE", ".EWWKKKKWWEEeeEE", ".EWWKKKKWWEEEEEE", ".EEWWWWWWEEEeeEE", ".EEEEEEEEEEEeeEE", ".EEEEEEEEEEEEEEE", ".EEeEEeEEeEEEEKE", "..EEEEEEEEEEEEEE", "..rrrrrrrrrrrrrr", "..rWWrWWrWWrWWrr", "..rWWrrWrrrrWrrr", "..rWWrrrrrrrrrrr", "..rWrrrrrrrrrrrr", "..rWrrrrrrrrRRRR", "..rrrrrrrrrRRRRR", "..EEEEEEErrRRRRR", "...EEEEEEE.RRRRR", "...........RRRRR", "...........RR..R", "...........RR...", "..........RR....", "..........R....."],
  // Conejo: el de las entregas.
  accesspack: [".....WWW........", "....WWWWW.......", "....WPPWW.......", "....WPPWW.......", "....WPPPWW......", "....WPPPWW......", "....WPPPWW......", ".....WPPWW......", ".....WPPWWW.....", ".....WWPPWWWWWWW", "......WWWWWWWWWW", ".....WWWWWWWWWWW", "....WWWWWWWWWWWW", "...WWWRRRRWWWWWW", "...WWRRRRRRWWWWW", "...WWRRKKRRWWWWW", "...WWRRKKRRWWWWW", "...WWWRRRRWWWWPP", "...WWWWWWWWWWPPP", "...WWWWWWWWWWWPP", "....WWPPWWWWWWWK", "....WPPPPWWWKWWK", ".....WPPWWWWWKKW", ".....WWWWWWWWWWW", "......WWWWWWWWWW", ".......WWWWWWWWW", "................", "..YY.YYYYYYYYYYY", "..YY.YrrYrrYrrYr", "..YY.YYYYYYYYYYY"],
  // Ajolote: el del agua.
  biomarine: ["R...............", "RR....R.........", ".RR..RR.........", ".RRR.RR.........", "..RRRRRPPPPPPPPP", "....RRPPPPPPPPPP", "R....PPPPPPPPPPP", "RR..PPPPPPPPPPPP", ".RRPPPPPPPPPPPPP", ".RRPPPPPPPPPPPPP", "..RPPPKKKPPPPPPP", "...PPPKWKPPPPPPP", "...PPPKKKPPPPPPP", "RR.PPPPPPPPPPPPP", "RRRPPPPPPPPPPPKP", ".RRPPppPPPPPPPPP", "...PPpppPPPPPPPP", "...PPPPPKPPPPPPP", "....PPPPPKKKKKKK", ".....PPPPPPPPPPP", "......PPPPPPPPPP", "................", "...PP..PPPPPPPPP", "..PPPP.PPPmmmmmm", "..P.PP.PPPPPPPPP", ".......PPPmmmmmm", "........PPPPPPPP", "................", "..YY.YY.YY.YY.YY"],
  // Jaguar: el guardián.
  ferrer: [".OOOO...........", "OOKKOO..........", "OKRRKOO.........", "OKRRKOOOOOOOOOOO", "OOKKOOOOOOKKOOOK", ".OOOOOKKOOKKOOOK", ".OOOOKOOKOOOOOOO", ".OOKOOKKOOOOOKKO", ".OOOOOOOOOOOOKKO", ".OOWWWWWWOOOOOOO", ".OWWYYYYWWOOOOOO", ".OWYYKKYYWOOOOOO", ".OWYYKKYYWWOOOOO", ".OOWWYYYWWWOOOOO", ".OOOOWWWWOOOOOOO", ".OKKOOOOOOOOOKKK", ".OKKOOOWWWWWKKKK", ".OOOOOWWWWWWWKKK", ".OOKOWWKWKWWWWWK", "..OOOWWWWWWWWWWK", "..OOOWKWKWKKKKKK", "..OOOOKKKKRRRRRR", "...OOOKWWRRRRRRR", "...OOOKWWRRRWRWR", "....OOKWRRRRRRRR", "....OOOKKRRRRRRR", ".....OOOOKKKKKKK", "......OOOOOOOOOO", "................", "..RR.RRRRRRRRRRR", "..RR.RYYRYYRYYRY"],
};

/** Fondo plano de cada carta. */
const FLAT = {
  utel: "#2b2f6e", kataplum: "#2f8f8a", supervecino: "#f4b23c", afterlife: "#d7266b", asofarma: "#f3c05a", accesspack: "#b31b38", biomarine: "#17506a", ferrer: "#1f5b48", salinas: "#d7266b",
};

/** Hoy: la sombra de frente, con el sol detrás. */
function shadow(c) {
  c.disc(20, 20, 14, "#f4b23c");
  const stripes = ["#b31b38", "#b31b38", "#7d163a", "#f4b23c", "#2f9c95", "#2f9c95", "#fff3df", "#b31b38", "#b31b38", "#f4b23c", "#7d163a", "#7d163a"];
  stripes.forEach((color, i) => c.rect(11 - Math.round(i * 0.45), 26 + i, 19 + Math.round(i * 0.45) * 2, 1, color));
  c.rect(13, 38, 6, 2, SHADOW);
  c.rect(22, 38, 6, 2, SHADOW);
  c.ellipse(20, 19.5, 10.6, 8.6, SHADOW);
  c.brush([[18.5, 13, 5], [17, 8, 2.9], [17.4, 5, 2.4], [20.4, 2.8, 2.4], [23.6, 4.4, 1.9]], SHADOW);
  c.ellipse(11, 7, 1.5, 1.5, SHADOW);
  c.ellipse(15.5, 19.5, 2.6, 3.9, COLORS.W);
  c.ellipse(24.5, 19.5, 2.6, 3.9, COLORS.W);
}

export function card(id) {
  const c = new PixelCanvas(CARD, CARD);
  c.rect(0, 0, CARD, CARD, FLAT[id]);
  if (id === "salinas") {
    shadow(c);
    return c;
  }
  const half = HALVES[id];
  const y = Math.round((CARD - half.length) / 2);
  c.grid(half, COLORS, 4, y);
  c.grid(half, COLORS, 20, y, true);
  return c;
}

/** Todas las cartas en una sola hoja: una petición en lugar de dieciocho. */
export function cards(order) {
  const sheet = new PixelCanvas(CARD * order.length, CARD);
  order.forEach((id, i) => sheet.draw(card(id), i * CARD, 0));
  return sheet;
}
