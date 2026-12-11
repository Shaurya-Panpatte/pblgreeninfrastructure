// All sprites use integer pixels and a ground-level anchor at the center.
const C = {
  ink: "#172e2a", deep: "#22463b", woodDark: "#493d33", wood: "#775138",
  woodLight: "#a6744a", woodSun: "#c99561", cream: "#edd093",
  pineDark: "#24513f", pine: "#316649", pineLight: "#487b49", pineSun: "#65964f",
  leafDark: "#2d5944", leaf: "#47834d", leafLight: "#65a359", leafSun: "#91ba66",
  stoneDark: "#52655b", stone: "#7b8c77", stoneSun: "#a3ae87",
  amber: "#f5c16b", light: "#ffdf93", blueDark: "#285254", blue: "#4a8580",
  blueSun: "#87b9ab", glass: "#aecfb5",
};

function rect(ctx, color, x, y, width, height) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, width, height);
}

function pixels(ctx, color, list) {
  ctx.fillStyle = color;
  for (const [x, y, width = 1, height = 1] of list) ctx.fillRect(x, y, width, height);
}

function ground(ctx, width, offset = 0) {
  pixels(ctx, "rgba(20,38,30,.34)", [[-width + offset, -2, width * 2, 4], [-width + 3 + offset, 2, width * 2 - 6, 2]]);
}

function crown(ctx, color, x, y, width, height) {
  const upper = Math.min(2, Math.floor(height / 4));
  const middle = Math.min(4, Math.floor((height - 1) / 2));
  pixels(ctx, color, [
    [x + 3, y, width - 6, height],
    [x + 1, y + upper, width - 2, height - upper * 2],
    [x, y + middle, width, height - middle * 2],
  ]);
}

function pine(ctx, options) {
  const small = options.variant % 3 === 1;
  const top = small ? -36 : -45;
  const shift = options.variant % 2 ? 1 : 0;
  ground(ctx, small ? 12 : 15, 2);
  pixels(ctx, C.ink, [[-4, -13, 8, 11], [-5, -3, 4, 3], [1, -3, 5, 3]]);
  pixels(ctx, C.woodDark, [[-3, -14, 6, 12], [-3, -3, 7, 2]]);
  pixels(ctx, C.woodLight, [[-2, -12, 2, 10]]);
  pixels(ctx, C.ink, [[-1 + shift, top, 3, 4], [-3, top + 4, 7, 4], [-5, top + 8, 11, 4], [-8, top + 12, 16, 4],
    [-10, top + 16, 21, 4], [-12, -21, 25, 4], [-15 + shift, -17, 30 - shift, 5], [-16 + shift, -12, 33 - shift, 4], [-13, -8, 27, 3]]);
  if (!small) pixels(ctx, C.ink, [[-11, -25, 23, 5]]);
  pixels(ctx, C.pineDark, [[0 + shift, top + 1, 1, 4], [-2, top + 5, 5, 4], [-4, top + 9, 9, 4], [-7, top + 13, 14, 4],
    [-9, top + 17, 19, 5], [-11, -20, 23, 4], [-13, -16, 26, 5], [-15 + shift, -11, 30 - shift, 3], [-12, -8, 23, 2]]);
  if (!small) pixels(ctx, C.pineDark, [[-10, -25, 21, 5]]);
  pixels(ctx, C.pine, [[-1, top + 5, 4, 3], [-4, top + 9, 8, 4], [-6, top + 13, 12, 4], [-8, top + 17, 13, 3],
    [-9, -20, 16, 4], [-12, -16, 21, 4], [-14 + shift, -11, 24 - shift, 2], [-10, -9, 17, 2]]);
  if (!small) pixels(ctx, C.pine, [[-8, -25, 15, 5], [-10, -23, 14, 2]]);
  pixels(ctx, C.pineLight, [[0, top + 3, 1, 5], [-2, top + 7, 3, 4], [-4, top + 11, 6, 3], [-6, top + 15, 7, 3],
    [-7, top + 19, 7, 2], [-9, -18, 9, 2], [-10, -15, 13, 2], [-12, -11, 7, 2], [-5, -10, 6, 2], [5, -13, 4, 2]]);
  pixels(ctx, C.pineSun, [[-1, top + 6], [-3, top + 10, 2], [-5, top + 14, 2], [-6, top + 18, 3], [-8, -17, 3], [-9, -13, 3], [-12, -10, 3], [2, -13, 2]]);
  if (!small) pixels(ctx, C.pineLight, [[-9, -23, 7, 2], [-4, -24, 4]]);
  pixels(ctx, C.ink, [[-9, -8, 2], [7, -7, 4], [12, -11, 3], [8, -16, 2], [-3, -6, 2]]);
}

function oak(ctx, options, tidal = false) {
  const shift = options.variant % 3 - 1;
  const top = tidal ? -35 : -44;
  const lift = tidal ? 5 : 0;
  ground(ctx, 17, 1);
  pixels(ctx, C.ink, [[-5, -26 + lift, 11, 24 - lift], [-9, -5, 8, 5], [-2, -4, 11, 5], [5, -2, 8, 2]]);
  pixels(ctx, C.woodDark, [[-4, -27 + lift, 9, 26 - lift], [-8, -4, 6, 3], [2, -5, 8, 4]]);
  pixels(ctx, C.woodLight, [[-3, -24 + lift, 3, 20 - lift], [-5, -5, 3, 3], [1, -8, 3, 2], [3, -4, 4, 2]]);
  pixels(ctx, C.woodSun, [[-2, -16 + lift, 1, 9 - lift], [-4, -4, 2], [-2, -10, 2]]);
  if (tidal) {
    pixels(ctx, C.woodDark, [[-13, -3, 7, 2], [-12, -4, 7, 2], [9, -4, 5, 2], [13, -3, 4, 2], [-5, -12, 8, 5]]);
    pixels(ctx, C.woodSun, [[-10, -4, 4], [10, -3, 3], [13, -2, 3], [-4, -11, 3]]);
  }
  const leaves = tidal ? ["#295349", "#386e57", "#598c65", "#7dae72"] :
    options.variant % 4 === 3 ? ["#55714b", "#77894b", "#9da657", "#b8bb69"] : [C.leafDark, C.leaf, C.leafLight, C.leafSun];
  crown(ctx, C.ink, -22, top + 12 - lift, 43, 24 - lift);
  crown(ctx, C.ink, -16 + shift, top, 31, 27 - lift);
  crown(ctx, C.ink, -26, top + 13 - lift, 23, 19 - lift);
  crown(ctx, C.ink, 7, top + 8 - lift, 19, 24 - lift);
  crown(ctx, leaves[0], -21, top + 13 - lift, 41, 22 - lift);
  crown(ctx, leaves[0], -15 + shift, top + 1, 29, 26 - lift);
  crown(ctx, leaves[0], -25, top + 14 - lift, 22, 17 - lift);
  crown(ctx, leaves[0], 8, top + 9 - lift, 17, 23 - lift);
  crown(ctx, leaves[1], -23, top + 14 - lift, 29, 15 - lift);
  crown(ctx, leaves[1], 1, top + 11 - lift, 21, 15 - lift);
  crown(ctx, leaves[1], -16 + shift, top + 1, 29, 22 - lift);
  crown(ctx, leaves[2], -18 + shift, top + 4, 20, 14 - lift);
  crown(ctx, leaves[2], -23, top + 14 - lift, 14, 11 - lift);
  crown(ctx, leaves[2], 3, top + 10 - lift, 15, 11 - lift);
  pixels(ctx, leaves[3], [[-9, top + 3, 6], [-12, top + 6, 5], [-5, top + 7, 3], [-7, top + 9, 2], [-20, top + 17 - lift, 4], [-22, top + 21 - lift, 2], [7, top + 13 - lift, 4], [13, top + 15 - lift, 2], [5, top + 16 - lift, 3]]);
  pixels(ctx, leaves[0], [[-9, top + 22 - lift, 2], [-4, top + 25 - lift, 4], [13, top + 23 - lift, 3], [-13, top + 27 - lift, 2], [-18, top + 26 - lift, 4]]);
  if (options.variant % 4 === 2) pixels(ctx, "#d7a966", [[-14, top + 13, 2, 2], [6, top + 9], [12, top + 20, 2, 2], [-3, top + 18, 2, 2]]);
}

function stone(ctx, variant) {
  ground(ctx, 11);
  pixels(ctx, C.ink, [[-10, -6, 20, 6], [-8, -9, 16, 4], [-5, -12, 10, 3], [6, -4, 9, 5]]);
  pixels(ctx, C.stoneDark, [[-9, -6, 18, 5], [-7, -9, 14, 5], [-4, -11, 8, 5], [7, -4, 7, 4]]);
  pixels(ctx, C.stone, [[-8, -7, 13, 4], [-5, -10, 10, 5], [8, -4, 4, 2]]);
  pixels(ctx, C.stoneSun, [[-4, -10, 7], [-6, -8, 5, 2], [-7, -6, 4], [8, -4, 3]]);
  pixels(ctx, variant % 2 ? "#77885a" : "#54734f", [[-7, -3, 4, 2], [-5, -4, 5], [4, -2, 4], [7, -1, 4]]);
  pixels(ctx, C.stoneDark, [[1, -10, 1, 3], [2, -7, 3], [2, -6], [-1, -4, 3]]);
}

function windowFrame(ctx, x, y, width, height, night = false) {
  rect(ctx, C.ink, x, y, width, height);
  rect(ctx, night ? "#ffd176" : "#f5c575", x + 2, y + 2, width - 4, height - 4);
  pixels(ctx, "#fff0ab", [[x + 2, y + 2, width - 4], [x + 2, y + 3, 3, 2]]);
  pixels(ctx, "#8b6745", [[x + Math.floor(width / 2), y + 1, 1, height - 2], [x + 1, y + Math.floor(height / 2), width - 2]]);
  pixels(ctx, C.woodSun, [[x - 1, y + height, width + 2], [x, y + height + 1, width]]);
}

function cabin(ctx, options) {
  const secondary = options.variant % 2 === 1;
  const roof = secondary ? ["#263f37", "#3b6550", "#55845f", "#7ca274"] : ["#4a332d", "#924b3c", "#b76348", "#d2825d"];
  ground(ctx, 38, 2);
  pixels(ctx, C.ink, [[-31, -37, 61, 37], [-34, -5, 68, 5], [-10, -4, 21, 7], [17, -53, 9, 23]]);
  pixels(ctx, C.woodDark, [[-30, -31, 59, 29], [-31, -7, 62, 5], [18, -50, 7, 20]]);
  pixels(ctx, C.wood, [[-29, -29, 57, 22], [-29, -7, 57, 3], [18, -51, 5, 16]]);
  pixels(ctx, C.woodLight, [[-28, -30, 55, 4], [-28, -24, 55, 4], [-28, -18, 55, 4], [-28, -12, 55, 4], [-26, -6, 53, 2]]);
  pixels(ctx, C.woodSun, [[-27, -27, 52], [-27, -21, 53], [-27, -15, 49], [-26, -9, 48], [18, -48, 3], [18, -44, 3]]);
  pixels(ctx, C.woodDark, [[-30, -29, 3, 22], [25, -29, 4, 22], [-29, -8, 57, 2], [15, -53, 13, 4]]);
  pixels(ctx, C.ink, [[-36, -37, 72, 6], [-34, -42, 68, 6], [-31, -47, 62, 6], [-27, -52, 54, 6], [-22, -57, 44, 6], [-17, -61, 34, 5]]);
  pixels(ctx, roof[0], [[-35, -37, 70, 5], [-33, -42, 66, 6], [-30, -47, 60, 7], [-26, -52, 52, 6], [-21, -56, 42, 6], [-16, -60, 32, 5]]);
  pixels(ctx, roof[1], [[-33, -37, 65, 3], [-32, -41, 64, 4], [-29, -46, 58, 5], [-25, -51, 51, 5], [-20, -55, 41, 4], [-15, -59, 30, 4]]);
  pixels(ctx, roof[2], [[-33, -37, 61], [-30, -43, 59], [-27, -48, 54], [-23, -52, 47], [-19, -56, 37], [-15, -59, 29, 2], [-30, -39, 12], [-20, -45, 9], [8, -40, 15], [0, -51, 14]]);
  pixels(ctx, roof[3], [[-16, -60, 28], [-21, -56, 13], [-26, -51, 6], [-30, -46, 4], [-33, -41, 4], [-35, -36, 17], [-25, -44, 8], [-13, -54, 7]]);
  pixels(ctx, roof[0], [[-24, -43, 1, 3], [-8, -46, 1, 3], [16, -47, 1, 3], [7, -53, 1, 2], [-16, -37, 1, 3], [9, -39, 1, 3], [22, -38, 1, 3]]);
  pixels(ctx, C.ink, [[-7, -24, 15, 24], [-10, -3, 21, 5], [-36, -33, 72, 3]]);
  pixels(ctx, C.woodDark, [[-6, -22, 13, 20], [-9, -3, 19, 4]]);
  pixels(ctx, "#3d6750", [[-5, -21, 11, 18], [-4, -20, 9, 6]]);
  pixels(ctx, "#578461", [[-4, -19, 1, 13], [-1, -19, 1, 5], [2, -19, 1, 5]]);
  pixels(ctx, C.amber, [[3, -11, 2, 2]]);
  pixels(ctx, C.woodSun, [[-8, -3, 17], [-10, 0, 20]]);
  windowFrame(ctx, -23, -22, 12, 10, options.lit);
  windowFrame(ctx, 12, -22, 12, 10, options.lit);
}

function greenhouse(ctx, options) {
  ground(ctx, 33, 2);
  pixels(ctx, C.ink, [[-29, -28, 58, 28], [-25, -34, 50, 8], [-20, -41, 40, 9], [-13, -46, 26, 7]]);
  pixels(ctx, C.blueDark, [[-28, -30, 56, 28], [-24, -35, 48, 14], [-19, -40, 38, 10], [-12, -45, 24, 8]]);
  pixels(ctx, "#6a9a86", [[-26, -29, 52, 23], [-22, -34, 44, 8], [-17, -39, 34, 8], [-10, -43, 20, 7]]);
  pixels(ctx, "#85ab90", [[-24, -28, 48, 8], [-22, -32, 43, 2], [-17, -37, 34, 3], [-9, -42, 18, 3]]);
  pixels(ctx, C.glass, [[-12, -45, 24, 1], [-19, -41, 7, 2], [-23, -36, 5, 2], [-28, -30, 6, 2], [-26, -28, 52, 2],
    [13, -40, 6], [18, -35, 6], [-20, -26, 6], [-6, -25, 7], [9, -26, 8], [-22, -22, 2, 13]]);
  pixels(ctx, "#5f8d65", [[-24, -11, 46, 5], [-22, -17, 10, 7], [-18, -19, 5, 10], [-10, -14, 8, 8], [8, -15, 8, 9], [15, -18, 7, 12], [13, -13, 10]]);
  pixels(ctx, "#94ac62", [[-22, -15, 4, 2], [-17, -18, 3, 2], [-12, -12, 4, 3], [12, -13, 3, 3], [16, -16, 4, 3], [20, -11, 4]]);
  pixels(ctx, C.blueDark, [[-27, -6, 54, 4], [-17, -39, 2, 34], [15, -39, 2, 34], [-7, -40, 1, 9], [6, -40, 1, 9], [-26, -18, 52, 1]]);
  pixels(ctx, C.glass, [[-16, -39, 1, 33], [16, -39, 1, 33], [-25, -17, 50], [-25, -5, 49, 2]]);
  pixels(ctx, C.ink, [[-7, -24, 14, 24], [-10, -2, 20, 4]]);
  pixels(ctx, C.blueDark, [[-6, -23, 12, 21]]);
  pixels(ctx, options.lit ? C.amber : C.blueSun, [[-4, -21, 8, 10], [-4, -7, 8, 3], [-9, -1, 18]]);
  pixels(ctx, C.glass, [[-4, -21, 6], [-4, -20, 1, 7], [2, -9, 2]]);
}

function townhouse(ctx, options) {
  const tones = [
    ["#315751", "#42766a", "#629078", "#9cb189", "#c78e63", "#e2ac76"],
    ["#4b5543", "#67734d", "#8a935a", "#adb376", "#ae785b", "#cf9869"],
    ["#495960", "#5b7773", "#76968d", "#9fba9b", "#988376", "#b69d81"],
  ][options.variant % 3];
  ground(ctx, 35, 3);
  pixels(ctx, C.ink, [[-32, -47, 64, 47], [-35, -45, 70, 20], [-29, -52, 58, 9], [-17, -57, 17, 7]]);
  pixels(ctx, C.woodDark, [[-31, -31, 62, 29], [-31, -5, 63, 3]]);
  pixels(ctx, tones[4], [[-29, -30, 58, 24], [-30, -27, 3, 22]]);
  pixels(ctx, tones[5], [[-28, -29, 53, 3], [-28, -15, 53, 2], [-27, -7, 50], [-26, -21, 9], [16, -21, 8]]);
  pixels(ctx, tones[0], [[-34, -45, 68, 18], [-31, -49, 61, 7], [-28, -51, 56, 6]]);
  pixels(ctx, tones[1], [[-32, -45, 64, 14], [-28, -49, 56, 6], [-32, -29, 64, 2]]);
  pixels(ctx, tones[2], [[-31, -45, 59, 9], [-27, -48, 53, 5], [-32, -30, 60], [-27, -50, 54]]);
  pixels(ctx, tones[3], [[-29, -47, 51], [-26, -50, 13], [-30, -44, 3, 5], [-26, -35, 55, 1], [-28, -31, 58]]);
  pixels(ctx, tones[0], [[-29, -38, 57], [-21, -44, 1, 6], [-5, -43, 1, 5], [9, -44, 1, 6], [19, -43, 1, 5]]);
  pixels(ctx, C.ink, [[-18, -47, 32, 9], [-7, -23, 15, 23], [-10, -3, 21, 4]]);
  pixels(ctx, "#4c745f", [[-17, -46, 30, 7], [-6, -21, 13, 19]]);
  pixels(ctx, "#b7ce93", [[-13, -44, 4], [-12, -45, 2, 4], [-7, -43, 4], [0, -44, 2, 3], [3, -44, 2, 3], [8, -44, 3, 3]]);
  pixels(ctx, C.blueSun, [[-4, -19, 9, 10], [-4, -7, 2], [-8, -2, 17]]);
  windowFrame(ctx, -24, -22, 12, 10, options.lit);
  windowFrame(ctx, 12, -22, 12, 10, options.lit);
  pixels(ctx, C.ink, [[-17, -57, 18, 2], [-17, -55, 2, 5], [-1, -55, 2, 5]]);
  pixels(ctx, "#8eb7a1", [[-15, -56, 15, 2], [-10, -56, 1, 2], [-5, -56, 1, 2]]);
}

function civicBuilding(ctx, variant, lit) {
  const library = variant === 1;
  const base = library ? "#5c6b52" : "#506673";
  const wall = library ? "#87916b" : "#748c8e";
  const light = library ? "#b4bc90" : "#a9bbb2";
  const roof = library ? "#769062" : "#58777a";
  const accent = library ? "#ad9463" : "#687b8b";
  ground(ctx, 28, 2);
  pixels(ctx, C.ink, [[-26, -39, 52, 39], [-28, -42, 56, 7], [-24, -48, 48, 7], [-27, -6, 54, 5]]);
  pixels(ctx, base, [[-25, -38, 50, 36], [-27, -41, 54, 5], [-23, -47, 46, 7]]);
  pixels(ctx, wall, [[-24, -36, 48, 30], [-25, -37, 50, 2], [-24, -6, 47, 3]]);
  pixels(ctx, roof, [[-26, -41, 52, 3], [-22, -46, 44, 5]]);
  pixels(ctx, light, [[-26, -42, 52], [-23, -47, 46], [-23, -36, 46], [-24, -35, 2, 29], [-22, -8, 44], [-22, -19, 44]]);
  if (library) {
    pixels(ctx, C.deep, [[-20, -46, 39, 4], [-11, -47, 8, 5], [1, -48, 11, 6], [13, -47, 5, 4]]);
    pixels(ctx, C.leaf, [[-18, -46, 9, 2], [-8, -47, 6, 3], [2, -47, 8, 4], [12, -46, 5, 2]]);
    pixels(ctx, C.leafSun, [[-17, -46, 4], [-7, -47, 3], [5, -47, 5], [13, -46, 2]]);
  } else {
    pixels(ctx, C.ink, [[-16, -47, 27, 4], [-15, -50, 25, 4]]);
    pixels(ctx, C.blue, [[-14, -49, 23, 5]]);
    pixels(ctx, C.blueSun, [[-14, -49, 23], [-9, -49, 1, 5], [-3, -49, 1, 5], [3, -49, 1, 5]]);
  }
  for (const x of [-18, -6, 6]) {
    pixels(ctx, base, [[x, -33, 12, 10]]);
    pixels(ctx, C.blueDark, [[x + 1, -32, 10, 8]]);
    pixels(ctx, C.blueSun, [[x + 2, -31, 8, 4], [x + 2, -26, 7]]);
    pixels(ctx, light, [[x + 2, -31, 6], [x + 5, -31, 1, 6]]);
  }
  pixels(ctx, C.ink, [[-7, -18, 14, 17], [-10, -2, 20, 3], [-10, -20, 20, 3]]);
  pixels(ctx, accent, [[-11, -20, 22, 2], [-6, -17, 12, 15]]);
  const glass = lit ? C.amber : C.blueSun;
  pixels(ctx, glass, [[-5, -16, 4, 10], [1, -16, 4, 10], [-8, -2, 16]]);
  pixels(ctx, light, [[-5, -16, 3], [1, -16, 3]]);
  windowFrame(ctx, -20, -16, 10, 8, lit);
  windowFrame(ctx, 11, -16, 10, 8, lit);
}

function metro(ctx, options) {
  const variant = options.variant % 3;
  if (variant) {
    civicBuilding(ctx, variant, options.lit);
    return;
  }
  ground(ctx, 27, 1);
  pixels(ctx, C.ink, [[-26, -27, 52, 26], [-23, -33, 46, 7], [-19, -38, 38, 8], [-17, -40, 34, 4]]);
  pixels(ctx, "#405b56", [[-25, -27, 50, 25], [-22, -32, 44, 7], [-18, -37, 36, 7]]);
  pixels(ctx, "#7e9d83", [[-18, -38, 36, 3], [-21, -34, 42, 2], [-23, -29, 46, 3], [-24, -25, 8, 22], [17, -25, 7, 22]]);
  pixels(ctx, "#acc29b", [[-17, -39, 34], [-22, -33, 6], [16, -33, 7], [-26, -27, 9], [16, -27, 10], [-23, -25, 2, 19]]);
  pixels(ctx, C.ink, [[-16, -23, 32, 21], [-14, -27, 28, 5], [-15, -23, 31, 2]]);
  pixels(ctx, "#2d514e", [[-14, -15, 28, 6], [-15, -8, 30, 6], [-13, -20, 26, 1]]);
  pixels(ctx, "#567b70", [[-13, -14, 27], [-14, -10, 29], [-14, -6, 29], [-14, -3, 29]]);
  pixels(ctx, C.amber, [[-10, -34, 20, 3], [-4, -35, 8, 5], [-17, -23, 2, 6], [15, -23, 2, 6]]);
  pixels(ctx, C.ink, [[-3, -34, 1, 3], [-1, -34, 1, 2], [1, -34, 1, 3]]);
}

function tuft(ctx, variant) {
  const width = variant % 3;
  pixels(ctx, "#47744b", [[-4, -1, 9, 2], [-4, -3, 2, 2], [2, -5, 2, 4], [-2, -5 - width, 2, 5 + width], [5, -3, 1, 2]]);
  pixels(ctx, "#7cad63", [[-3, -3], [-1, -5 - width, 1, 3], [3, -5, 1, 2], [5, -4]]);
  pixels(ctx, "#365d43", [[-1, 0, 4], [2, -2, 2]]);
}

function flowers(ctx, variant) {
  const petal = ["#e5ba72", "#e29b85", "#e5d8a2", "#b292b0"][variant % 4];
  pixels(ctx, "#46734c", [[-4, -6, 1, 6], [2, -9, 1, 9], [5, -4, 1, 4], [-6, -2, 4], [1, -3, 4]]);
  pixels(ctx, petal, [[-5, -7, 3, 2], [-4, -8], [1, -10, 3, 3], [2, -11], [4, -5, 3, 2]]);
  pixels(ctx, "#f6dc90", [[-4, -7], [2, -9], [5, -5]]);
}

function reeds(ctx, variant) {
  pixels(ctx, "#385c47", [[-8, -2, 14, 3], [-6, -8, 2, 8], [-2, -13, 2, 13], [2, -11, 2, 11], [6, -7, 2, 8], [-9, -5, 2, 3]]);
  pixels(ctx, "#738b52", [[-6, -7, 1, 7], [-2, -11, 1, 11], [3, -9, 1, 9], [7, -6, 1, 5], [-8, -6, 1, 5], [-4, -1, 3], [0, -4, 1, 4]]);
  pixels(ctx, "#997650", [[-3, -15 - variant % 2, 2, 5], [3, -12, 2, 4]]);
  pixels(ctx, "#bf9462", [[-3, -14, 1, 2], [3, -11, 1, 2]]);
}

function fence(ctx, variant) {
  const vertical = variant % 4 === 2;
  if (vertical) {
    pixels(ctx, C.ink, [[-3, -28, 6, 13], [-2, -16, 5, 15], [-4, -13, 7, 14]]);
    pixels(ctx, C.wood, [[-2, -27, 4, 10], [-1, -18, 3, 12], [-3, -12, 5, 11]]);
    pixels(ctx, C.woodSun, [[-2, -27, 3], [-2, -15, 1, 5], [-3, -12, 4], [-3, -10, 1, 8]]);
    return;
  }
  pixels(ctx, C.ink, [[-10, -14, 5, 14], [5, -14, 5, 14], [-7, -12, 15, 4], [-7, -7, 15, 4]]);
  pixels(ctx, C.wood, [[-9, -13, 3, 11], [6, -13, 3, 11], [-7, -11, 14, 3], [-7, -6, 14, 2]]);
  pixels(ctx, C.woodSun, [[-9, -13, 3], [6, -13, 3], [-7, -11, 13], [-7, -6, 13]]);
}

function sign(ctx, variant) {
  ground(ctx, 7);
  pixels(ctx, C.ink, [[-2, -15, 5, 15], [-10, -21, 20, 13], [-11, -18, 22, 7]]);
  pixels(ctx, C.wood, [[-1, -15, 3, 14], [-9, -20, 18, 11], [-10, -17, 20, 5]]);
  pixels(ctx, C.woodSun, [[-9, -20, 17, 2], [-9, -18, 1, 6], [-7, -17, 13, 5], [-1, -8, 1, 6]]);
  if (variant % 3) pixels(ctx, C.woodDark, [[-5, -16, 9, 2], [3, -17, 2, 4], [5, -16]]);
  else pixels(ctx, C.woodDark, [[-6, -16, 12], [-6, -14, 9]]);
}

function crate(ctx) {
  ground(ctx, 9);
  pixels(ctx, C.ink, [[-9, -13, 18, 13], [-7, -15, 14, 3]]);
  pixels(ctx, C.wood, [[-8, -12, 16, 11], [-7, -14, 14, 3]]);
  pixels(ctx, C.woodSun, [[-8, -12, 16, 2], [-7, -14, 14], [-7, -11, 2, 8], [5, -11, 2, 8], [-6, -3, 12]]);
  pixels(ctx, C.woodLight, [[-4, -8, 9, 2], [-2, -10, 5, 2], [-5, -6, 5, 2]]);
}

function bench(ctx) {
  ground(ctx, 13);
  pixels(ctx, C.ink, [[-13, -15, 26, 8], [-14, -7, 28, 5], [-11, -5, 4, 5], [7, -5, 4, 5]]);
  pixels(ctx, C.wood, [[-12, -14, 24, 5], [-13, -6, 26, 3], [-10, -5, 2, 4], [8, -5, 2, 4]]);
  pixels(ctx, C.woodSun, [[-12, -14, 24], [-12, -11, 24], [-13, -6, 26]]);
}

function campfire(ctx, options) {
  ground(ctx, 12);
  pixels(ctx, C.ink, [[-10, -5, 20, 6], [-7, -7, 14, 6]]);
  pixels(ctx, C.stoneDark, [[-9, -4, 18, 4], [-6, -6, 12, 5]]);
  pixels(ctx, C.stoneSun, [[-9, -3, 5], [-6, -5, 4], [5, -3, 4], [-2, -1, 6]]);
  pixels(ctx, C.woodDark, [[-5, -5, 10, 4], [-3, -8, 6, 6]]);
  if (!options.lit) {
    pixels(ctx, C.woodSun, [[-3, -7, 3], [1, -4, 3]]);
    return;
  }
  const flicker = Math.floor(options.time * 8) % 3;
  pixels(ctx, "#bb6250", [[-5, -10, 11, 7], [-4, -13, 8, 8], [-2, -16 + flicker, 4, 8], [1, -18 + flicker, 2, 8]]);
  pixels(ctx, "#d99052", [[-4, -9, 9, 6], [-2, -13, 6, 8], [-1, -15 + flicker, 2, 5]]);
  pixels(ctx, C.light, [[-2, -8, 5, 4], [-1, -11, 2, 6], [3, -19 - flicker, 1, 2]]);
}

function well(ctx) {
  ground(ctx, 15);
  pixels(ctx, C.ink, [[-13, -24, 26, 4], [-10, -29, 20, 5], [-7, -33, 14, 5], [-10, -23, 4, 18], [6, -23, 4, 18], [-14, -11, 28, 9], [-11, -2, 22, 3]]);
  pixels(ctx, C.wood, [[-9, -22, 2, 15], [7, -22, 2, 15], [-11, -24, 22, 3], [-9, -28, 18, 4], [-6, -32, 12, 4]]);
  pixels(ctx, C.woodSun, [[-9, -21, 1, 12], [-8, -28, 6], [-6, -31, 8], [-11, -24, 11]]);
  pixels(ctx, C.stoneDark, [[-13, -10, 26, 8], [-10, -2, 20, 2]]);
  pixels(ctx, C.stone, [[-12, -10, 24, 6], [-10, -3, 20, 2]]);
  pixels(ctx, C.ink, [[-8, -10, 16, 4], [-6, -12, 12, 3]]);
  pixels(ctx, C.stoneSun, [[-12, -8, 4], [8, -8, 4], [-10, -4, 6], [1, -3, 7]]);
  pixels(ctx, C.blue, [[-5, -9, 10, 2], [-3, -10, 6]]);
}

function bridge(ctx, variant) {
  const vertical = variant % 2 === 1;
  if (vertical) {
    rect(ctx, C.woodDark, -14, -24, 28, 26);
    rect(ctx, C.woodLight, -11, -24, 22, 24);
    for (let row = -22; row < 0; row += 4) {
      pixels(ctx, C.woodSun, [[-10, row, 19], [-8, row + 1, 5]]);
      rect(ctx, C.wood, -11, row + 2, 22, 1);
    }
    pixels(ctx, C.ink, [[-15, -28, 3, 28], [12, -28, 3, 28]]);
    pixels(ctx, C.woodSun, [[-15, -28, 2, 28], [13, -28, 2, 28]]);
    return;
  }
  rect(ctx, C.woodDark, -24, -13, 48, 15);
  rect(ctx, C.woodLight, -24, -11, 48, 11);
  for (let col = -22; col < 24; col += 5) {
    pixels(ctx, C.woodSun, [[col, -11, 1, 10]]);
    rect(ctx, C.wood, col + 3, -11, 1, 11);
  }
  pixels(ctx, C.ink, [[-25, -15, 50, 3], [-25, -3, 50, 3]]);
  pixels(ctx, C.woodSun, [[-24, -15, 48], [-24, -3, 48]]);
}

function litter(ctx, variant) {
  ground(ctx, 8);
  if (variant % 3 === 0) {
    pixels(ctx, C.ink, [[-7, -6, 7, 6], [-5, -8, 6, 7], [2, -5, 7, 5]]);
    pixels(ctx, "#a1b6a0", [[-6, -6, 6, 5], [-4, -7, 4, 6], [3, -4, 5, 3]]);
    pixels(ctx, "#dce5bb", [[-4, -7, 3, 2], [-4, -5, 2, 2], [4, -4, 3]]);
    pixels(ctx, "#b06d58", [[2, -5, 3, 3], [3, -2, 4]]);
  } else if (variant % 3 === 1) {
    pixels(ctx, C.ink, [[-7, -4, 10, 4], [-5, -7, 9, 6], [2, -8, 5, 4], [6, -7, 2, 2]]);
    pixels(ctx, "#658f8a", [[-6, -4, 10, 3], [-4, -6, 8, 4], [3, -7, 3, 2]]);
    pixels(ctx, "#c7dbbb", [[-4, -6, 3], [-5, -4, 5], [-4, -3, 3]]);
    pixels(ctx, "#b58e69", [[6, -7, 1, 2]]);
  } else {
    pixels(ctx, C.ink, [[-6, -6, 12, 6], [-4, -9, 8, 3], [-1, -11, 3, 4]]);
    pixels(ctx, "#596a61", [[-5, -6, 10, 5], [-3, -8, 6, 6], [0, -10, 1, 3]]);
    pixels(ctx, "#889382", [[-3, -7, 2, 4], [-2, -8, 3], [-4, -4, 2, 2]]);
    pixels(ctx, "#b29865", [[-1, -8, 3]]);
  }
}

function grow(ctx, stage) {
  const matured = stage === "grown" || stage === true || Number(stage) >= 2;
  const height = matured ? 17 : stage === "seed" || Number(stage) === 0 ? 5 : 11;
  ground(ctx, 7);
  pixels(ctx, C.woodDark, [[-7, -2, 14, 3], [-5, -3, 10, 4], [-3, 1, 6]]);
  pixels(ctx, C.woodLight, [[-5, -2, 3], [-1, 0, 5], [4, -2, 2]]);
  pixels(ctx, C.leafDark, [[-1, -height + 2, 2, height - 1], [-6, -height + 3, 6, 3], [1, -height, 6, 3], [4, -height - 2, 4, 3]]);
  pixels(ctx, C.leafLight, [[0, -height + 3, 1, height - 2], [-6, -height + 3, 4, 2], [-4, -height + 4, 4, 2], [2, -height + 1, 4], [4, -height - 1, 3, 2]]);
  pixels(ctx, C.leafSun, [[-5, -height + 3, 2], [5, -height - 1, 2]]);
  if (matured) {
    pixels(ctx, C.leafDark, [[-7, -8, 6, 3], [1, -12, 5, 4]]);
    pixels(ctx, C.leafSun, [[-6, -8, 3], [2, -11, 3]]);
  }
}

function terminal(ctx, variant, lit = true) {
  ground(ctx, 10);
  pixels(ctx, C.ink, [[-9, -25, 18, 25], [-7, -27, 14, 3], [-10, -3, 20, 3]]);
  pixels(ctx, C.blueDark, [[-8, -24, 16, 23], [-7, -26, 14, 5]]);
  pixels(ctx, C.blue, [[-7, -24, 13, 17], [-7, -7, 10, 6]]);
  pixels(ctx, C.blueSun, [[-7, -25, 13], [-7, -24, 2, 17], [-7, -6, 2, 4]]);
  pixels(ctx, C.ink, [[-5, -23, 11, 13], [-4, -8, 8, 4]]);
  pixels(ctx, lit === false ? "#47685a" : "#8dba77", [[-4, -22, 9, 11]]);
  if (lit !== false) {
    pixels(ctx, "#c8df96", [[-4, -22, 9], [-4, -21, 1, 7], [-1, -18, 3], [1, -19, 1, 3], [-3, -13, 6]]);
    pixels(ctx, C.amber, [[-3, -7, 2, 2], [0, -7, 2, 2]]);
  }
  if (variant % 3 === 1) {
    pixels(ctx, C.ink, [[8, -19, 5, 16], [12, -12, 2, 10], [10, -3, 5, 2]]);
    pixels(ctx, "#73966b", [[9, -18, 3, 3], [12, -14, 1, 10]]);
  }
}

function boat(ctx, options) {
  const { variant, facing } = options;
  if (["down", "south", "up", "north"].includes(facing)) {
    pixels(ctx, "#467f77", [[-9, 0, 18, 3], [-12, 2, 10], [7, 2, 7]]);
    pixels(ctx, C.ink, [[-8, -26, 16, 21], [-7, -30, 14, 6], [-5, -34, 10, 5], [-7, -6, 14, 4], [-5, -2, 10, 3]]);
    pixels(ctx, C.wood, [[-7, -26, 14, 20], [-6, -29, 12, 5], [-4, -33, 8, 7], [-6, -6, 12, 4], [-4, -2, 8, 2]]);
    pixels(ctx, C.woodDark, [[-5, -25, 10, 20], [-4, -29, 8, 5], [-3, -7, 6, 4]]);
    pixels(ctx, C.woodSun, [[-5, -29, 1, 5], [-6, -25, 1, 19], [-3, -32, 6], [5, -25, 1, 19], [-4, -2, 8]]);
    pixels(ctx, C.woodLight, [[-5, -22, 10, 3], [-5, -12, 10, 3]]);
    if (variant % 2) pixels(ctx, C.glass, [[-1, -29, 2, 14], [1, -27, 3, 9], [3, -24, 2, 6]]);
    return;
  }
  pixels(ctx, "#467f77", [[-20, 0, 40, 3], [-23, 1, 9], [14, 2, 12]]);
  pixels(ctx, C.ink, [[-19, -6, 38, 6], [-16, -10, 32, 10], [-13, -11, 26, 10], [-15, -2, 31, 3]]);
  pixels(ctx, C.wood, [[-18, -6, 36, 4], [-15, -9, 30, 8], [-12, -10, 24, 7]]);
  pixels(ctx, C.woodSun, [[-17, -6, 34, 2], [-13, -10, 26, 2], [-14, -8, 2, 3], [12, -8, 2, 3]]);
  pixels(ctx, C.woodDark, [[-10, -8, 20, 3], [-10, -3, 20]]);
  pixels(ctx, C.woodLight, [[-6, -9, 3, 5], [6, -9, 3, 5]]);
  if (variant % 2) {
    pixels(ctx, C.ink, [[-3, -23, 3, 20], [0, -21, 3, 14], [3, -17, 3, 10], [6, -12, 3, 5]]);
    pixels(ctx, "#ded09a", [[-1, -22, 1, 16], [0, -20, 2, 12], [2, -17, 3, 9], [5, -12, 3, 4]]);
    pixels(ctx, "#f0dfa5", [[0, -19, 1, 11], [2, -16, 1, 5]]);
  }
}

function taxi(ctx, options) {
  const side = options.facing === "left" || options.facing === "west" || options.facing === "right" || options.facing === "east";
  const reverse = options.facing === "left" || options.facing === "west";
  const paint = {
    clay:['#774d44','#bb7460','#eab089'],
    blue:['#435568','#668aa4','#b1c8c7'],
    cream:['#7b684b','#c1a278','#e9dabb'],
    green:['#42655a','#6e9880','#b2c392'],
  }[options.color] || ['#657443','#aaab5c','#d8ca78'];
  ground(ctx, side ? 14 : 10);
  if (side) {
    if (reverse) ctx.scale(-1, 1);
    pixels(ctx, C.ink, [[-17, -9, 34, 8], [-14, -12, 27, 9], [-10, -16, 18, 7], [-12, -4, 6, 5], [8, -4, 6, 5]]);
    pixels(ctx, paint[0], [[-16, -9, 32, 6], [-13, -12, 26, 8], [-9, -15, 16, 8]]);
    pixels(ctx, paint[1], [[-15, -9, 30, 4], [-13, -11, 24, 3], [-8, -14, 14, 4], [-13, -11, 6, 7]]);
    pixels(ctx, paint[2], [[-8, -15, 14], [-14, -9, 22], [-14, -8, 2, 2], [10, -10, 4]]);
    pixels(ctx, C.blueDark, [[-7, -13, 5, 4], [0, -13, 5, 4], [-1, -6, 4]]);
    pixels(ctx, C.blueSun, [[-7, -13, 4], [0, -13, 4]]);
    pixels(ctx, C.light, [[13, -8, 3, 2]]);
    pixels(ctx, "#c77e68", [[-16, -8, 2, 2]]);
    pixels(ctx, C.ink, [[-11, -5, 5, 5], [8, -5, 5, 5]]);
    pixels(ctx, C.stone, [[-10, -3, 3, 2], [9, -3, 3, 2]]);
    if (options.taxi!==false) pixels(ctx, "#e8cd6a", [[-2, -17, 5, 2]]);
    return;
  }
  const up = options.facing === "up" || options.facing === "north";
  pixels(ctx, C.ink, [[-10, -15, 20, 14], [-8, -18, 16, 9], [-6, -20, 12, 4], [-8, -3, 4, 4], [4, -3, 4, 4]]);
  pixels(ctx, paint[0], [[-9, -14, 18, 12], [-7, -17, 14, 7], [-5, -19, 10, 5]]);
  pixels(ctx, paint[1], [[-8, -13, 16, 10], [-6, -17, 12, 8], [-4, -19, 8, 5]]);
  pixels(ctx, paint[2], [[-7, -15, 2, 11], [-5, -18, 10], [-6, -6, 12]]);
  pixels(ctx, C.blueDark, [[-6, -15, 12, 6], [-4, -16, 8, 2]]);
  pixels(ctx, C.blueSun, [[-5, -14, 10], [-4, -16, 8]]);
  pixels(ctx, up ? "#d49070" : C.light, [[-7, -5, 3, 2], [4, -5, 3, 2]]);
  pixels(ctx, C.ink, [[-3, -5, 6, 2], [-9, -2, 18]]);
  if (options.taxi!==false) pixels(ctx, "#e8cd6a", [[-3, -21, 6, 2]]);
}

function cactus(ctx, variant) {
  ground(ctx, 9);
  const height = 16 + variant % 3 * 3;
  pixels(ctx, C.ink, [[-3, -height, 7, height], [-2, -height - 2, 5, 3], [-9, -12, 5, 9], [-6, -6, 5, 3], [3, -9, 6, 3], [7, -15, 4, 8]]);
  pixels(ctx, "#497c5c", [[-2, -height, 5, height - 1], [-1, -height - 1, 3, 3], [-8, -11, 3, 7], [-6, -6, 5, 2], [3, -8, 6, 2], [8, -14, 2, 7]]);
  pixels(ctx, "#79a86d", [[-1, -height, 1, height - 2], [-8, -10, 1, 5], [8, -13, 1, 4], [-3, -10], [2, -13], [2, -6], [-2, -4]]);
  if (variant % 3 === 1) pixels(ctx, "#d69380", [[-3, -height - 1, 4, 2], [-2, -height - 2, 2, 3]]);
}

function shell(ctx, variant) {
  const tint = variant % 2 ? "#d99a7e" : "#dfbe84";
  pixels(ctx, "#645648", [[-5, -3, 10, 4], [-3, -6, 6, 4], [-1, -7, 2, 2]]);
  pixels(ctx, tint, [[-4, -3, 8, 3], [-3, -5, 6, 4], [-1, -6, 2, 4]]);
  pixels(ctx, "#f1d6a0", [[-2, -5, 3], [-2, -4, 1, 3], [1, -4, 1, 3]]);
}

function solar(ctx, options) {
  ground(ctx, 17);
  pixels(ctx, C.ink, [[-12, -15, 22, 3], [-13, -12, 25, 4], [-15, -8, 29, 4], [-16, -4, 32, 2], [-5, -9, 3, 9], [2, -9, 3, 9]]);
  pixels(ctx, "#637d72", [[-4, -9, 1, 8], [3, -9, 1, 8]]);
  pixels(ctx, "#6d9d91", [[-11, -14, 20, 3], [-12, -11, 23, 3], [-14, -8, 27, 4], [-15, -4, 30]]);
  pixels(ctx, "#39676f", [[-10, -13, 18, 3], [-11, -10, 21, 3], [-12, -7, 24, 3]]);
  pixels(ctx, "#81aba7", [[-11, -8, 23], [-5, -13, 1, 8], [2, -13, 1, 8], [-7, -10, 3], [5, -11, 3]]);
  if (options.lit) pixels(ctx, "#dfd38e", [[-3, -2, 2], [1, -2, 2]]);
}

function planter(ctx, variant) {
  ground(ctx, 12);
  pixels(ctx, C.ink, [[-12, -8, 24, 8], [-11, -9, 22, 6], [-10, -11, 20, 3]]);
  pixels(ctx, C.woodDark, [[-11, -8, 22, 7], [-10, -10, 20, 5]]);
  pixels(ctx, C.woodLight, [[-11, -8, 22], [-10, -5, 20, 2], [-10, -10, 20]]);
  pixels(ctx, "#9e8054", [[-10, -7, 20, 2], [-9, -3, 18]]);
  if (variant % 2) {
    ctx.save();
    ctx.translate(-4, -7);
    flowers(ctx, variant);
    ctx.translate(7, 2);
    tuft(ctx, variant);
    ctx.restore();
  }
}

function bird(ctx, options) {
  const wing = Math.floor(options.time * 13) % 4;
  const color = ["#e0d7a8", "#a0b899", "#d99977"][options.variant % 3];
  pixels(ctx, C.ink, [[-4, -3, 8, 3], [1, -5, 4, 3], [-5, -3, 2], [-2, -5 + wing, 1, 3]]);
  pixels(ctx, color, [[-3, -3, 7, 2], [2, -5, 2, 2], [-2, -4 + wing, 2]]);
  pixels(ctx, C.woodSun, [[5, -4, 2]]);
}

const spriteRenderers = {
  pine,
  oak,
  mangrove: (ctx, options) => oak(ctx, options, true),
  rocks: (ctx, options) => stone(ctx, options.variant),
  cabin,
  greenhouse,
  townhouse,
  metro,
  grass: (ctx, options) => tuft(ctx, options.variant),
  flower: (ctx, options) => flowers(ctx, options.variant),
  reed: (ctx, options) => reeds(ctx, options.variant),
  fence: (ctx, options) => fence(ctx, options.variant),
  sign: (ctx, options) => sign(ctx, options.variant),
  crate,
  bench,
  campfire,
  well,
  bridge: (ctx, options) => bridge(ctx, options.variant),
  trash: (ctx, options) => litter(ctx, options.variant),
  seedling: (ctx, options) => grow(ctx, options.stage ?? 1),
  sapling: (ctx, options) => grow(ctx, options.stage ?? 2),
  terminal: (ctx, options) => terminal(ctx, options.variant, options.lit),
  boat,
  taxi,
  cactus: (ctx, options) => cactus(ctx, options.variant),
  shell: (ctx, options) => shell(ctx, options.variant),
  solar,
  planter: (ctx, options) => planter(ctx, options.variant),
  bird,
};

const aliases = {
  tree: "oak", conifer: "pine", rock: "rocks", flowers: "flower", reeds: "reed",
  weeds: "grass", litter: "trash", recycling: "terminal", charger: "terminal",
  building: "townhouse", station: "metro", seed: "seedling", ev: "taxi",
};

const staticSprites = new Map();
const animate = new Set(["bird", "campfire"]);

function spriteCanvas() {
  if (typeof OffscreenCanvas !== "undefined") return new OffscreenCanvas(96, 80);
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 96;
  canvas.height = 80;
  return canvas;
}

export function drawSprite(ctx, kind, x, y, options = {}) {
  const sprite = aliases[kind] ?? kind;
  const draw = spriteRenderers[sprite];
  if (!draw) return;
  const anchorX = Math.round(x);
  const anchorY = Math.round(y);
  const variant = Number.isFinite(options.variant)
    ? Math.abs(Math.trunc(options.variant)) % 12
    : Math.abs(anchorX * 7 + anchorY * 13) % 12;
  const settings = { ...options, variant, time: options.time ?? 0 };
  if ((!animate.has(sprite) || (sprite === "campfire" && !settings.lit)) && ctx.drawImage) {
    const key = [sprite, variant, settings.stage ?? "", settings.facing ?? "", settings.lit ?? "", settings.color ?? "", settings.taxi ?? ""].join("|");
    if (!staticSprites.has(key)) {
      const canvas = spriteCanvas();
      const surface = canvas?.getContext("2d");
      if (surface) {
        surface.translate(48, 68);
        draw(surface, settings);
        staticSprites.set(key, canvas);
      }
    }
    const canvas = staticSprites.get(key);
    if (canvas) {
      ctx.drawImage(canvas, anchorX - 48, anchorY - 68);
      return;
    }
  }
  ctx.save();
  ctx.translate(anchorX, anchorY);
  draw(ctx, settings);
  ctx.restore();
}

const player = {
  outline: "#26382f", skin: "#dca77e", light: "#ecc296", shade: "#ab7359",
  hair: "#3b3630", hairLight: "#785444",
  shirt: "#527b59", trim: "#91a66f", shadeShirt: "#3c6047",
  pants: "#4a5f62", boots: "#323d3b", bag: "#b27c56", bagLight: "#d29b65", scarf: "#e3bd75",
};

const outfits = {
  player,
  ranger: { ...player, skin: "#b97957", light: "#d99c72", shade: "#8c5a49", hair: "#3f382f", hairLight: "#615140", shirt: "#618c66", trim: "#bac98a", hat: "#8b9a5d" },
  mayor: { ...player, skin: "#dda684", light: "#efc59d", hair: "#cbc2a3", hairLight: "#e2d6ac", shirt: "#815a6b", trim: "#cc987d", shadeShirt: "#654959" },
  botanist: { ...player, skin: "#e1b18c", light: "#efd1a5", hair: "#a4674d", hairLight: "#cc8761", shirt: "#b58854", trim: "#d9ad6e", shadeShirt: "#8c673e" },
  engineer: { ...player, skin: "#a97155", light: "#c98e65", shade: "#795742", hair: "#48463b", hairLight: "#6b654e", shirt: "#5a8490", trim: "#a5b4a0", shadeShirt: "#486b77", hat: "#b99b58" },
  fisher: { ...player, skin: "#c18869", light: "#dfac83", hair: "#504739", hairLight: "#82634b", shirt: "#577d83", trim: "#91b4a6", shadeShirt: "#456469", hat: "#c1ab70" },
  elder: { ...player, skin: "#c09074", light: "#e1b48a", hair: "#a69c85", hairLight: "#c6bca0", shirt: "#8f7752", trim: "#c1a879", shadeShirt: "#6f5d47" },
  guide: { ...player, skin: "#d6a386", light: "#efc398", hair: "#70524b", hairLight: "#a4725d", shirt: "#7d6585", trim: "#bb9cc0", shadeShirt: "#624e70" },
  child: { ...player, skin: "#dca884", light: "#f3c79a", hair: "#604539", hairLight: "#965b44", shirt: "#b27766", trim: "#d0a681", shadeShirt: "#8e5d53", short: 2 },
  flora: { ...player, skin: "#dba982", light: "#f0c79f", hair: "#805e57", hairLight: "#ac7f64", shirt: "#c5ba93", trim: "#e1d6aa", shadeShirt: "#8c9b83", bag: "#64875e", bagLight: "#a4ac67" },
  nia: { ...player, skin: "#a76e5a", light: "#be8567", shade: "#80584b", hair: "#383532", hairLight: "#61514c", shirt: "#9a6f87", trim: "#d0a3b0", shadeShirt: "#72536a" },
  teo: { ...player, skin: "#c28965", light: "#dfab79", shade: "#95614e", hair: "#634a45", hairLight: "#966053", shirt: "#ae7959", trim: "#dfaf70", shadeShirt: "#865a48", hat: "#a7755c" },
  river: { ...player, skin: "#a66d53", light: "#c58e65", shade: "#815845", hair: "#414238", hairLight: "#62604a", shirt: "#4c8078", trim: "#94b99b", shadeShirt: "#39625e" },
  terra: { ...player, skin: "#c88d64", light: "#dfac7d", shade: "#a56550", hair: "#654939", hairLight: "#906648", shirt: "#b67056", trim: "#e0a373", shadeShirt: "#935846", hat: "#b2a373" },
  coral: { ...player, skin: "#e3a584", light: "#f3c59d", hair: "#a95948", hairLight: "#cc7754", shirt: "#658e8c", trim: "#a1bfb1", shadeShirt: "#4d706e" },
  captain: { ...player, skin: "#a46b54", light: "#c18966", shade: "#795241", hair: "#cbc6a6", hairLight: "#e1d7b3", shirt: "#587788", trim: "#a3b6aa", shadeShirt: "#435d6b", hat: "#d0c398" },
  student: { ...player, skin: "#c48b6c", light: "#e3a985", hair: "#514556", hairLight: "#7a6177", shirt: "#7c7595", trim: "#b3adc5", shadeShirt: "#605976", bag: "#a96e63", bagLight: "#cb997b", short: 2 },
};

const outfitAliases = {
  guardian: "player",
  worker: "engineer", scientist: "botanist", hiker: "ranger", villager: "guide",
  forest: "ranger", urban: "engineer", coast: "fisher", farmer: "botanist",
  woody: "ranger", boater: "fisher", nurser: "guide",
};

function characterColors(palette) {
  if (palette && typeof palette === "object") return { ...player, ...palette };
  if (typeof palette !== "string") return player;
  const name = outfitAliases[palette] ?? palette;
  return name === "player" ? player : { ...(outfits[name] ?? player), scarf: null };
}

export function drawCharacter(ctx, x, y, options = {}) {
  const colors = characterColors(options.palette);
  const facing = options.facing ?? "down";
  const side = ["left", "right", "west", "east", "w", "e"].includes(facing);
  const away = ["up", "north", "n", "back"].includes(facing);
  const direction = ["left", "west", "w"].includes(facing) ? -1 : 1;
  const phase = options.walking ? Math.floor((options.time ?? 0) * 10) % 4 : 0;
  const stride = phase === 1 ? 1 : phase === 3 ? -1 : 0;
  const bob = phase % 2;
  const color = colors.outline;

  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ground(ctx, 7, 1);
  if (side) ctx.scale(direction, 1);

  if (side) {
    pixels(ctx, color, [[-4 + stride, -6, 5, 6], [1 - stride, -5, 5, 5]]);
    pixels(ctx, colors.pants, [[-3 + stride, -6, 3, 4], [1 - stride, -5, 4, 3]]);
    pixels(ctx, colors.boots, [[-3 + stride, -2, 4, 2], [2 - stride, -2, 4, 2]]);
  } else {
    pixels(ctx, color, [[-5, -6, 5, 6 - Math.max(0, stride)], [0, -6, 5, 6 - Math.max(0, -stride)]]);
    pixels(ctx, colors.pants, [[-4, -6, 3, 4 - Math.max(0, stride)], [1, -6, 3, 4 - Math.max(0, -stride)]]);
    pixels(ctx, colors.boots, [[-5, -2 - Math.max(0, stride), 5, 2], [1, -2 - Math.max(0, -stride), 4, 2]]);
  }

  ctx.translate(0, (colors.short ?? 0) - bob);
  if (side) {
    pixels(ctx, color, [[-8, -13, 6, 9], [-5, -15, 10, 11], [-4, -14, 10, 9], [-1 + stride, -11, 5, 7]]);
    pixels(ctx, colors.bag, [[-7, -12, 4, 7], [-6, -13, 3, 4]]);
    pixels(ctx, colors.bagLight, [[-7, -12, 2, 4], [-6, -12, 2, 2]]);
    pixels(ctx, colors.shadeShirt, [[-4, -13, 8, 8], [-1, -10, 5, 4]]);
    pixels(ctx, colors.shirt, [[-3, -13, 7, 6], [-1 + stride, -11, 4, 4]]);
    pixels(ctx, colors.trim, [[-2, -12, 5], [-1 + stride, -10, 1, 2]]);
    if (colors.scarf) pixels(ctx, colors.scarf, [[-1, -13, 5, 2], [1, -11, 2]]);
    pixels(ctx, colors.skin, [[0 + stride, -7, 3, 2]]);
  } else {
    pixels(ctx, color, [[-6, -14, 12, 9], [-7, -12, 14, 6], [-5, -9, 10, 5]]);
    pixels(ctx, colors.shadeShirt, [[-5, -13, 10, 8], [-6, -11, 12, 4]]);
    pixels(ctx, colors.shirt, [[-4, -13, 8, 7], [-5, -11, 10, 3]]);
    if (away) {
      pixels(ctx, color, [[-4, -12, 8, 7], [-3, -13, 6, 8]]);
      pixels(ctx, colors.bag, [[-3, -12, 6, 6], [-2, -13, 4, 4]]);
      pixels(ctx, colors.bagLight, [[-2, -12, 4, 2], [-2, -9, 4, 2]]);
    } else {
      pixels(ctx, colors.trim, [[-3, -13, 6], [-4, -12, 1, 5], [3, -12, 1, 5], [-2, -8, 4]]);
      pixels(ctx, colors.bag, [[-4, -12, 1, 3], [3, -12, 1, 3]]);
      if (colors.scarf) pixels(ctx, colors.scarf, [[-3, -13, 6, 2], [0, -11, 2, 2]]);
    }
    pixels(ctx, colors.skin, [[-6, -9 + stride, 2, 2], [4, -9 - stride, 2, 2]]);
  }

  pixels(ctx, color, [[-6, -23, 12, 10], [-5, -25, 10, 5], [-4, -26, 8, 4]]);
  if (away) {
    pixels(ctx, colors.hair, [[-5, -23, 10, 9], [-4, -25, 8, 5], [-3, -26, 6, 4]]);
    pixels(ctx, colors.hairLight, [[-4, -23, 2, 4], [-3, -24, 6, 2], [2, -22, 2]]);
    pixels(ctx, colors.shade, [[-3, -15, 6]]);
  } else if (side) {
    pixels(ctx, colors.shade, [[-3, -21, 9, 6], [-2, -17, 7, 3], [5, -19, 2, 2]]);
    pixels(ctx, colors.skin, [[-2, -21, 7, 6], [0, -17, 5, 2], [5, -19, 1, 2]]);
    pixels(ctx, colors.light, [[0, -21, 5, 2], [2, -17, 3]]);
    pixels(ctx, colors.hair, [[-5, -24, 10, 5], [-4, -25, 8, 5], [-5, -21, 3, 6], [-3, -22, 3, 3]]);
    pixels(ctx, colors.hairLight, [[-4, -24, 7, 2], [-4, -22, 1, 4]]);
    pixels(ctx, color, [[4, -20, 1, 2]]);
    pixels(ctx, colors.skin, [[-2, -19, 2, 2]]);
  } else {
    pixels(ctx, colors.shade, [[-5, -21, 10, 6], [-4, -16, 8, 2], [-2, -14, 4, 2]]);
    pixels(ctx, colors.skin, [[-4, -22, 8, 7], [-5, -19, 10, 3], [-3, -16, 6, 2]]);
    pixels(ctx, colors.light, [[-3, -21, 6, 3], [-2, -18, 4, 2]]);
    pixels(ctx, colors.hair, [[-5, -24, 10, 4], [-4, -25, 8, 3], [-5, -21, 2, 3], [4, -21, 1, 2], [-2, -22, 2, 2]]);
    pixels(ctx, colors.hairLight, [[-4, -24, 6, 1], [-4, -23, 3, 1], [2, -24, 2]]);
    pixels(ctx, color, [[-3, -19, 1, 2], [2, -19, 1, 2]]);
    pixels(ctx, colors.shade, [[-1, -16, 2], [-4, -17], [3, -17]]);
  }
  if (colors.hat) {
    pixels(ctx, color, [[-7, -22, side ? 15 : 14, 2], [-6, -25, 12, 3], [-4, -27, 8, 3]]);
    pixels(ctx, colors.hat, [[-6, -22, side ? 13 : 12], [-5, -25, 10, 3], [-3, -26, 6, 2]]);
    pixels(ctx, colors.trim, [[-3, -26, 5], [-5, -23, 10]]);
  }
  ctx.restore();
}
