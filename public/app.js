// Theme artwork and tokens are bundled locally. No remote fonts or images.
const styles = [
  // id, label, paper, accent, night accent, geometry, headings, motif
  [
    "liquid",
    "液态玻璃",
    "#ffffff",
    "#404246",
    "#b2b5ba",
    "soft",
    "sans",
    "雾山与浮光",
  ],
  [
    "chatgpt",
    "ChatGPT 极简",
    "#ffffff",
    "#232323",
    "#eeeeee",
    "clean",
    "sans",
    "留白与对话",
  ],
  [
    "claude",
    "Claude 书页",
    "#faf9f5",
    "#a64f33",
    "#eca68b",
    "book",
    "serif",
    "陶土色与衬线字",
  ],
  [
    "warm",
    "暖调日落",
    "#fff8ec",
    "#995122",
    "#ffbb82",
    "soft",
    "serif",
    "杏色与夕阳",
  ],
  [
    "chinese",
    "中式 · 朱阁",
    "#fcf7eb",
    "#983729",
    "#ffac93",
    "frame",
    "song",
    "朱砂、金线与飞檐",
  ],
  [
    "ink",
    "水墨 · 江山",
    "#f8f8f3",
    "#355349",
    "#b2cabe",
    "book",
    "kai",
    "淡墨、孤舟与留白",
  ],
  [
    "washi",
    "日本 · 和纸",
    "#fff8f2",
    "#984d55",
    "#ffbec0",
    "frame",
    "song",
    "樱枝与雪山",
  ],
  [
    "porcelain",
    "韩国 · 白瓷",
    "#f6f9fa",
    "#325b8e",
    "#96c4eb",
    "soft",
    "song",
    "钴蓝与月壶",
  ],
  [
    "nordic",
    "北欧 · 极光",
    "#f3f8fa",
    "#206475",
    "#86daca",
    "clean",
    "sans",
    "冷杉与极光",
  ],
  [
    "paris",
    "法国 · 书刊",
    "#fbf7f5",
    "#743a4c",
    "#e5a9be",
    "book",
    "serif",
    "巴黎屋顶与细线",
  ],
  [
    "tuscany",
    "意大利 · 托斯卡纳",
    "#fdf7e9",
    "#806020",
    "#ebc977",
    "book",
    "serif",
    "柏树与田野",
  ],
  [
    "aegean",
    "希腊 · 爱琴海",
    "#f6fbff",
    "#165e9c",
    "#9ed8fc",
    "soft",
    "serif",
    "蓝顶与白墙",
  ],
  [
    "zellij",
    "摩洛哥 · 拼砖",
    "#f7f8ef",
    "#146258",
    "#8cd9c8",
    "frame",
    "sans",
    "星形几何与釉色",
  ],
  [
    "jaipur",
    "印度 · 斋浦尔",
    "#fff5ed",
    "#a04942",
    "#ffb790",
    "frame",
    "serif",
    "玫瑰砂岩与拱窗",
  ],
  [
    "papel",
    "墨西哥 · 剪纸",
    "#fff9ed",
    "#9b3e59",
    "#fba5c0",
    "frame",
    "sans",
    "镂空花纹与彩旗",
  ],
  [
    "cartoon",
    "卡通 · 云朵",
    "#fffbec",
    "#315cb1",
    "#a3c0ff",
    "comic",
    "round",
    "手绘描边与笑脸",
  ],
];
const styleMap = new Map(styles.map((s) => [s[0], s]));
function art(id) {
  const repeat = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
  const rect = (x, y, w, h, c, r = 0) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
  const disk = (x, y, r, c) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const path = (d, c, stroke = "none", w = 1) =>
    `<path d="${d}" fill="${c}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const g = (x, y, body, r = 0, s = 1) =>
    `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${body}</g>`;
  const fill = (c) => rect(0, 0, 900, 180, c);
  const wave = (y, c, h = 50) =>
    path(`M0 ${y} Q120 ${y - h} 275 ${y} T565 ${y} T900 ${y - 8}V190H0Z`, c);
  const line = (d, c, w = 1) => path(d, "none", c, w);
  const flower = (x, y, r, c, p, n = 6) =>
    g(
      x,
      y,
      repeat(n, (i) =>
        g(0, 0, `<ellipse cy="-8" rx="5" ry="9" fill="${c}"/>`, (i * 360) / n),
      ) + disk(0, 0, 3, p),
      0,
      r,
    );
  const sun = (x, y, r, c) => disk(x, y, r, c);
  const peaks = (y, amp, c, k = 0) =>
    path(
      "M0 188 " +
        repeat(301, (i) => {
          const x = i * 3;
          return (
            "L" +
            x +
            " " +
            (
              y -
              amp *
                (0.51 +
                  0.26 * Math.sin(0.036 * x + k) +
                  0.13 * Math.cos(0.11 * x + k) +
                  0.2 * Math.sin(0.01 * x + k) +
                  0.055 * Math.cos(x * 0.87))
            ).toFixed(1)
          );
        }) +
        "V188Z",
      c,
    );
  const birds = (x, y, c) =>
    repeat(4, (i) =>
      g(
        x + 15 * i,
        y + [4, -2, 1, -5][i],
        line("M-5 -2 Q-1 -2 0 1 Q1 -2 5 -3", c, 1.25),
        0,
        1 - i * 0.12,
      ),
    );
  const cloud = (x, y, s, c) =>
    g(
      x,
      y,
      disk(-15, 0, 11, c) +
        disk(0, -6, 15, c) +
        disk(15, 1, 10, c) +
        rect(-15, 0, 30, 11, c),
      0,
      s,
    );
  const roof = (x, y, s, c) =>
    g(
      x,
      y,
      path(
        "M-57 1Q-48 9 -24 -3L0 -17L24 -3Q48 9 57 1Q47 14 24 10H-24Q-47 14 -57 1Z",
        c,
      ) + line("M-54 3Q-42 11 -21 3H21Q42 11 54 3", "#dbac60", 1.6),
      0,
      s,
    );
  const star = (x, y, r, n, c) =>
    path(
      repeat(n * 2, (i) => {
        const a = (i * Math.PI) / n,
          d = i % 2 ? r * 0.55 : r;
        return (
          (i ? "L" : "M") +
          (x + d * Math.sin(a)).toFixed(1) +
          " " +
          (y + d * Math.cos(a)).toFixed(1)
        );
      }) + "Z",
      c,
    );
  const white = "#fffef7",
    gold = "#e2ad56";
  let a = "";
  switch (id) {
    case "liquid":
      a =
        fill("#e4e6e7") +
        disk(515, 72, 27, white) +
        peaks(131, 55, "#c2c5c7") +
        peaks(162, 70, "#93999a", 2) +
        peaks(198, 80, "#54585a", 4) +
        birds(400, 65, "#484848");
      break;
    case "chatgpt":
      a =
        fill("#f4f4f4") +
        rect(345, 42, 191, 17, "#e3e3e3", 9) +
        rect(417, 68, 123, 15, "#dfdfdf", 9) +
        rect(312, 112, 276, 48, "#dadada", 24) +
        rect(313, 113, 274, 46, "white", 23) +
        disk(562, 136, 16, "#151515") +
        line("M562 144V128M555 135L562 128L569 135", "white", 3) +
        line("M330 136H345M337.5 128V144", "#555", 2);
      break;
    case "claude":
      a =
        fill("#f6f2e9") +
        repeat(20, (i) =>
          g(
            450,
            85,
            line(
              "M-1 0 L" + (i % 2 ? 2 : -2) + " -" + (45 + Math.sin(i * 4) * 7),
              "#c66a48",
              7,
            ),
            i * 18,
          ),
        ) +
        line("M356 156H544", "#cdbdae", 2);
      break;
    case "warm":
      a =
        fill("#ffedcf") +
        sun(487, 82, 41, "#ffb166") +
        wave(111, "#f8cd90") +
        wave(132, "#eaa967", -42) +
        wave(157, "#c77049", 48) +
        birds(381, 73, "#a75134");
      break;
    case "chinese": {
      a =
        fill("#f7ebd2") +
        disk(394, 77, 31, "#cd5742") +
        peaks(141, 57, "#decdab", 1) +
        peaks(170, 66, "#b9bfaa", 4);
      const pavilion =
        rect(-22, -58, 44, 64, "#ad392d") +
        repeat(5, (i) => rect(i * 9 - 20, -53, 4, 47, "#642d23")) +
        roof(0, -62, 0.73, "#473b34") +
        roof(0, -40, 0.89, "#493933") +
        roof(0, -14, 1.1, "#413834") +
        line("M0 -88V-78", "#584835", 2) +
        disk(0, -88, 2, gold);
      a +=
        g(506, 150, pavilion) +
        g(583, 158, pavilion, 0, 0.62) +
        g(326, 156, pavilion, 0, 0.42) +
        wave(166, "#5b6b5e", 24) +
        birds(422, 53, "#8a4330");
      break;
    }
    case "ink": {
      a = fill("#f1f1e9") + disk(483, 72, 17, "#bb4d39");
      let seed = 173;
      const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      // Layered washes, dry brush contours and small groves above the river.
      const range = (x0, w, y, amp, color, phase, forest) => {
        let d = "M" + x0 + " " + y,
          texture = "",
          n = 0;
        for (let x = 0; x <= w; x += 2) {
          n = 0.76 * n + (random() - 0.5) * 3.8;
          const h =
            amp *
              Math.sin((Math.PI * x) / w) *
              (0.62 +
                0.18 * Math.sin(x * 0.048 + phase) +
                0.16 * Math.sin(x * 0.103 + phase) +
                0.08 * Math.cos(x * 0.23)) +
            n;
          const top = +(y - h).toFixed(1);
          d += "L" + (x + x0) + " " + top;
          if (h > 9 && random() < 0.24)
            texture += line(
              "M" +
                (x + x0) +
                " " +
                top +
                "l-6 " +
                (h * (0.16 + random() * 0.76)).toFixed(1),
              "#162e2725",
              0.6,
            );
          if (forest && random() < 0.56 && h > 5)
            texture += g(
              x + x0,
              top,
              path("M-2 2L-1 -3L0 -9L2 2Z", color),
              0,
              0.25 + random(),
            );
        }
        return path(d + "L" + (x0 + w) + " " + y + "Z", color) + texture;
      };
      a +=
        range(110, 400, 126, 83, "#c8d0c9", 3, false) +
        range(454, 315, 128, 86, "#c2cbc5", 1, false);
      a +=
        range(180, 296, 134, 74, "#99aaa3", 1, false) +
        range(510, 230, 134, 72, "#90a39c", 4, false);
      a += rect(0, 132, 900, 52, "#e6ebe4");
      a +=
        range(65, 378, 143, 78, "#62776d", 6, true) +
        range(553, 246, 144, 84, "#5d7469", 3, true);
      a +=
        range(150, 225, 158, 48, "#344a41", 1, true) +
        range(610, 188, 164, 57, "#33483e", 1, true);
      for (let i = 0; i < 42; i++)
        a += rect(
          275 + random() * 338,
          133 + random() * 36,
          4 + random() * 24,
          0.48,
          "#798f824d",
        );
      a +=
        line("M453 154H502M470 159H494M486 163H503", "#87978d") +
        path("M461 146Q481 150 502 145L493 153H470Z", "#293d36") +
        path("M480 147V117Q493 132 493 144Z", "#fffefa") +
        line("M480 147V117", "#293d36") +
        birds(396, 63, "#46574c");
      break;
    }
    case "washi": {
      a =
        fill("#f9e8df") +
        disk(518, 70, 31, "#df6c6d") +
        path("M248 157Q374 116 415 71L448 71Q491 116 627 159Z", "#7f8fa7") +
        path(
          "M379 102L415 71H448L486 104L459 95L454 108L431 91L415 105L404 94Z",
          white,
        ) +
        wave(148, "#b6c0c9", 34);
      a += line(
        "M652 31Q557 32 532 45T443 37M550 38L510 18M581 30Q571 72 547 80",
        "#70473e",
        3,
      );
      for (let i = 0; i < 24; i++)
        a += flower(
          451 + i * 6,
          40 + Math.sin(i) * 9 + (i > 16 ? 19 : 0),
          0.38 + (i % 3) * 0.12,
          ["#eea8b0", "#fff6ef", "#f4c5c4"][i % 3],
          "#ad4853",
          5,
        );
      break;
    }
    case "porcelain": {
      a =
        fill("#e4eef4") +
        rect(0, 154, 900, 26, "#bdcfdb") +
        wave(170, "#9cb6cb", 12);
      const vase =
        path(
          "M-22 -57H22V-48C82 -31 73 41 32 58H-32C-73 41 -82 -31 -22 -48Z",
          white,
          "#86a7bf",
          1.6,
        ) +
        line(
          "M-22 -54H22 M-33 54H33 M-42 42Q-19 -30 45 -11 M-11 3L-13 -24",
          "#335b86",
          2,
        ) +
        flower(-13, -20, 0.64, "#375581", white, 5) +
        flower(14, -4, 0.9, "#5881ae", white, 5) +
        flower(38, -15, 0.5, "#23466a", white, 5);
      a +=
        g(450, 97, vase) +
        g(338, 123, vase, 0, 0.55) +
        g(556, 113, vase, 0, 0.7);
      break;
    }
    case "nordic": {
      a =
        fill("#9ecbda") +
        path("M0 0H900Q611 134 540 80T381 59Q336 110 0 80Z", "#8bd4c7") +
        path("M0 0H900Q576 28 510 64T373 35L0 72Z", "#82b1cb") +
        peaks(146, 58, "#e9f4f5", 1) +
        peaks(180, 65, "#7095a9", 3);
      for (let i = 0; i < 64; i++)
        a += g(
          i * 15,
          177 + Math.cos(i) * 6,
          path(
            "M0 -75L-17 -32H-10L-23 0H23L10 -32H17Z",
            i % 2 ? "#245766" : "#337082",
          ),
          0,
          0.46 + 0.39 * Math.sin(i * 6.7) ** 2,
        );
      break;
    }
    case "paris": {
      a =
        fill("#f1e2dd") +
        disk(511, 80, 29, "#e2bdb0") +
        birds(366, 67, "#77515c");
      const c = "#684754";
      a += g(
        453,
        150,
        path("M-50 6Q-12 -26 -2 -109H2Q12 -26 50 6H28Q0 -37 -28 6Z", c) +
          line("M0 -124V-106M-13 -66H13M-28 -26H28", c, 4) +
          path("M0 -66L-13 -32H13Z", "#f1e2dd"),
      );
      for (let i = 0; i < 27; i++) {
        const y = 123 + Math.sin(i * 7) * 12 + (i > 11 && i < 15 ? 40 : 0);
        a += g(
          i * 35,
          y,
          rect(0, 0, 36, 70, "#ad8383") +
            path("M0 0L6 -11H30L36 0Z", c) +
            rect(24, -18, 5, 11, c) +
            repeat(3, (j) => rect(5 + j * 10, 7, 5, 11, white)),
        );
      }
      break;
    }
    case "tuscany": {
      a =
        fill("#fae8bf") +
        sun(396, 74, 29, "#e8ae59") +
        wave(112, "#b2b381", 21) +
        wave(136, "#d4a45a", -34) +
        wave(155, "#8a934b", 42);
      a += g(
        458,
        104,
        rect(0, 0, 67, 30, "#f5dbac") +
          path("M-6 0L30 -19L73 0Z", "#b35d39") +
          rect(28, 12, 10, 18, "#805330") +
          rect(9, 8, 8, 9, "#775633") +
          rect(49, 8, 8, 9, "#775633"),
      );
      for (const x of [321, 344, 408, 422, 434, 550, 569])
        a += g(
          x,
          146,
          rect(-1, -22, 2, 22, "#745832") +
            '<ellipse cy="-33" rx="6" ry="30" fill="#425b39"/>',
          0,
          0.83 + Math.sin(x) * 0.19,
        );
      a += path("M483 135Q417 160 482 179H510Q433 158 493 135Z", "#f4d294");
      break;
    }
    case "aegean": {
      a =
        fill("#c4e1ed") +
        rect(0, 114, 900, 70, "#4494bc") +
        birds(467, 82, "#3d6c87");
      const chapel =
        rect(-40, 0, 80, 82, white) +
        path("M-40 0A40 40 0 0 1 40 0Z", "#2467a7") +
        rect(-8, 22, 16, 44, "#346f9e", 8) +
        line("M0 -52V-39 M-6 -48H6", white, 3);
      a +=
        g(508, 100, chapel) +
        g(382, 120, chapel, 0, 0.74) +
        g(612, 137, chapel, 0, 0.54) +
        rect(285, 140, 78, 54, white) +
        rect(527, 149, 85, 44, "#e0e7ea") +
        disk(419, 66, 22, white);
      break;
    }
    case "zellij": {
      a = fill("#e8e9d6");
      for (let i = 0; i < 16; i++)
        for (let j = 0; j < 4; j++) {
          const x = i * 60,
            y = j * 60;
          a +=
            g(x, y, rect(-19, -19, 38, 38, "#21796d"), 45) +
            rect(x - 19, y - 19, 38, 38, "#21796d") +
            star(x, y, 19, 8, "#f5e2b2") +
            star(x, y, 12, 8, "#2a5560") +
            g(x + 30, y + 30, rect(-12, -12, 24, 24, "#cd9853"), 45) +
            disk(x + 30, y + 30, 4, white);
        }
      break;
    }
    case "jaipur": {
      a = fill("#f1c2ac");
      const arch =
        path(
          "M-34 0V-53Q-47 -67 -27 -75Q-33 -91 -14 -93L0 -108L14 -93Q33 -91 27 -75Q47 -67 34 -53V0Z",
          "#a94d48",
          "#fff1d1",
          3,
        ) +
        flower(0, -54, 0.91, "#ffcd88", "#a94d48", 8) +
        line("M0 -50V-13M0 -25L-14 -37M0 -30L13 -42", "#ffcd88", 2);
      for (let i = 0; i < 11; i++)
        a +=
          g(90 * i, 167, arch, 0, i % 2 ? 1 : 0.77) +
          flower(i * 90 + 45, 59, 0.49, "#b75543", white, 8);
      a += rect(0, 165, 900, 14, "#c4725b");
      break;
    }
    case "papel": {
      a = fill("#fff2da");
      for (let j = 0; j < 2; j++) {
        a += line(
          "M0 " +
            (15 + j * 65) +
            " Q450 " +
            (106 + j * 65) +
            " 900 " +
            (15 + j * 65),
          "#b98360",
          2,
        );
        for (let i = 0; i < 14; i++) {
          const x = i * 71 + j * 29,
            c = ["#197f7b", "#c85a72", "#e5a73e"][(i + j) % 3];
          a += g(
            x,
            15 + 65 * j + ((182 * x) / 900) * (1 - x / 900),
            path(
              "M-31 0H31V39L24 50L17 45L9 54L0 48L-9 54L-17 45L-24 50L-31 39Z",
              c,
            ) +
              flower(0, 22, 0.92, "#fff2da", c, 8) +
              disk(-22, 13, 4, white) +
              disk(22, 13, 4, white) +
              disk(-20, 33, 3, white) +
              disk(20, 33, 3, white),
            11 - x / 41,
          );
        }
      }
      break;
    }
    case "cartoon": {
      const c = "#273248";
      a =
        fill("#badeff") +
        cloud(373, 92, 1.6, white) +
        cloud(550, 60, 1.25, white) +
        star(539, 104, 14, 5, "#ff9b76") +
        star(397, 47, 11, 5, "#ffd660");
      a += g(
        462,
        91,
        repeat(12, (i) => g(0, 0, line("M0 -43V-53", c, 3), i * 30)) +
          '<circle r="36" fill="#ffdb58" stroke="#273248" stroke-width="3"/>' +
          disk(-11, -6, 3, c) +
          disk(11, -6, 3, c) +
          line("M-10 7Q0 20 10 7", c, 3) +
          disk(19, 4, 5, "#ffa67c") +
          disk(-19, 4, 5, "#ffa67c"),
      );
      a +=
        wave(156, c, 25) +
        wave(159, "#8ec78d", 25) +
        wave(168, c, -30) +
        wave(171, "#bce495", -30);
      break;
    }
  }
  return (
    '<svg aria-hidden="true" class="art" viewBox="0 0 900 180" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">' +
    a +
    "</svg>"
  );
}
const illustrations = new Map(styles.map(([key]) => [key, art(key)]));

let full = false,
  trail = [],
  future = [],
  stars = new Set(JSON.parse(localStorage.savedNotes || "[]"));
const palettes = [
  ["graphite", "石墨", "#404246", "#b2b5ba"],
  ["sand", "暖沙", "#91683f", "#e4bb8d"],
  ["sage", "鼠尾草", "#447463", "#8ec5ad"],
  ["ocean", "海蓝", "#36639b", "#91bdf0"],
  ["iris", "鸢尾", "#725890", "#beaae7"],
];
const materials = { clear: [85, 14], frost: [36, 32], solid: [0, 0] };
const readingDefaults = {
  scheme: "light",
  dayStart: "07:00",
  nightStart: "19:00",
  dayLight: 100,
  dayWarmth: 0,
  nightLight: 95,
  nightWarmth: 20,
};
const defaults = {
  floatAmount: 3,
  floatRate: 100,
  weatherPlace: null,
  fixedWeather: null,
  fixedMinute: null,
  fixedSeason: null,
  winterSnow: true,
  showCover: true,
  landscapeMode: "theme",
  birdMotion: true,
  southern: false,
  style: "liquid",
  stylePrefs: {},
  ...readingDefaults,
  tone: "graphite",
  glass: "clear",
  transparency: materials.clear[0],
  blur: materials.clear[1],
  glassVersion: 2,
  shine: true,
};
let prefs = { ...defaults };
try {
  const stored = JSON.parse(localStorage.sparkAppearance || "null");
  if (stored) {
    prefs = { ...defaults, ...stored };
    // Migrate the old clear preset, keeping custom and accessibility choices.
    if (
      !stored.glassVersion &&
      stored.glass === "clear" &&
      stored.transparency === 70
    )
      prefs.transparency = materials.clear[0];
  } else {
    prefs.scheme = localStorage.theme === "dark" ? "dark" : "light";
    if (
      localStorage.solid === "true" ||
      matchMedia("(prefers-reduced-transparency:reduce)").matches
    )
      prefs.glass = "solid";
  }
} catch {}
// null follows the environment. Midnight and spring are valid zero values.
if (!Number.isInteger(prefs.fixedMinute) || prefs.fixedMinute < 0 || prefs.fixedMinute > 1439)
  prefs.fixedMinute = null;
if (!Number.isInteger(prefs.fixedSeason) || prefs.fixedSeason < 0 || prefs.fixedSeason > 3)
  prefs.fixedSeason = null;
if (!["sun", "clouds", "rain", "snow"].includes(prefs.fixedWeather))
  prefs.fixedWeather = null;
if (localStorage.cover === "off") prefs.showCover = false;
const osDark = matchMedia("(prefers-color-scheme:dark)");
let liveAppearance = null,
  synchronizePanel = null,
  modeTimer;
const toMinutes = (value) => {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) return null;
  const [h, m] = value.split(":").map(Number);
  return h * 60 + m;
};
function isNight(options, now = new Date()) {
  if (options.scheme === "auto") return osDark.matches;
  if (options.scheme !== "custom") return options.scheme === "dark";
  const start = toMinutes(options.dayStart),
    end = toMinutes(options.nightStart);
  if (start === null || end === null || start === end) return osDark.matches;
  const time = now.getHours() * 60 + now.getMinutes();
  // Cyclic interval: the night phase includes its start, but excludes the day boundary.
  return (time - end + 1440) % 1440 < (start - end + 1440) % 1440;
}
function synchronizeTime() {
  const options = liveAppearance || prefs;
  paint(options);
  if (synchronizePanel) synchronizePanel();
}
function scheduleMode(options) {
  clearTimeout(modeTimer);
  if (options.scheme !== "custom") return;
  const now = new Date();
  modeTimer = setTimeout(
    synchronizeTime,
    60030 - now.getSeconds() * 1000 - now.getMilliseconds(),
  );
}
osDark.addEventListener("change", synchronizeTime);
window.addEventListener("pageshow", synchronizeTime);
window.addEventListener("focus", synchronizeTime);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) synchronizeTime();
});
function paint(options) {
  const b = document.body;
  const dark = isNight(options);
  const phase = dark ? "night" : "day";
  b.dataset.cycle = options.scheme;
  document.querySelector("#theme").title = t(
    ["auto", "custom"].includes(options.scheme) ? "昼夜" : "切换深浅色",
  );
  b.dataset.phase = phase;
  const warmth = options[phase + "Warmth"];
  const light = options[phase + "Light"];
  document.documentElement.toggleAttribute(
    "data-reading-filter",
    warmth !== 0 || light !== 100,
  );
  document.documentElement.style.setProperty("--display-light", light + "%");
  document.documentElement.style.setProperty(
    "--display-warmth",
    warmth * 0.46 + "%",
  );
  scheduleMode(options);
  const style = styleMap.get(options.style) || styles[0];
  const [id, label, paper, native, night, shape, font] = style;
  b.dataset.style = id;
  b.dataset.shape = shape;
  b.dataset.font = font;
  b.style.setProperty("--native", dark ? night : native);
  b.style.setProperty("--stationery", paper);
  updateScene(id, options);
  const palette = palettes.find((t) => t[0] === options.tone) || palettes[0];
  b.classList.toggle("dark", dark);
  b.classList.toggle("opaque", options.glass === "solid");
  b.classList.toggle("noShine", !options.shine);
  b.dataset.glass = options.glass;
  b.dataset.tone = palette[0];
  b.style.setProperty(
    "--accent",
    options.tone === "native" ? (dark ? night : native) : palette[dark ? 3 : 2],
  );
  b.style.setProperty("--surface-opacity", 100 - options.transparency + "%");
  b.style.setProperty("--blur", options.blur + "px");
}
function storeAppearance(options) {
  localStorage.sparkAppearance = JSON.stringify(options);
  prefs = { ...options };
  paint(prefs);
}

function groupColor(i) {
  return (
    "color-mix(in srgb,var(--p) " +
    [92, 60, 78, 48, 68, 40][i % 6] +
    "%,var(--bg))"
  );
}
const $ = (s) => document.querySelector(s),
  esc = (s) =>
    String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
const icon = (n) => '<i data-lucide="' + n + '"></i>',
  icons = () => lucide.createIcons();
const groups = [
  "知识管理",
  "学习成长",
  "AI 与技术",
  "效率工具",
  "创作思考",
  "未分类",
];
const dot = (g) =>
  '<i class="dot" style="background:' + groupColor(g) + '"></i>';
let notes = [],
  cur,
  mode = 0,
  ai = false,
  filter = -1,
  opened = new Set([0]),
  scale = 1,
  dx = 0,
  dy = 0,
  history = [],
  output = "",
  timer;
const dialog = $("#primaryModal"),
  detail = $("#detail"),
  graph = $("#graph"),
  canvas = $("#canvas");
if (innerWidth <= 1080) document.body.classList.add("hideRight");
for (const [width, side] of [
  [1080, "hideRight"],
  [710, "hideLeft"],
]) {
  matchMedia("(max-width: " + width + "px)").addEventListener(
    "change",
    (event) => {
      if (event.matches) document.body.classList.add(side);
    },
  );
}
if (innerWidth <= 710) document.body.classList.add("hideLeft");
function toast(s) {
  $("#toast").textContent = s;
  $("#toast").hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => ($("#toast").hidden = true), 3300);
}
async function api(path, data) {
  const r = await fetch(
    "/" + path,
    data
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        }
      : {},
  );
  const result = await r.json();
  if (!r.ok) throw Error(t(result.error));
  return result;
}
const byName = (name) => notes.find((n) => n.name === name);
const related = (n) =>
  notes.filter(
    (x) => x !== n && (n.links.includes(x.name) || x.links.includes(n.name)),
  );
async function load(
  name = cur?.name || localStorage.lastNote || "个人知识管理",
) {
  const library = await api("library");
  notes = library.notes;
  folders.init(library.folders);
  groups.length = 6;

  for (const n of notes) {
    const first = n.body.match(/^#([\p{L}\d_-]+)(?=\s|$)/u)?.[1];
    if (first && !groups.some((g) => g.replaceAll(" ", "") === first)) {
      groups.push(first);
    }
  }
  trail = trail.filter(byName);
  future = future.filter(byName);

  notes.forEach((n, i) => {
    n.i = i;
    n.tags = [...n.body.matchAll(/(?:^|\s)#([\p{L}\d_-]+)/gu)].map((m) => m[1]);
    n.g = groups.findIndex((g) => n.tags.includes(g.replaceAll(" ", "")));
    if (n.body.startsWith("#" + n.tags[0]) && n.tags[0]) {
      const primary = groups.findIndex(
        (g) => g.replaceAll(" ", "") === n.tags[0],
      );
      if (primary >= 0) n.g = primary;
    }
    if (n.g < 0) n.g = 5;
    n.links = studio.indexNote(n);
    const angle = i * 2.39996,
      r = 40 * Math.sqrt((i + 1) / notes.length);
    [n.x, n.y] = Object.hasOwn(positions, n.name)
      ? positions[n.name]
      : [50 + r * Math.cos(angle), 50 + r * Math.sin(angle)];
  });
  // Place new pages near linked notes while leaving space for labels.
  const placed = notes.filter((n) => Object.hasOwn(positions, n.name));
  for (const n of notes.filter((n) => !Object.hasOwn(positions, n.name))) {
    const neighbors = related(n).filter((x) => placed.includes(x));
    let best = -Infinity;
    for (let x = 10; x <= 90; x += 5)
      for (let y = 9; y <= 91; y += 5) {
        const distance = (m) => Math.hypot(x - m.x, y - m.y);
        const gap = placed.reduce((d, m) => Math.min(d, distance(m)), 50);
        const score =
          Math.min(19, gap) * 3 -
          (neighbors.length
            ? neighbors.reduce((sum, m) => sum + distance(m), 0) /
              neighbors.length
            : Math.hypot(x - 50, y - 50) * 0.28);
        if (score > best) {
          n.x = x;
          n.y = y;
          best = score;
        }
      }
    placed.push(n);
  }
  cur = byName(name) || byName("个人知识管理") || notes[0];
  if (cur) {
    opened.add(cur.g);
    folders.reveal(cur.folder);
  } else {
    full = false;
    mode = 0;
    graph.replaceChildren();
  }
  history = JSON.parse(localStorage.recent || "[]").filter((t) => byName(t));
  output = "";
  render();
}
function select(n, show = true) {
  if (!n) return;
  if (cur !== n) {
    output = "";
    if (show && cur) {
      trail.push(cur.name);
      future = [];
    }
  }
  full = false;
  localStorage.lastNote = n.name;
  opened.add(n.g);
  folders.reveal(n.folder);
  $("#reader").scrollTop = 0;
  cur = n;
  ai = false;
  history = [n.name, ...history.filter((t) => t !== n.name)].slice(0, 8);
  localStorage.recent = JSON.stringify(history);
  if (filter >= 0 && filter !== n.g) filter = -1;
  if (innerWidth <= 1080) document.body.classList.add("hideRight");
  if (innerWidth <= 710) document.body.classList.add("hideLeft");
  render();
}
const item = (n, indent = false) =>
  '<button data-n="' +
  n.i +
  '" class="' +
  (indent ? "indent " : "") +
  (cur === n ? "on" : "") +
  '">' +
  icon("file-text") +
  "<span>" +
  esc(n.name) +
  "</span></button>";
// Single-note and batch actions use the same confirmation and revision checks.
function noteRow(n, indent = false) {
  return (
    '<div class="noteRow" draggable="true" data-fileindex="' +
    n.i +
    '" title="' +
    esc((n.folder ? n.folder + "/" : "") + n.name) +
    '">' +
    item(n, indent) +
    '<button class="moveOne" title="' +
    t("移动笔记") +
    '" data-move-index="' +
    n.i +
    '">' +
    icon("folder-input") +
    "</button>" +
    '<button class="trashOne" data-trash-index="' +
    n.i +
    '" title="' +
    t("移到回收站") +
    '" aria-label="' +
    t("移到回收站") +
    " " +
    esc(n.name) +
    '">' +
    icon("trash-2") +
    "</button></div>"
  );
}
const libraryDialog = $("#libraryDialog");
function openLibrary(recycle = false, one = null) {
  const box = libraryDialog;
  if (box.open || dialog.open) return;
  let rows = recycle ? [] : notes,
    chosen = new Set(one ? [one] : []),
    shown = [],
    busy = false;
  const heading = recycle ? t("回收站") : t("管理笔记");
  box.innerHTML =
    '<div class="row"><h2>' +
    heading +
    '</h2><button id="libClose" title="' +
    t("关闭") +
    '">' +
    icon("x") +
    "</button></div>" +
    '<div id="libBrowse"><div class="libTools"><input type="search" id="libSearch" placeholder="' +
    t("搜索笔记") +
    '">' +
    (recycle
      ? ""
      : '<select id="libGroup" aria-label="' +
        t("分类") +
        '"><option value="">' +
        t("全部分类") +
        "</option>" +
        groups
          .map((g, i) =>
            notes.some((n) => n.g === i)
              ? '<option value="' +
                i +
                '">' +
                esc(i < 6 ? t(g) : g) +
                "</option>"
              : "",
          )
          .join("") +
        "</select>") +
    '</div><div class="row"><button id="libAll"></button><small id="libCount"></small></div><div id="libList"></div></div>' +
    '<div id="libReview" hidden></div><p id="libError" role="alert"></p><div class="row"><button id="libBack">' +
    t("取消") +
    '</button><button id="libAction"></button></div>';
  let purge = null;
  if (recycle) {
    $("#libClose").insertAdjacentHTML(
      "beforebegin",
      '<button id="emptyBin">' +
        icon("trash-2") +
        t("清空回收站") +
        "</button>",
    );
    $("#libAction").insertAdjacentHTML(
      "beforebegin",
      '<button id="purgeChosen">' + t("永久删除所选") + "</button>",
    );
    $("#emptyBin").onclick = () => confirmMove("all");
    $("#purgeChosen").onclick = () => confirmMove("selected");
  }
  const list = $("#libList"),
    action = $("#libAction"),
    search = $("#libSearch"),
    all = $("#libAll"),
    group = $("#libGroup"),
    review = $("#libReview"),
    back = $("#libBack"),
    err = $("#libError");
  function setupRetention(policy) {
    const container = document.createElement("div");
    container.id = "retentionControls";
    const presets = [0, 7, 30, 90];
    const custom =
      !!policy.hours &&
      (["1", "24"].includes(policy.unit) ||
        !presets.includes(policy.hours / 24));
    container.innerHTML =
      '<div class="retentionHead">' +
      icon("timer") +
      "<b>" +
      t("自动清空") +
      "</b>" +
      '<select id="keepPreset" aria-label="' +
      t("自动清空") +
      '">' +
      presets
        .map(
          (days) =>
            '<option value="' +
            days +
            '">' +
            (days ? days + " " + t("天") : t("永不自动清空")) +
            "</option>",
        )
        .join("") +
      '<option value="custom">' +
      t("自定义") +
      "</option></select></div>" +
      '<div class="retentionCustom"><input type="number" min="1" step="1" id="keepNumber" aria-label="' +
      t("保留时间") +
      '"><select id="keepUnit" aria-label="' +
      t("单位") +
      '"><option value="24">' +
      t("天") +
      '</option><option value="1">' +
      t("小时") +
      "</option></select></div>" +
      '<div class="retentionSave"><small id="keepInfo" role="status"></small><button id="keepApply">' +
      t("保存设置") +
      "</button></div>";
    $("#libBrowse").prepend(container);
    const preset = $("#keepPreset"),
      amount = $("#keepNumber"),
      unit = $("#keepUnit"),
      apply = $("#keepApply"),
      info = $("#keepInfo");
    preset.value = custom ? "custom" : String(policy.hours / 24);
    unit.value = policy.unit === "1" || policy.hours % 24 ? "1" : "24";
    amount.value = custom ? policy.hours / Number(unit.value) : 14;
    const started = Date.now();
    const expired = (hours) =>
      hours
        ? rows.filter(
            (n) =>
              policy.now + Date.now() - started - n.removed >= hours * 3600000,
          )
        : [];
    function hours() {
      return preset.value === "custom"
        ? amount.valueAsNumber * Number(unit.value)
        : Number(preset.value) * 24;
    }
    function preview() {
      const custom = preset.value === "custom";
      amount.max = (36500 * 24) / Number(unit.value);
      container.querySelector(".retentionCustom").hidden = !custom;
      const duration = hours(),
        invalid = custom && (!amount.value || !amount.checkValidity());
      apply.hidden =
        duration === policy.hours &&
        (preset.value === "custom" ? unit.value : "preset") ===
          (policy.unit || "preset") &&
        !invalid;
      apply.disabled = busy || invalid;
      info.textContent = invalid
        ? t("请输入范围内的正整数") + " (1–" + amount.max + ")"
        : duration
          ? t("按移入时间计算，已到期 {n} 项。").replace(
              "{n}",
              expired(duration).length,
            )
          : t("仅手动删除");
    }
    for (const control of [preset, amount, unit]) control.oninput = preview;
    apply.onclick = async () => {
      const duration = hours(),
        items = expired(duration).map(({ id, version }) => ({ id, version }));
      if (busy || apply.disabled || apply.hidden) return;
      if (duration) {
        const durationText =
          preset.value === "custom"
            ? amount.value + " " + t(unit.value === "1" ? "小时" : "天")
            : preset.value + " " + t("天");
        const warning = t(
          "保留 {time} 后自动永久删除，无法恢复。现在将删除 {n} 个已到期项目。",
        )
          .replace("{time}", durationText)
          .replace("{n}", items.length);
        if (!window.confirm(warning)) return;
      }
      busy = true;
      update();
      apply.disabled = true;
      back.disabled = true;
      err.textContent = "";
      try {
        const saved = await api("retention", {
          hours: duration,
          unit: preset.value === "custom" ? unit.value : "preset",
          revision: policy.revision,
          expired: items,
          confirm: "auto-purge",
        });
        box.close();
        toast(
          saved.incomplete
            ? t("部分项目未删除，请重新检查回收站")
            : t("自动清空设置已保存"),
        );
      } catch (error) {
        err.textContent = error.message;
      } finally {
        busy = false;
        back.disabled = false;
        update();
        preview();
      }
    };
    preview();
  }
  function update() {
    if (recycle) {
      $("#emptyBin").disabled = busy || !rows.length;
      $("#purgeChosen").disabled = busy || !chosen.size;
    }
    $("#libCount").textContent =
      t("已选择") + " " + chosen.size + " / " + rows.length;
    all.textContent =
      shown.length && shown.every((n) => chosen.has(n))
        ? t("取消全选")
        : t("全选当前结果");
    all.disabled = shown.length === 0 || busy;
    action.disabled = !chosen.size || busy;
    action.className = recycle ? "primary" : "libDanger";
    action.textContent =
      (recycle ? t("恢复笔记") : t("移到回收站")) + " (" + chosen.size + ")";
  }
  function filterList() {
    const query = search.value.toLowerCase().trim();
    shown = rows.filter(
      (n) =>
        (!group || group.value === "" || +group.value === n.g) &&
        n.name.toLowerCase().includes(query),
    );
    list.innerHTML =
      shown
        .map(
          (n, i) =>
            '<label class="libCheck"><input type="checkbox" data-row="' +
            i +
            '" ' +
            (chosen.has(n) ? "checked" : "") +
            "><span>" +
            (n.kind === "folder" ? icon("folder") + " " : "") +
            esc((n.folder ? n.folder + "/" : "") + n.name) +
            "</span><small>" +
            esc(
              recycle
                ? new Date(n.removed).toLocaleString(locale)
                : n.g < 6
                  ? t(groups[n.g])
                  : groups[n.g],
            ) +
            "</small></label>",
        )
        .join("") ||
      '<p class="muted">' +
        (rows.length
          ? t("没有匹配的笔记")
          : recycle
            ? t("回收站为空")
            : t("暂无笔记")) +
        "</p>";
    update();
  }
  function confirmMove(scope = null) {
    const targets = scope === "all" ? rows : [...chosen];
    if (busy || !targets.length) return;
    purge = scope
      ? { scope, items: targets.map(({ id, version }) => ({ id, version })) }
      : null;
    if (recycle) {
      $("#emptyBin").hidden = true;
      $("#purgeChosen").hidden = true;
    }
    const names = new Set(targets.map((n) => n.name));
    const refs = notes.filter(
      (n) => !names.has(n.name) && n.links.some((name) => names.has(name)),
    );
    $("#libBrowse").hidden = true;
    review.hidden = false;
    box.querySelector("h2").textContent = purge
      ? t(scope === "all" ? "清空回收站" : "永久删除所选")
      : recycle
        ? t("恢复笔记")
        : t("移到回收站");
    review.innerHTML =
      '<div class="libNames">' +
      targets
        .map(
          (n) =>
            "<div>" +
            icon(n.kind === "folder" ? "folder" : "file-text") +
            "<span>" +
            esc((n.folder ? n.folder + "/" : "") + n.name) +
            "</span></div>",
        )
        .join("") +
      "</div>" +
      "<p>" +
      t(
        purge
          ? "删除后无法恢复，文件夹内的所有内容也将被删除。"
          : recycle
            ? "同名笔记将自动加编号，不覆盖现有文件。"
            : "可从回收站恢复。附件和其他笔记不会删除。",
      ) +
      "</p>" +
      (!recycle && refs.length
        ? '<div class="libRefs"><b>' +
          t("以下笔记的引用会暂时失效") +
          " (" +
          refs.length +
          ")</b><div>" +
          refs.map((n) => esc(n.name)).join(" · ") +
          "</div></div>"
        : "");
    if (purge) {
      review.insertAdjacentHTML(
        "afterbegin",
        '<div class="purgeWarning">' +
          icon("triangle-alert") +
          esc(
            t(
              scope === "all"
                ? "将永久删除回收站全部 {n} 项"
                : "将永久删除所选 {n} 项",
            ).replace("{n}", targets.length),
          ) +
          "</div>",
      );
      action.disabled = false;
      action.className = "libDanger";
      action.textContent = t("确认永久删除");
    }
    back.textContent = one || purge ? t("取消") : t("后退");
    icons();
    back.focus();
  }
  function close() {
    if (!busy) box.close();
  }
  $("#libClose").onclick = close;
  box.oncancel = (e) => {
    if (busy) e.preventDefault();
  };
  back.onclick = () => {
    if (one || review.hidden) return close();
    purge = null;
    if (recycle) {
      $("#emptyBin").hidden = false;
      $("#purgeChosen").hidden = false;
    }
    review.hidden = true;
    $("#libBrowse").hidden = false;
    err.textContent = "";
    back.textContent = t("取消");
    box.querySelector("h2").textContent = heading;
    update();
  };
  search.oninput = filterList;
  if (group) group.onchange = filterList;
  list.onchange = (e) => {
    const n = shown[Number(e.target.dataset.row)];
    if (e.target.checked) chosen.add(n);
    else chosen.delete(n);
    update();
  };
  all.onclick = () => {
    const clear = shown.every((n) => chosen.has(n));
    for (const n of shown)
      if (clear) chosen.delete(n);
      else chosen.add(n);
    filterList();
  };
  action.onclick = async () => {
    if (busy || (!chosen.size && !purge)) return;
    if (review.hidden) {
      confirmMove();
      return;
    }
    busy = true;
    back.disabled = action.disabled = true;
    try {
      if (purge) {
        const result = await api("trash/purge", {
          ...purge,
          confirm: "permanent",
        });
        box.close();
        toast(
          result.incomplete
            ? t("部分项目未删除，请重新检查回收站")
            : t("已永久删除") + " · " + result.count,
        );
        return;
      }
      const result = recycle
        ? await api("restore", { ids: [...chosen].map((n) => n.id) })
        : await api("trash", {
            items: [...chosen].map(({ name, rev, folder }) => ({
              name,
              rev,
              folder,
            })),
          });
      const next = recycle ? result.restored[0] : cur?.name;
      if (!recycle) {
        for (const n of chosen) stars.delete(n.name);
        localStorage.savedNotes = JSON.stringify([...stars]);
      }
      filter = -1;
      ai = false;
      opened = new Set([0]);
      $("#search").value = "";
      if (!recycle && chosen.has(cur)) $("#reader").scrollTop = 0;
      await load(next);
      localStorage.recent = JSON.stringify(history);
      if (cur) localStorage.lastNote = cur.name;
      else localStorage.removeItem("lastNote");
      box.close();
      toast(
        (recycle ? t("已恢复") : t("已移到回收站")) +
          " · " +
          (chosen.size === 1
            ? recycle
              ? result.restored[0]
              : one?.name || [...chosen][0].name
            : chosen.size),
      );
    } catch (e) {
      err.textContent = e.message;
      busy = false;
      back.disabled = false;
      action.disabled = false;
    }
  };
  filterList();
  icons();
  box.showModal();
  if (one) confirmMove();
  else search.focus();
  if (recycle) {
    Promise.all([api("trash"), api("retention")])
      .then(([data, policy]) => {
        if (box.open && list.isConnected) {
          rows = data;
          filterList();
          setupRetention(policy);
        }
      })
      .catch((e) => {
        err.textContent = e.message;
      });
  }
}
$("#tree").addEventListener("click", (e) => {
  const b = e.target.closest("[data-trash-index],#manageNotes,#recycleNotes");
  if (!b) return;
  const n = notes[b.dataset.trashIndex];
  openLibrary(b.id === "recycleNotes", n);
});
$("#tree").addEventListener("contextmenu", (e) => {
  const row = e.target.closest(".noteRow [data-n]");
  if (row) {
    e.preventDefault();
    openLibrary(false, notes[row.dataset.n]);
  }
});
function tree() {
  const term = $("#search").value.toLowerCase().trim();
  $("#nav").innerHTML =
    '<button id="daily">' +
    icon("calendar-days") +
    t("每日笔记") +
    '</button><button id="global" class="' +
    (full ? "on" : "") +
    '">' +
    icon("waypoints") +
    t("知识图谱") +
    '</button><button id="agent">' +
    icon("sparkles") +
    t("知识助手") +
    "</button>";
  $("#global").onclick = () => showGraph(0);
  $("#agent").onclick = summonAI;
  $("#daily").onclick = daily;
  $("#tree").innerHTML = term
    ? "<h4>" +
      t("搜索结果") +
      "</h4>" +
      (notes
        .filter((n) => (n.name + n.body).toLowerCase().includes(term))
        .map((n) => noteRow(n))
        .join("") || t("没有匹配的笔记"))
    : ([...stars].some(byName)
        ? "<h4>" +
          t("收藏") +
          "</h4>" +
          [...stars]
            .map(byName)
            .filter(Boolean)
            .map((n) => noteRow(n))
            .join("")
        : "") +
      folders.header() +
      (folders.isTags()
        ? groups
            .map((g, i) => {
              const ns = notes
                .filter((n) => n.g === i)
                .sort((a, b) =>
                  a.name === "个人知识管理"
                    ? -1
                    : b.name === "个人知识管理"
                      ? 1
                      : 0,
                );
              return !ns.length
                ? ""
                : '<button data-folder="' +
                    i +
                    '">' +
                    icon(opened.has(i) ? "chevron-down" : "chevron-right") +
                    '<span style="color:' +
                    "var(--sub)" +
                    ';display:flex">' +
                    icon(opened.has(i) ? "folder-open" : "folder") +
                    '</span><span class="folder-name">' +
                    esc(i < 6 ? t(g) : g) +
                    "</span>" +
                    "<small>" +
                    ns.length +
                    "</small></button>" +
                    (opened.has(i)
                      ? ns.map((n) => noteRow(n, true)).join("")
                      : "");
            })
            .join("")
        : folders.html()) +
      (history.length ? "<h4>" + t("最近打开") + "</h4>" : "") +
      [...new Set([...history])]
        .map(byName)
        .filter(Boolean)
        .slice(0, 4)
        .map((n) => noteRow(n))
        .join("");
  icons();
}
// Use the visible edges as the source of truth in all three graph views.
function highlightLinks(svg, id) {
  const key = id ?? "";
  if ((svg.dataset.hover ?? "") === key) return;
  if (key) svg.dataset.hover = key;
  else delete svg.dataset.hover;
  const neighbors = new Set();
  for (const edge of svg.querySelectorAll("line[data-from]")) {
    const { from, to } = edge.dataset;
    const hit = from === key || to === key;
    edge.classList.toggle("connected", hit);
    if (hit) neighbors.add(from === key ? to : from);
  }
  for (const node of svg.querySelectorAll("g[data-n]")) {
    node.classList.toggle("origin", node.dataset.n === key);
    node.classList.toggle("connected", neighbors.has(node.dataset.n));
  }
}
function trackGraphHover(event) {
  if (event.pointerType === "touch" || drag) return;
  const svg = event.target.closest("#graph,svg.mini");
  if (!svg) return;
  const node = event.target.closest("g[data-n]");
  highlightLinks(svg, node?.dataset.n);
}
for (const root of [graph, detail]) {
  root.addEventListener("pointerover", trackGraphHover);
  root.addEventListener("pointerout", (event) => {
    const svg = event.target.closest("#graph,svg.mini");
    if (svg && !drag && !svg.contains(event.relatedTarget)) highlightLinks(svg);
  });
}
function draw() {
  if (drag?.svg === graph) finishDrag(null, true);
  activeSprings.get(graph)?.stop();
  if (!full) return;
  studio.watch(null);
  if (mode === 2) return;
  if (!notes.length) {
    graph.innerHTML = "";
    $("#stats").textContent = t("新建或导入 Markdown 笔记开始");
    return;
  }
  const W = canvas.clientWidth,
    H = canvas.clientHeight,
    w = W * 0.94,
    h = (H - 100) * 0.97;
  const near = related(cur),
    ns = mode
      ? [cur, ...near]
      : notes.filter((n) => filter < 0 || n.g === filter);
  let edges = "",
    nodes = "",
    count = 0;
  ns.forEach((n, i) => {
    const a = ((i - 1) * Math.PI * 2) / near.length;
    n.px = mode ? (i ? Math.cos(a) * w * 0.36 : 0) : ((n.x - 50) * w) / 100;
    n.py = mode ? (i ? Math.sin(a) * h * 0.37 : 0) : ((n.y - 50) * h) / 100;
  });
  for (const n of ns) {
    let degree = 0;
    for (const m of ns) {
      if (m === n || !(m.links.includes(n.name) || n.links.includes(m.name)))
        continue;
      degree++;
      if (m.i < n.i) continue;
      count++;
      const fromMap =
        n.mapRefs.some((r) => r.name === m.name) ||
        m.mapRefs.some((r) => r.name === n.name);
      edges +=
        `<line data-from="${n.i}" data-to="${m.i}" ${fromMap ? 'class="mapEdge"' : ""} x1="` +
        n.px +
        '" y1="' +
        n.py +
        '" x2="' +
        m.px +
        '" y2="' +
        m.py +
        '" stroke="var(--edge)" stroke-width="1.1" opacity=".53"/>';
    }
    const active = n === cur,
      r = active ? 16 : Math.min(13, 5 + degree * 1.25),
      c = groupColor(n.g),
      size = active ? 16 : W < 690 ? 11 : 13;
    nodes +=
      '<g data-n="' +
      n.i +
      '" transform="translate(' +
      n.px +
      " " +
      n.py +
      ')"><title>' +
      esc(n.name) +
      "</title>" +
      '<circle r="' +
      r +
      '" fill="' +
      c +
      '" stroke="' +
      c +
      '" stroke-width="1.5"/><text text-anchor="middle" y="' +
      (r + size + 7) +
      '" font-size="' +
      size +
      '" ' +
      (active ? 'style="font-weight:600"' : "") +
      ">" +
      esc(n.name.length > 12 ? n.name.slice(0, 11) + "…" : n.name) +
      "</text></g>";
  }
  delete graph.dataset.hover;
  graph.innerHTML =
    '<g transform="translate(' +
    (W / 2 + dx) +
    " " +
    (H / 2 - 10 + dy) +
    ") scale(" +
    scale +
    ')">' +
    edges +
    nodes +
    "</g>";

  studio.watch(graph);
  $("#stats").innerHTML =
    "<b>" +
    ns.length +
    "</b> " +
    t("个节点") +
    "　·　<b>" +
    count +
    "</b> " +
    t("条连接");
  $("#zoom button:nth-child(2)").textContent = Math.round(scale * 100) + "%";
}
function reset() {
  dx = dy = 0;
  scale = 1;
  draw();
}
function zoom(v) {
  if (drag) return;
  scale = Math.max(0.3, Math.min(4, scale * v));
  moveViewport();
}
$("#zoom").onclick = (e) => {
  let i = [...$("#zoom").children].indexOf(e.target.closest("button"));
  if (i === 0 || i === 2) zoom(i ? 1.2 : 1 / 1.2);
  else reset();
};
$("#focus").onclick = () => {
  if (!cur) return;
  filter = -1;
  render();
  dx = -cur.px * scale;
  dy = -cur.py * scale;
  draw();
};
graph.onwheel = (e) => {
  e.preventDefault();
  zoom(e.deltaY > 0 ? 0.9 : 1 / 0.9);
};
// Displacements are relative to the original layout; a drag never edits a note.
const reducedGraphMotion = matchMedia("(prefers-reduced-motion: reduce)");
const activeSprings = new Map();
let drag = null;

function createSprings(svg) {
  const layer = svg === graph ? svg.firstElementChild : svg;
  const bodies = new Map();
  for (const el of svg.querySelectorAll("g[data-n]")) {
    const { e: ox, f: oy } = el.transform.baseVal.getItem(0).matrix;
    bodies.set(el.dataset.n, {
      el,
      ox,
      oy,
      r: el.querySelector("circle").r.baseVal.value,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      ax: 0,
      ay: 0,
      degree: 0,
    });
  }
  const links = Array.from(svg.querySelectorAll("line[data-from]"), (line) => {
    const a = bodies.get(line.dataset.from);
    const b = bodies.get(line.dataset.to);
    a.degree++;
    b.degree++;
    return { line, a, b };
  });
  const nodes = [...bodies.values()];
  let pinned = null,
    frame = 0,
    lastTime = 0;
  function writePositions() {
    for (const p of nodes) {
      if (p.lastX === p.x && p.lastY === p.y) continue;
      p.el.setAttribute("transform", `translate(${p.ox + p.x} ${p.oy + p.y})`);
      p.lastX = p.x;
      p.lastY = p.y;
    }
    for (const { line, a, b } of links) {
      line.setAttribute("x1", a.ox + a.x);
      line.setAttribute("y1", a.oy + a.y);
      line.setAttribute("x2", b.ox + b.x);
      line.setAttribute("y2", b.oy + b.y);
    }
  }
  function step(dt) {
    const damping = reducedGraphMotion.matches ? 31 : 15;
    for (const p of nodes) {
      p.ax = 0;
      p.ay = 0;
    }
    // A spring along each visible reference transfers motion in either direction.
    // Normalizing by degree keeps a hub from overwhelming its neighbors.
    for (const { a, b } of links) {
      const k = pinned === a || pinned === b ? 135 : 52;
      const x = (b.x - a.x) * k,
        y = (b.y - a.y) * k;
      a.ax += x;
      a.ay += y;
      b.ax -= x;
      b.ay -= y;
    }
    // Short-range repulsion. Only inspect points in adjacent spatial cells.
    const cells = new Map();
    for (const p of nodes) {
      const x = p.ox + p.x,
        y = p.oy + p.y;
      const ix = Math.floor(x / 48),
        iy = Math.floor(y / 48);
      for (let cx = ix - 1; cx <= ix + 1; cx++)
        for (let cy = iy - 1; cy <= iy + 1; cy++) {
          const near = cells.get(cx + "," + cy);
          if (!near) continue;
          for (const q of near) {
            const rx = x - q.ox - q.x,
              ry = y - q.oy - q.y;
            const d = Math.hypot(rx, ry);
            const gap = Math.min(
              p.r + q.r + (svg === graph ? 14 : 6),
              Math.hypot(p.ox - q.ox, p.oy - q.oy),
            );
            if (d >= gap) continue;
            const push = (gap - d) * 540;
            const fx = push * (d > 0.001 ? rx / d : 1),
              fy = push * (d > 0.001 ? ry / d : 0);
            p.ax += fx;
            p.ay += fy;
            q.ax -= fx;
            q.ay -= fy;
          }
        }
      const key = ix + "," + iy;
      if (!cells.has(key)) cells.set(key, []);
      cells.get(key).push(p);
    }
    for (const p of nodes) {
      if (p === pinned) continue;
      const mass = Math.sqrt(Math.max(1, p.degree));
      const decay = Math.exp(-damping * dt);
      p.ax = p.ax / mass - 68 * p.x;
      p.ay = p.ay / mass - 68 * p.y;
      p.vx = (p.vx + p.ax * dt) * decay;
      p.vy = (p.vy + p.ay * dt) * decay;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    activeSprings.delete(svg);
    svg.classList.remove("pulling");
  }
  function tick(now) {
    frame = 0;
    if (!svg.isConnected || !nodes[0].el.isConnected || !svg.clientWidth) {
      stop();
      return;
    }
    // Small integration steps give comparable motion on 60 Hz and 144 Hz displays.
    // A pointer event may run later than the current frame timestamp.
    // Wait for positive elapsed time instead of declaring an untouched spring at rest.
    if (now <= lastTime) {
      frame = requestAnimationFrame(tick);
      return;
    }
    let remaining = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    while (remaining > 0) {
      const dt = Math.min(remaining, 1 / 120);
      step(dt);
      remaining -= dt;
    }
    const moving = nodes.some(
      (p) =>
        p !== pinned &&
        (Math.hypot(p.vx, p.vy) > 0.25 || Math.hypot(p.ax, p.ay) > 5),
    );
    if (
      !pinned &&
      !nodes.some(
        (p) => Math.hypot(p.x, p.y) > 0.09 || Math.hypot(p.vx, p.vy) > 1,
      )
    ) {
      for (const p of nodes) p.x = p.y = p.vx = p.vy = 0;
      writePositions();
      stop();
      return;
    }
    writePositions();
    if (!pinned || moving) frame = requestAnimationFrame(tick);
  }
  function wake() {
    if (!frame) {
      lastTime = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  const system = {
    layer,
    bodies,
    stop,
    hold(p) {
      pinned = p;
      p.vx = p.vy = 0;
      svg.classList.add("pulling");
      p.el.parentNode.append(p.el);
    },
    move(x, y) {
      pinned.x = x;
      pinned.y = y;
      writePositions();
      wake();
    },
    release() {
      pinned = null;
      svg.classList.remove("pulling");
      wake();
    },
  };
  activeSprings.set(svg, system);
  return system;
}
function moveViewport() {
  if (full && graph.firstElementChild) {
    graph.firstElementChild.setAttribute(
      "transform",
      `translate(${canvas.clientWidth / 2 + dx} ${canvas.clientHeight / 2 - 10 + dy}) scale(${scale})`,
    );
    $("#zoom button:nth-child(2)").textContent = Math.round(scale * 100) + "%";
  }
}
function startDrag(event) {
  if (drag || !event.isPrimary || event.button !== 0) return;
  const svg = event.target.closest("#graph,svg.mini");
  if (!svg) return;
  const id = event.target.closest("g[data-n]")?.dataset.n;
  if (id == null && svg !== graph) return;
  const start = {
    svg,
    id,
    pointer: event.pointerId,
    x: event.clientX,
    y: event.clientY,
    dx,
    dy,
    moved: false,
  };
  if (id != null) {
    const system = activeSprings.get(svg) || createSprings(svg);
    const p = system.bodies.get(id);
    const matrix = system.layer.getScreenCTM();
    start.system = system;
    start.offsetX = p.x;
    start.offsetY = p.y;
    start.unitX = matrix.a;
    start.unitY = matrix.d;
    system.hold(p);
    highlightLinks(svg, id);
  } else highlightLinks(svg);
  drag = start;
  svg.setPointerCapture(event.pointerId);
}
function moveDrag(event) {
  if (!drag) {
    if (event.currentTarget === graph) trackGraphHover(event);
    return;
  }
  if (event.pointerId !== drag.pointer) return;
  const x = event.clientX - drag.x,
    y = event.clientY - drag.y;
  if (!drag.moved && Math.hypot(x, y) < 4) return;
  drag.moved = true;
  if (drag.system) {
    drag.system.move(
      drag.offsetX + x / drag.unitX,
      drag.offsetY + y / drag.unitY,
    );
  } else {
    dx = drag.dx + x;
    dy = drag.dy + y;
    moveViewport();
  }
}
function finishDrag(event, cancelled = false) {
  if (!drag || (event && event.pointerId !== drag.pointer)) return;
  const active = drag;
  drag = null;
  active.system?.release();
  if (active.svg.hasPointerCapture(active.pointer))
    active.svg.releasePointerCapture(active.pointer);
  if (!cancelled && !active.moved && active.id != null) {
    const target = notes[active.id];
    if (active.svg !== graph || cur === target || innerWidth <= 1080)
      select(target);
    else {
      if (cur) trail.push(cur.name);
      future = [];
      cur = target;
      ai = false;
      output = "";
      opened.add(cur.g);
      document.body.classList.remove("hideRight");
      render();
      detail.scrollTop = 0;
    }
  }
  const hit =
    cancelled || event.pointerType === "touch"
      ? null
      : document.elementFromPoint(event.clientX, event.clientY);
  highlightLinks(
    active.svg,
    hit && active.svg.contains(hit)
      ? hit.closest("g[data-n]")?.dataset.n
      : null,
  );
}
for (const root of [graph, detail]) {
  root.addEventListener("pointerdown", startDrag);
  root.addEventListener("pointermove", moveDrag);
  root.addEventListener("pointerup", (e) => finishDrag(e));
  root.addEventListener("pointercancel", (e) => finishDrag(e, true));
  root.addEventListener("lostpointercapture", (e) => finishDrag(e, true));
}
window.addEventListener("blur", () => finishDrag(null, true));
new ResizeObserver(draw).observe(canvas);
function markdown(text) {
  const el = document.createElement("article");
  el.innerHTML = DOMPurify.sanitize(
    marked.parse(text, { renderer: studio.renderer() }),
    {
      ALLOWED_TAGS: [
        "p",
        "em",
        "strong",
        "h1",
        "h2",
        "h3",
        "h4",
        "ul",
        "ol",
        "li",
        "blockquote",
        "input",
        "pre",
        "code",
        "hr",
        "br",
        "del",
        "table",
        "tr",
        "th",
        "td",
        "thead",
        "tbody",
        "a",
      ],
      ALLOWED_ATTR: ["href", "checked", "type", "disabled", "data-mm"],
      ALLOW_DATA_ATTR: false,
    },
  );
  for (const box of el.querySelectorAll("input")) {
    if (box.type !== "checkbox" || !box.disabled) box.remove();
  }
  for (const a of el.querySelectorAll("a")) {
    if (studio.isMedia(a.getAttribute("href"))) continue;
    if (!/^https?:\/\//i.test(a.getAttribute("href")))
      a.removeAttribute("href");
    a.target = "_blank";
    a.rel = "noopener noreferrer";
  }
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT),
    texts = [];
  while (walker.nextNode()) texts.push(walker.currentNode);
  for (const node of texts) {
    if (node.parentElement.closest("pre,code,a")) continue;
    const parts = node.data.split(/\[\[([^\]\n]+)\]\]/g);
    node.replaceWith(
      ...parts.map((p, i) => {
        if (!(i % 2)) return p;
        const [name, alias] = p.split("|"),
          n = byName(name.split("#")[0].trim()),
          a = document.createElement("a");
        a.textContent = alias || name;
        if (n) a.dataset.n = n.i;
        else {
          a.dataset.new = name.split("#")[0];
          a.textContent += " ?";
        }
        return a;
      }),
    );
  }
  studio.embeds(el);
  return el.outerHTML;
}
function render() {
  if (drag) finishDrag(null, true);
  for (const system of activeSprings.values()) system.stop();
  document.body.classList.toggle("full", full);
  document.body.classList.toggle("inTimeline", full && mode === 2);
  if (full && mode === 2) studio.timeline();
  else if ($("#timeline").firstChild) $("#timeline").replaceChildren();
  document.body.classList.toggle("asking", ai);
  $("#prev").disabled = !trail.length && !full;
  $("#next").disabled = !future.length || full;
  $("#star").disabled = !cur;
  $("#star").classList.toggle("saved", stars.has(cur?.name));
  $("#star").setAttribute("aria-pressed", String(stars.has(cur?.name)));
  $("#crumb").innerHTML = full
    ? '<button id="return">' +
      icon("book-open") +
      esc(cur?.name || t("笔记")) +
      "</button> / " +
      t("知识图谱")
    : "";
  if (full)
    $("#return").onclick = () => {
      full = false;
      render();
    };
  if (!full) readPage();

  tree();
  $("#legend").innerHTML = groups
    .map((g, i) =>
      notes.some((n) => n.g === i)
        ? '<button data-filter="' +
          i +
          '" style="opacity:' +
          (filter === -1 || filter === i ? 1 : 0.4) +
          '">' +
          dot(i) +
          esc(i < 6 ? t(g) : g) +
          "</button>"
        : "",
    )
    .join("");
  [...$("#mode").children].forEach((b, i) =>
    b.classList.toggle("on", i === mode),
  );
  $("#mode").classList.toggle("second", mode === 1);
  $("#mode").classList.toggle("third", mode === 2);
  $("#mode")
    .querySelectorAll("button")
    .forEach((b, i) => b.setAttribute("aria-pressed", String(i === mode)));
  $("#noteTab").setAttribute("aria-pressed", String(!ai));
  $("#aiTab").setAttribute("aria-pressed", String(ai));
  $("#noteTab").className = ai ? "" : "active";
  $("#aiTab").className = ai ? "active" : "";

  if (ai)
    detail.innerHTML =
      "<h2>" +
      t("知识助手") +
      "</h2><small>" +
      t("当前笔记") +
      " · " +
      esc(cur?.name || t("无")) +
      "</small><hr>" +
      (output ? '<div class="aiResult">' + output + '</div><hr>' : "") +
      [
        ["scan-text", t("提取当前笔记要点")],
        ["git-fork", t("推荐关联笔记")],
        ["scan-search", t("检查全库断链与孤点")],
        ["notebook-pen", t("汇编关联笔记草稿")],
      ]
        .map(
          ([i, t], j) =>
            '<button class="wide" data-task="' +
            j +
            '">' +
            icon(i) +
            t +
            "</button>",
        )
        .join("") +
      (output ? "" :
        '<hr><p class="muted">' +
          t("输入主题查找原文，或选择上方任务。链接建议经确认后才会写入。") +
          "</p>");
  else if (cur) inspect();
  else detail.textContent = t("暂无笔记");
  copilot.bar();
  if (!full) studio.watch(detail.querySelector("svg.mini"));
  icons();
  draw();
}
function summonAI() {
  assistant();
  $("#ask textarea").focus();
}
function assistant() {
  ai = true;
  document.body.classList.remove("hideRight");
  if (innerWidth <= 710) document.body.classList.add("hideLeft");
  render();
}
function task(i) {
  if (!cur) return;
  if (i === 3) {
    const sources = [cur, ...related(cur)].slice(0, 7);
    const draft = sources
      .map(
        (n) =>
          "## [[" +
          n.name +
          "]]\n\n" +
          (n.body
            .split("\n")
            .find((l) => l.trim() && !/^[#>\x60]/.test(l.trim())) ||
            t("待补充")),
      )
      .join("\n\n");
    editor(null, cur.name + " · " + t("主题摘录"), draft);
    return;
  }
  if (i === 0)
    output =
      "<h3>" +
      t("原文摘录") +
      "</h3>" +
      markdown(
        cur.body
          .split("\n")
          .filter((l) => l.trim() && !l.startsWith("#"))
          .slice(0, 5)
          .join("\n\n"),
      ) +
      item(cur);
  if (i === 1) {
    const candidates = notes
      .filter((n) => n !== cur && !cur.links.includes(n.name))
      .map((n) => {
        const tags = n.tags.filter((t) => cur.tags.includes(t));
        const common = related(cur).filter((m) => related(n).includes(m));
        return {
          n,
          score:
            tags.length * 2 +
            common.length +
            (n.links.includes(cur.name) ? 3 : 0),
          why: [
            n.links.includes(cur.name) ? t("已引用当前页") : "",
            ...tags.map((t) => "#" + t),
            ...common.slice(0, 2).map((m) => t("共同关联") + " " + m.name),
          ]
            .filter(Boolean)
            .join(" · "),
        };
      })
      .filter((x) => x.score)
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);
    output =
      "<h3>" +
      t("建议添加链接") +
      "</h3>" +
      (candidates
        .map(
          ({ n, why }) =>
            item(n) +
            "<small>" +
            esc(why) +
            '</small><button data-add="' +
            n.i +
            '">' +
            icon("plus") +
            t("预览补链") +
            "</button>",
        )
        .join("") || t("暂未找到有依据的关联。"));
  }
  if (i === 2) {
    const broken = notes.flatMap((n) =>
      n.links
        .filter((t) => !byName(t))
        .map(
          (missing) =>
            item(n) + "<small>" + t("缺少") + " " + esc(missing) + "</small>",
        ),
    );
    const single = notes.filter((n) => !related(n).length);
    output =
      "<h3>" +
      t("断链") +
      " · " +
      broken.length +
      "</h3>" +
      broken.join("") +
      "<h3>" +
      t("孤立笔记") +
      " · " +
      single.length +
      "</h3>" +
      single.map((n) => item(n)).join("");
  }
  render();
}
$("#ask").onsubmit = async (e) => {
  e.preventDefault();
  const field = $("#ask textarea"),
    q = field.value.trim();
  if (!q || copilot.busy()) return;
  field.value = "";
  const words = [
    ...new Intl.Segmenter(locale, { granularity: "word" }).segment(q),
  ]
    .filter((x) => x.isWordLike)
    .map((x) => x.segment.toLowerCase())
    .filter(
      (x) =>
        !["的", "是", "和", "什么", "如何", "我", "有", "哪些"].includes(x),
    );
  const hits = notes
    .map((n) => ({
      n,
      s: words.reduce(
        (s, t) =>
          s +
          (n.name.toLowerCase().includes(t) ? 5 : 0) +
          (n.body.toLowerCase().includes(t) ? 1 : 0),
        0,
      ),
    }))
    .filter((x) => x.s)
    .sort((a, b) => b.s - a.s)
    .slice(0, 5)
    .map((x) => x.n);
  const sources = hits
    .map(
      (n) =>
        item(n) +
        "<small>" +
        esc(
          (
            n.body
              .split("\n")
              .find(
                (l) =>
                  !l.startsWith("#") &&
                  words.some((w) => l.toLowerCase().includes(w)),
              ) || n.body.replace(/^#.*\n/, "").trim()
          ).slice(0, 140),
        ) +
        "</small>",
    )
    .join("");
  await copilot.ask(q, hits, sources);
};
function modal(title, body, action, handler) {
  dialog.classList.remove("editing");
  dialog.innerHTML =
    '<div class="row"><h2>' +
    title +
    '</h2><button id="cancel">' +
    icon("x") +
    "</button></div>" +
    body +
    '<div class="row"><small id="error"></small><button class="primary" id="ok">' +
    action +
    "</button></div>";
  $("#cancel").setAttribute("aria-label", t("关闭"));
  $("#cancel").onclick = () => dialog.close();
  $("#ok").onclick = async () => {
    try {
      await handler();
      dialog.close();
    } catch (e) {
      $("#error").textContent = e.message;
    }
  };
  icons();
  dialog.showModal();
}
function editor(
  n,
  name = "",
  addition = "",
  destination = n?.folder ?? folders.selected(),
) {
  modal(
    n ? t("编辑笔记") : t("新建笔记"),
    '<input placeholder="' +
      t("笔记标题") +
      '" ' +
      (n ? "readonly" : "") +
      '><textarea placeholder="' +
      t("用 #知识管理 分类，用 [[标题]] 连接其他笔记…") +
      '"></textarea>',
    t("保存") + "  Ctrl S",
    async () => {
      const name = $("dialog input").value.trim(),
        body = $("dialog textarea").value;
      await api("save", {
        name,
        body,
        folder: n?.folder ?? $("#editorFolder")?.value ?? destination,
        rev: n?.rev,
      });
      localStorage.removeItem("draft-" + (n?.name || "new"));
      filter = -1;
      mode = 0;
      reset();
      $("#search").value = "";
      await load(name);
      select(cur);
      toast(t("已保存到本地"));
    },
  );
  $("dialog input").value = n?.name || name;
  $("dialog textarea").value = (n?.body || "") + addition;
  enhanceEditor();
  if (folders.has())
    $("dialog input").insertAdjacentHTML(
      "afterend",
      '<div id="editorPath">' +
        icon("folder") +
        (n
          ? "<span>" + esc(n.folder || t("根目录")) + "</span>"
          : '<select id="editorFolder">' +
            folders.options(destination) +
            "</select>") +
        "</div>",
    );
  if (n) $("dialog textarea").focus();
  if (addition && n)
    $("dialog textarea").scrollTop = $("dialog textarea").scrollHeight;
}
function sceneSwitch(key, label) {
  return '<div class="sceneSwitch"><b>' + label + '</b>' +
    '<div class="choose" role="group" aria-label="' + label + '" data-lock="' + key + '">' +
    '<button data-follow="live"' + (key === "fixedMinute" ? ' id="realTime"' : '') + '>' +
    icon("refresh-cw") + '跟随实时</button>' +
    '<button data-follow="manual">' + icon("lock-keyhole") + '手动锁定</button></div></div>';
}
function setSceneChoice(draft, key, value) {
  draft[key] = value;
  if (value !== null) {
    draft.showCover = true;
    draft.landscapeMode = "always";
  }
}
function openSettings(initialPage = "themes") {
  const previousLocale = locale;
  const draft = { ...prefs, stylePrefs: { ...prefs.stylePrefs } };
  liveAppearance = draft;
  let accepted = false;
  const choices = (key, items) =>
    '<div class="choose ' +
    key +
    '">' +
    items
      .map(
        ([val, desc, symbol]) =>
          '<button data-pref="' +
          key +
          '" data-value="' +
          val +
          '" aria-pressed="false">' +
          (symbol ? icon(symbol) : "") +
          desc +
          "</button>",
      )
      .join("") +
    "</div>";
  const slider = (id, name, min, max, unit) =>
    '<div class="adjust"><span>' +
    name +
    '</span><input type="range" id="' +
    id +
    '" aria-label="' +
    name +
    '" min="' +
    min +
    '" max="' +
    max +
    '"><output for="' +
    id +
    '"></output></div>';
  modal(
    "外观与设置",
    '<div class="sample" aria-hidden="true">' +
      mountain
        .replaceAll("sky", "sampleSky")
        .replaceAll("sunGlow", "sampleSun")
        .replaceAll("paper", "samplePaper") +
      '<div class="sampleBar">' +
      icon("sparkles") +
      " SparkLink</div></div>" +
      '<div class="prefRow"><b>界面颜色</b><div id="tones">' +
      palettes
        .map(
          ([id, name, color]) =>
            '<button data-pref="tone" data-value="' +
            id +
            '" aria-label="' +
            name +
            '" title="' +
            name +
            '" style="--swatch:' +
            color +
            '"><span>' +
            icon("check") +
            "</span>" +
            name +
            "</button>",
        )
        .join("") +
      "</div></div>" +
      '<div class="prefRow"><b>玻璃样式</b>' +
      choices("glass", [
        ["clear", "通透"],
        ["frost", "磨砂"],
        ["solid", "实色"],
      ]) +
      "</div>" +
      '<div id="fineTune">' +
      slider("transparency", "透明度", 0, 100, "%") +
      slider("blur", "背景模糊", 0, 48, "px") +
      '<div class="adjust"><span>动态高光</span><button role="switch" aria-label="动态高光" id="reflection"></button></div></div>' +
      copilot.panel,
    "保存",
    async () => {
      stopSweep();
      await connection.save();
      remember();
      localStorage.cover = draft.showCover ? "on" : "off";
      storeAppearance(draft);
      climate.activate(draft.weatherPlace);
      localStorage.sparkLanguage = locale;
      accepted = true;
      render();
    },
  );
  dialog.classList.add("appearance");
  $("#cancel").insertAdjacentHTML(
    "beforebegin",
    '<div class="languageControl">' +
      icon("globe") +
      '<select id="language" aria-label="语言" title="语言">' +
      Object.entries(locales)
        .map(
          ([code, label]) =>
            '<option lang="' +
            code +
            '" value="' +
            code +
            '">' +
            label +
            "</option>",
        )
        .join("") +
      "</select></div>",
  );
  $("#language").value = locale;
  const connection = copilot.settings();
  $("#error").insertAdjacentHTML(
    "beforebegin",
    '<button id="resetAppearance">恢复默认</button>',
  );

  const nav = document.createElement("div");
  nav.className = "settingsNav";
  nav.innerHTML =
    '<button data-page="themes">界面风格</button><button data-page="rhythm">昼夜</button><button data-page="landscape">风景</button><button data-page="weather">天气</button><button data-page="materials">颜色与玻璃</button><button data-page="motion">图谱</button><button data-page="assistant">知识助手</button>';
  const wrapper = document.createElement("div");
  wrapper.className = "settingsBody";
  const gallery = document.createElement("div");
  gallery.className = "themeGrid";
  gallery.innerHTML = styles
    .map(
      ([id, label, paper, accent, , , font, motif]) =>
        '<button class="themeCard" data-style-id="' +
        id +
        '" title="' +
        motif +
        '" style="--chip:' +
        accent +
        ";--card:" +
        paper +
        '"><span class="thumb">' +
        illustrations.get(id) +
        '</span><span class="tileLabel">' +
        label +
        '</span><span class="check">' +
        icon("check") +
        "</span></button>",
    )
    .join("");
  const material = document.createElement("div");
  material.className = "materialPage";
  for (const node of dialog.querySelectorAll(".sample,.prefRow,#fineTune"))
    material.append(node);
  const assistantPage = $("#aiSettings");
  const nativeTone = document.createElement("button");
  nativeTone.dataset.pref = "tone";
  nativeTone.dataset.value = "native";
  nativeTone.innerHTML = "<span>" + icon("check") + "</span>原色";
  nativeTone.style.setProperty("--swatch", "var(--native)");
  $("#error").closest(".row").before(nav, wrapper);
  const rhythm = document.createElement("div");
  rhythm.className = "rhythm";
  const scenes = [
    ["light", "日览", "sun"],
    ["dark", "夜览", "moon"],
    ["auto", "跟随系统", "monitor"],
    ["custom", "自定义", "clock-3"],
  ];
  rhythm.innerHTML =
    '<div class="cycleModes">' +
    scenes
      .map(
        ([value, name, glyph]) =>
          '<button data-pref="scheme" data-value="' +
          value +
          '"><span class="cycleScene">' +
          icon(glyph) +
          "</span><span>" +
          name +
          "</span></button>",
      )
      .join("") +
    '</div><div class="timePlan"><div class="timePair">' +
    [
      ["dayStart", "日览开始", "sunrise"],
      ["nightStart", "夜览开始", "sunset"],
    ]
      .map(
        ([key, name, glyph]) =>
          "<div>" +
          icon(glyph) +
          "<span>" +
          name +
          '</span><input type="time" step="60" id="' +
          key +
          '" aria-label="' +
          name +
          '"></div>',
      )
      .join("") +
    '</div><div class="timeTrack"><div class="dayStripe"></div><i></i></div><div class="hours"><span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>24:00</span></div></div>' +
    '<p id="modeStatus" role="status"></p><div class="readingControls">' +
    [
      ["day", "日览", "sun"],
      ["night", "夜览", "moon"],
    ]
      .map(
        ([phase, name, glyph]) =>
          '<div class="profile" data-phase-card="' +
          phase +
          '"><div class="profileName">' +
          icon(glyph) +
          "<b>" +
          name +
          "</b><small>使用中</small></div>" +
          slider(phase + "Light", "亮度", 65, 100, "%") +
          slider(phase + "Warmth", "暖色", 0, 100, "%") +
          "</div>",
      )
      .join("") +
    '</div><p class="cycleHint">只调整 SparkLink 的显示效果，不改变设备亮度。</p>';
  const timeFields = ["dayStart", "nightStart"];
  for (const key of timeFields) {
    const field = rhythm.querySelector("#" + key);
    field.value = draft[key];
    field.oninput = () => {
      draft[key] = field.value;
      refresh();
    };
  }
  for (const key of ["dayLight", "nightLight", "dayWarmth", "nightWarmth"]) {
    const input = rhythm.querySelector("#" + key);
    input.oninput = () => {
      draft[key] = Number(input.value);
      refresh();
    };
  }
  function updateRhythm() {
    const custom = draft.scheme === "custom";
    const day = toMinutes(draft.dayStart),
      night = toMinutes(draft.nightStart);
    const invalid = custom && (day === null || night === null || day === night);
    const now = new Date(),
      dark = isNight(draft, now);
    const status = rhythm.querySelector("#modeStatus");
    rhythm.querySelector(".timePlan").hidden = !custom;
    rhythm.querySelector(".timeTrack").hidden = invalid;
    rhythm.querySelector(".hours").hidden = invalid;
    $("#ok").disabled = invalid;
    status.classList.toggle("invalid", invalid);
    status.textContent = invalid
      ? t("请输入两个不同的有效时间。")
      : t("当前") +
        " · " +
        t(dark ? "夜览" : "日览") +
        (custom
          ? "　" +
            t("本地时间") +
            " " +
            (dark ? draft.dayStart : draft.nightStart) +
            " → " +
            t(dark ? "日览" : "夜览")
          : draft.scheme === "auto"
            ? "　" + t("随系统外观自动切换")
            : "");
    const track = rhythm.querySelector(".timeTrack");
    if (custom && !invalid) {
      const a = Math.min(day, night) / 14.4,
        b = Math.max(day, night) / 14.4;
      track.classList.toggle("inverted", day > night);
      track.querySelector(".dayStripe").style.cssText =
        "left:" + a + "%;width:" + (b - a) + "%";
      track.querySelector("i").style.left =
        (now.getHours() * 60 + now.getMinutes()) / 14.4 + "%";
    }
    for (const card of rhythm.querySelectorAll(".profile")) {
      const current = card.dataset.phaseCard === (dark ? "night" : "day");
      card.classList.toggle("current", current);
      card.querySelector("small").hidden = !current || invalid;
      for (const input of card.querySelectorAll("input")) {
        input.value = draft[input.id];
        input.style.setProperty(
          "--level",
          (100 * (input.value - input.min)) / (input.max - input.min) + "%",
        );
        input.nextElementSibling.value = input.value + "%";
      }
    }
  }
  synchronizePanel = updateRhythm;
  const scenicPanel = document.createElement("div");
  scenicPanel.className = "landSettings";
  scenicPanel.innerHTML =
    '<div class="prefRow"><b>顶部背景</b>' +
    choices("landscapeMode", [
      ["theme", "随主题"],
      ["always", "四季山景"],
      ["still", "静态原画"],
    ]) +
    "</div>" +
    '<div class="valleyPreview"><div id="valleyDemo"></div><output id="sunTime"></output></div>' +
    sceneSwitch("fixedMinute", "封面时间") +
    '<div class="sunScrub"><button id="fastDay">' +
    icon("play") +
    '<span>快进一天</span></button><input type="range" id="timePreview" min="0" max="1439" aria-label="封面时间"><input type="time" id="fixedTime" aria-label="封面时间"></div>' +
    sceneSwitch("fixedSeason", "封面季节") +
    '<div class="seasonChips">' +
    ["春", "夏", "秋", "冬"]
      .map(
        (name, i) =>
          '<button data-quarter="' +
          i +
          '"><canvas aria-hidden="true"></canvas><span>' +
          name +
          "</span></button>",
      )
      .join("") +
    "</div>" +
    '<div class="landOptions"><button id="showCover" role="switch">' +
    icon("image") +
    '<span>显示封面</span></button><button id="birdMotion" role="switch">' +
    icon("bird") +
    '<span>飞鸟</span></button><button id="southern" role="switch">' +
    icon("globe") +
    "<span>南半球</span></button></div>" +
    '<p class="cycleHint">调整时间或点选季节会单独锁定该项。保存后重启仍生效。</p>';
  const demoRoot = scenicPanel.querySelector("#valleyDemo");
  const demo = scenery.mount(demoRoot);
  let sweepTimer = 0,
    sceneReady = false;
  function updateDemo() {
    if (scenicPanel.hidden) return;
    if (!sceneReady) {
      scenicPanel.querySelectorAll("[data-quarter]").forEach((button, i) => {
        const canvas = button.querySelector("canvas");
        canvas.width = 300;
        canvas.height = 120;
        scenery.landscape(
          canvas.getContext("2d"),
          300,
          120,
          scenery.clock(new Date(), draft, { minute: 780, season: i }),
          false,
        );
      });
      sceneReady = true;
    }
    const state = scenery.clock(new Date(), draft);
    const m = Math.floor(state.minute);
    $("#sunTime").value = [Math.floor(m / 60), m % 60]
      .map((x) => String(x).padStart(2, "0"))
      .join(":");
    $("#timePreview").value = m;
    $("#timePreview").setAttribute("aria-valuetext", $("#sunTime").value);
    if (document.activeElement !== $("#fixedTime") || sweepTimer)
      $("#fixedTime").value = $("#sunTime").value;
    scenicPanel
      .querySelectorAll("[data-quarter]")
      .forEach((b, i) =>
        b.setAttribute(
          "aria-pressed",
          String(Math.round(state.season) % 4 === i),
        ),
      );
    for (const key of ["showCover", "birdMotion", "southern"])
      $("#" + key).setAttribute("aria-checked", String(draft[key]));
    $("#fastDay span").textContent = t(sweepTimer ? "暂停" : "快进一天");
    $("#fastDay").classList.toggle("playing", !!sweepTimer);
    demo.update(draft);
  }
  function stopSweep() {
    clearInterval(sweepTimer);
    sweepTimer = 0;
  }
  function lockMinute(minute) {
    stopSweep();
    setSceneChoice(draft, "fixedMinute", minute);
    refresh();
  }
  scenicPanel.querySelectorAll("[data-quarter]").forEach(
    (b, i) =>
      (b.onclick = () => {
        setSceneChoice(draft, "fixedSeason", i);
        refresh();
      }),
  );
  scenicPanel.querySelector("#timePreview").oninput = (e) => lockMinute(+e.target.value);
  const timeField = scenicPanel.querySelector("#fixedTime");
  timeField.oninput = () => {
    const minute = toMinutes(timeField.value);
    if (minute !== null) lockMinute(minute);
  };
  timeField.onblur = () => { timeField.value = $("#sunTime").value; };
  scenicPanel.querySelector("#fastDay").onclick = () => {
    if (sweepTimer) {
      stopSweep();
      updateDemo();
      return;
    }
    const base = draft.fixedMinute ?? 300,
      start = performance.now();
    lockMinute(base);
    sweepTimer = setInterval(() => {
      if (
        document.hidden ||
        scenicPanel.hidden ||
        dialog.classList.contains("peeking")
      ) {
        stopSweep();
        updateDemo();
        return;
      }
      const p = Math.min((performance.now() - start) / 20000, 1);
      if (p === 1) stopSweep();
      draft.fixedMinute = Math.floor((base + 1440 * p) % 1440);
      updateDemo();
      topLandscape?.update(draft);
    }, 80);
    updateDemo();
  };
  for (const key of ["showCover", "birdMotion", "southern"])
    scenicPanel.querySelector("#" + key).onclick = () => {
      draft[key] = !draft[key];
      refresh();
    };

  const wxPanel = climate.setup(draft, refresh);
  const motionSettings = studio.settings(draft, slider, refresh);
  wrapper.append(
    motionSettings.panel,
    gallery,
    rhythm,
    scenicPanel,
    wxPanel.view,
    material,
    assistantPage,
  );
  const switches = wrapper.querySelectorAll("[data-lock]");
  for (const group of switches) {
    const key = group.dataset.lock;
    group.querySelectorAll("button").forEach(button => {
      button.onclick = () => {
        const follow = button.dataset.follow === "live";
        const now = scenery.clock(new Date(), draft);
        if (key === "fixedMinute") return lockMinute(follow ? null : Math.floor(now.minute));
        const value = key === "fixedSeason" ? Math.round(now.season) % 4 : wxPanel.currentPreset(now);
        setSceneChoice(draft, key, follow ? null : value);
        refresh();
      };
    });
  }
  const clockTick = setInterval(() => {
    if (scenicPanel.hidden || draft.fixedMinute !== null || document.hidden) return;
    const now = new Date();
    if (+$("#timePreview").value !== now.getHours() * 60 + now.getMinutes()) updateDemo();
  }, 1000);

  $("#tones").prepend(nativeTone);
  const peek = document.createElement("button");
  peek.id = "peek";
  peek.innerHTML = icon("eye") + "预览";
  peek.onclick = () => {
    const small = dialog.classList.toggle("peeking");
    peek.innerHTML =
      icon(small ? "palette" : "eye") + (small ? t("继续选择") : t("预览"));
    peek.setAttribute("aria-expanded", String(!small));
    icons();
  };
  $("#ok").before(peek);
  const caption = document.createElement("small");
  caption.id = "themeTitle";
  $("#resetAppearance").after(caption);
  const showPage = (page) => {
    dialog.dataset.page = page;
    nav
      .querySelectorAll("button")
      .forEach((btn) =>
        btn.setAttribute("aria-pressed", String(btn.dataset.page === page)),
      );
    motionSettings.panel.hidden = page !== "motion";
    gallery.hidden = page !== "themes";
    scenicPanel.hidden = page !== "landscape";
    if (scenicPanel.hidden) stopSweep();
    else updateDemo();
    wxPanel.view.hidden = page !== "weather";
    wxPanel.update();
    rhythm.hidden = page !== "rhythm";
    material.hidden = page !== "materials";
    assistantPage.hidden = page !== "assistant";
    wrapper.scrollTop = 0;
    if (page === "themes")
      gallery
        .querySelector("[aria-pressed=true]")
        ?.scrollIntoView({ block: "nearest" });
  };
  nav
    .querySelectorAll("button")
    .forEach((btn) => (btn.onclick = () => showPage(btn.dataset.page)));
  function remember() {
    const { tone, glass, transparency, blur, shine } = draft;
    draft.stylePrefs[draft.style] = { tone, glass, transparency, blur, shine };
  }
  gallery.querySelectorAll("button").forEach(
    (btn) =>
      (btn.onclick = () => {
        remember();
        const id = btn.dataset.styleId;
        Object.assign(
          draft,
          {
            style: id,
            tone: id === "liquid" ? "graphite" : "native",
            glass: "clear",
            transparency: 85,
            blur: 14,
            shine: true,
          },
          draft.stylePrefs[id] || {},
        );
        refresh();
      }),
  );

  function refresh() {
    paint(draft);
    for (const group of switches) {
      const live = draft[group.dataset.lock] === null;
      for (const b of group.querySelectorAll("button"))
        b.setAttribute("aria-pressed", String(live === (b.dataset.follow === "live")));
    }
    updateRhythm();
    updateDemo();
    wxPanel.update();
    motionSettings.update();
    const chosen = styleMap.get(draft.style) || styles[0];
    caption.textContent = t(chosen[1]) + " · " + t(chosen[7]);
    gallery
      .querySelectorAll("button")
      .forEach((btn) =>
        btn.setAttribute(
          "aria-pressed",
          String(btn.dataset.styleId === chosen[0]),
        ),
      );
    if ($(".sample").dataset.current !== chosen[0]) {
      $(".sample").dataset.current = chosen[0];
      $(".sample").querySelector("svg").remove();
      $(".sample").insertAdjacentHTML(
        "afterbegin",
        chosen[0] === "liquid"
          ? mountain
              .replaceAll("sky", "sampleSky")
              .replaceAll("paper", "samplePaper")
          : illustrations.get(chosen[0]),
      );
    }
    nativeTone.hidden = chosen[0] === "liquid";

    for (const btn of dialog.querySelectorAll("[data-pref]"))
      btn.setAttribute(
        "aria-pressed",
        String(draft[btn.dataset.pref] === btn.dataset.value),
      );
    const off = draft.glass === "solid";
    $("#fineTune").classList.toggle("inactive", off);
    for (const id of ["transparency", "blur"]) {
      const input = $("#" + id);
      input.disabled = off;
      input.value = off ? 0 : draft[id];
      input.style.setProperty(
        "--level",
        (100 * Number(input.value)) / Number(input.max) + "%",
      );
      input.nextElementSibling.value =
        input.value + (id === "blur" ? " px" : "%");
    }
    $("#reflection").disabled = off;
    $("#reflection").setAttribute("aria-checked", String(!off && draft.shine));
  }
  dialog.querySelectorAll("[data-pref]").forEach(
    (btn) =>
      (btn.onclick = () => {
        const { pref, value } = btn.dataset;
        draft[pref] = value;
        if (pref === "landscapeMode") draft.showCover = true;
        if (pref === "glass" && value !== "solid")
          [draft.transparency, draft.blur] = materials[value];
        refresh();
      }),
  );
  for (const id of ["transparency", "blur"])
    $("#" + id).oninput = (e) => {
      draft[id] = Number(e.target.value);
      refresh();
    };
  $("#reflection").onclick = () => {
    draft.shine = !draft.shine;
    refresh();
  };
  $("#resetAppearance").onclick = () => {
    if (dialog.dataset.page === "motion") {
      draft.floatAmount = defaults.floatAmount;
      draft.floatRate = defaults.floatRate;
      refresh();
      return;
    }
    if (dialog.dataset.page === "weather") {
      wxPanel.reset();
      return;
    }
    if (dialog.dataset.page === "landscape") {
      stopSweep();
      Object.assign(draft, {
        fixedMinute: null,
        fixedSeason: null,
        showCover: true,
        landscapeMode: "theme",
        birdMotion: true,
        southern: false,
      });
      refresh();
      return;
    }
    if (dialog.dataset.page === "rhythm") {
      Object.assign(draft, readingDefaults);
      for (const key of timeFields)
        rhythm.querySelector("#" + key).value = draft[key];
      refresh();
      return;
    }
    Object.assign(draft, {
      tone: draft.style === "liquid" ? "graphite" : "native",
      glass: "clear",
      transparency: 85,
      blur: 14,
      shine: true,
    });
    refresh();
  };
  function onPreviewClosed() {
    if (dialog.open) return;
    dialog.removeEventListener("close", onPreviewClosed);
    stopSweep();
    clearInterval(clockTick);
    demo.stop();
    wxPanel.dispose();
    motionSettings.dispose();
    liveAppearance = null;
    synchronizePanel = null;
    dialog.classList.remove("appearance", "peeking");
    delete dialog.dataset.page;
    if (!accepted) {
      paint(prefs);
      studio.resume();
      if (locale !== previousLocale) {
        setLocale(previousLocale);
        climate.showWidget();
        $("#command").title = t("命令面板") + " Ctrl P";
        render();
      }
    }
  }
  dialog.addEventListener("close", onPreviewClosed);
  const translateSettings = uiBindings(dialog);
  function updateLabels() {
    translateSettings();
    connection.labels();
    peek.innerHTML = icon("eye") + t("预览");
    $("#cancel").setAttribute("aria-label", t("关闭"));
    $("#command").title = t("命令面板") + " Ctrl P";
    icons();
  }
  $("#language").onchange = (e) => {
    setLocale(e.target.value);
    climate.showWidget();
    render();
    updateLabels();
    refresh();
  };
  updateLabels();
  refresh();
  showPage(
    ["rhythm", "landscape", "weather", "motion", "assistant"].includes(initialPage)
      ? initialPage
      : "themes",
  );
  icons();
}
$("#motionSetup").onclick = () => openSettings("motion");
$("#settings").onclick = openSettings;
$("#styleButton").onclick = openSettings;
$("#quickAsk").onsubmit = (e) => {
  e.preventDefault();
  if (copilot.busy()) return;
  const field = $("#quickAsk input");
  if (!field.value.trim()) return;
  const command = field.value.match(/^\/(?:管理|manage)\s+(.+)/i);
  $("#aiMode").value = command ? "manage" : "ask";
  $("#ask textarea").value = command ? command[1] : field.value;
  field.value = "";
  $("#ask").requestSubmit();
};
$("#quickTools").onclick = summonAI;
$("#quickTools").title = t("知识助手") + " · Ctrl+J";

document.onclick = (e) => {
  const b = e.target.closest(
    "[data-n],[data-folder],[data-task],[data-add],[data-filter],[data-new]",
  );
  if (!b || graph.contains(b) || b.closest("svg.mini")) return;
  const d = b.dataset;
  if (d.n != null && !dialog.contains(b)) select(notes[d.n]);
  if (d.new && !dialog.contains(b)) editor(null, d.new);
  if (d.folder != null) {
    const i = +d.folder;
    opened.has(i) ? opened.delete(i) : opened.add(i);
    tree();
  }
  if (d.task != null) task(+d.task);
  if (d.add != null)
    editor(cur, "", "\n\n" + t("相关笔记") + "：[[" + notes[d.add].name + "]]");
  if (d.filter != null) {
    filter = filter === +d.filter ? -1 : +d.filter;
    mode = 0;
    reset();
    render();
  }
};
$("#mode").onclick = (e) => {
  if (e.target.tagName === "BUTTON") {
    mode = [...$("#mode").children].indexOf(e.target);
    filter = -1;
    reset();
    render();
  }
};
$("#search").oninput = tree;
$("#create").onclick = () => editor();
const captureMenu = $("#captureMenu");
captureMenu.addEventListener("beforetoggle", (event) => {
  if (event.newState !== "open") return;
  const rect = $(".newActions").getBoundingClientRect();
  captureMenu.style.top = rect.bottom + 5 + "px";
  captureMenu.style.left = rect.left + "px";
  captureMenu.style.width = rect.width + "px";
});
captureMenu.onclick = (event) => {
  const kind = event.target.closest("[data-start]")?.dataset.start;
  if (!kind) return;
  captureMenu.hidePopover();
  editor();
  if (kind !== "text") $("#insert-" + kind).click();
};
$("#noteTab").onclick = () => {
  ai = false;
  render();
};
$("#aiTab").onclick = summonAI;
$("#collapse").onclick = $("#sidebar").onclick = () =>
  document.body.classList.toggle("hideLeft");
$("#panel").onclick = $("#close").onclick = () =>
  document.body.classList.toggle("hideRight");
$("#import").onclick = () => $("#files").click();
$("#files").onchange = async (e) => {
  let count = 0,
    errors = [];
  for (const f of e.target.files) {
    try {
      if (!/\.md$/i.test(f.name)) throw Error();
      await api("save", {
        name: f.name.slice(0, -3),
        folder: folders.selected(),
        body: await f.text(),
      });
      count++;
    } catch {
      errors.push(f.name);
    }
  }
  e.target.value = "";
  await load();
  modal(
    t("完成导入"),
    "<p>" +
      t("成功 {n} 篇。跳过同名、过大或无效文件 {s} 篇。")
        .replace("{n}", count)
        .replace("{s}", errors.length) +
      "</p>" +
      esc(errors.join("、")),
    t("完成"),
    () => {},
  );
};
document.onkeydown = (e) => {
  if (libraryDialog.open) return;
  if ($("#eventMaker").open) {
    if (e.ctrlKey && e.key === "s") {
      e.preventDefault();
      $("#insertStamp").click();
    }
    return;
  }
  if ($("#mapMaker").open) {
    if (e.ctrlKey && e.key === "s") {
      e.preventDefault();
      $("#applyMap").click();
    }
    return;
  }
  if (!dialog.open && e.ctrlKey && e.key === "j") {
    e.preventDefault();
    summonAI();
    return;
  }
  if (!dialog.open && e.ctrlKey && ["i", "e", "g", "p"].includes(e.key)) {
    e.preventDefault();
    if (e.key === "i") editor();
    if (e.key === "e") editor(cur);
    if (e.key === "g") showGraph(0);
    if (e.key === "p") commands();
  }
  if (e.ctrlKey && e.key === "k" && !dialog.open) {
    e.preventDefault();
    document.body.classList.remove("hideLeft");
    $("#search").focus();
    $("#search").select();
  }
  if (e.ctrlKey && e.key === "s" && dialog.open) {
    e.preventDefault();
    $("#ok").click();
  }
};

// The cover is drawn locally, independent of the contents of the Markdown file.
function cover() {
  let seed = 981;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let svg =
    '<svg class="cover" viewBox="0 0 960 214" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="var(--cloud)"/><stop offset=".56" stop-color="var(--mist)"/></linearGradient><filter id="paper"><feTurbulence type="fractalNoise" baseFrequency=".66" numOctaves="3" stitchTiles="stitch"/></filter></defs><path fill="url(#sky)" d="M0 0H960V214H0Z"/>';
  const hills = [
    [100, 79, 90, 66, 83, 104, 95, 121, 123, 110, 90, 78, 87],
    [90, 96, 115, 100, 110, 129, 124, 138, 131, 115, 108, 94, 66],
    [83, 71, 94, 118, 135, 149, 148, 154, 145, 128, 117, 90, 85],
    [98, 115, 132, 139, 156, 169, 176, 169, 158, 141, 128, 117, 101],
    [110, 133, 143, 160, 171, 185, 189, 180, 169, 164, 144, 137, 129],
    [113, 148, 159, 181, 189, 204, 213, 207, 189, 184, 165, 151, 142],
  ];
  for (const [k, points] of hills.entries()) {
    const color =
      "color-mix(in srgb,var(--ridge) " +
      [12, 23, 35, 47, 68, 93][k] +
      "%,var(--mist))";
    let path = "M0 217",
      trees = "",
      noise = 0;
    for (let x = 0; x < 960; x++) {
      let i = Math.floor(x / 80),
        t = (x % 80) / 80;
      noise = 0.94 * noise + (rnd() - 0.5) * 2.2;
      let y =
        points[i] * (1 - t) +
        points[i + 1] * t +
        noise +
        Math.sin(x * 0.067 + k) * 2 +
        Math.sin(x * 0.13) * 0.8;
      path += "L" + x + " " + y.toFixed(1);
      if (k >= 3 && rnd() < 0.56) {
        let h =
          (rnd() ** 3 * 12 + 2) *
          (k - 2) *
          0.48 *
          (0.38 + Math.abs(x - 480) / 520);
        trees +=
          "M" +
          x +
          " " +
          (y + 2).toFixed(1) +
          "l" +
          (h * 0.18).toFixed(1) +
          " -" +
          h.toFixed(1) +
          "l" +
          (h * 0.18).toFixed(1) +
          " " +
          h.toFixed(1) +
          "Z";
      }
    }
    svg +=
      '<path fill="' + color + '" d="' + path + "L960 217Z" + trees + '"/>';
  }
  for (const [x, y, r] of [
    [485, 80, 1],
    [509, 72, 0.74],
    [528, 76, 0.68],
    [462, 69, 0.5],
    [545, 66, 0.52],
  ])
    svg +=
      '<path transform="translate(' +
      x +
      " " +
      y +
      ") scale(" +
      r +
      ')" d="M-9 -3 Q-3 -3 0 0 Q3 -5 10 -5 Q3 -3 0 2Z" fill="var(--ridge)"/>';
  return (
    svg +
    '<rect width="100%" height="100%" filter="url(#paper)" opacity=".16"/></svg>'
  );
}
const mountain = cover();
// Local landscape. Sky and terrain are repainted only on a clock tick or resize;
// a separate transparent layer carries the moving birds.
const scenery = (() => {
  const palettes = [
    ["#b5cfdb", "#fff1d8", "#759993", "#4f7653", "#a6b966", "#f4c8bc"],
    ["#9dc5db", "#f8efd9", "#608b93", "#225950", "#47815f", "#8fa75f"],
    ["#adc1d2", "#f9dfb5", "#968679", "#773e2d", "#bd622d", "#e4a34e"],
    ["#b4c8d9", "#fff3e8", "#8298a9", "#344f60", "#688698", "#c9d9e0"],
  ];
  const mix = (a, b, p) =>
    "#" +
    [1, 3, 5]
      .map((i) =>
        Math.round(
          parseInt(a.slice(i, i + 2), 16) * (1 - p) +
            parseInt(b.slice(i, i + 2), 16) * p,
        )
          .toString(16)
          .padStart(2, "0"),
      )
      .join("");
  const limit = (n) => Math.min(1, Math.max(0, n));
  const smooth = (n) => limit(n) ** 2 * (3 - 2 * limit(n));
  const mod = (x, n) => ((x % n) + n) % n;
  const rand = () => {
    let seed = 48721;
    return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  };
  function clock(date, settings, preview) {
    const month =
      date.getMonth() +
      (date.getDate() - 1) /
        new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
    const season =
      preview?.season ??
      settings.fixedSeason ??
      mod((month - 3.5) / 3 + (settings.southern ? 2 : 0), 4);
    const minute =
      preview?.minute ??
      settings.fixedMinute ??
      date.getHours() * 60 + date.getMinutes() + date.getSeconds() / 60;
    const delta = 70 * Math.sin((season * Math.PI) / 2);
    const start = toMinutes(settings.dayStart),
      end = toMinutes(settings.nightStart);
    const custom =
      !preview &&
      settings.scheme === "custom" &&
      start !== null &&
      end !== null &&
      start !== end;
    const rise = custom ? start : 360 - delta,
      set = custom ? end : 1080 + delta;
    const day = mod(set - rise, 1440),
      elapsed = mod(minute - rise, 1440);
    const night = elapsed >= day;
    const p = night ? (elapsed - day) / (1440 - day) : elapsed / day;
    const altitude = Math.sin(p * Math.PI);
    const distance =
      (night ? -1 : 1) * Math.min(p, 1 - p) * (night ? 1440 - day : day);
    const light = smooth((distance + 60) / 115);
    const amber = (1 - smooth(Math.abs(distance) / 125)) * (0.7 + 0.3 * light);
    const k = Math.floor(season),
      f = smooth(season - k);
    const colors = palettes[k].map((c, i) =>
      mix(c, palettes[(k + 1) % 4][i], f),
    );
    return {
      night,
      p,
      altitude,
      light,
      amber,
      colors,
      season,
      minute,
      rise,
      set,
    };
  }
  function size(canvas, w, h, pixelRatio) {
    const width = Math.round(w * pixelRatio),
      height = Math.round(h * pixelRatio);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(width / w, 0, 0, height / h, 0, 0);
    return ctx;
  }
  // Meteorological direction is where wind comes from. Project onto an east-right horizon.
  function windX(wx) {
    const a = ((wx.dir ?? 270) * Math.PI) / 180;
    return wx.wind * (-Math.sin(a) + 0.28 * Math.cos(a));
  }
  function weatherLayer(ctx, w, h, time, state) {
    const wx = state.wx;
    if (!wx) return;
    const wind = windX(wx),
      r = rand(),
      night = state.night;
    ctx.save();
    if (state.skyClip) ctx.clip(state.skyClip);
    for (let j = 0; j < 24; j++) {
      const z = 0.32 + 0.68 * r(),
        span = (0.07 + 0.14 * r()) * w * z + 20;
      const width = w + span * 2;
      const x = mod(r() * width + time * wind * z * 2.1, width) - span;
      const y = r() * h * 0.4 + h * 0.035;
      const thickness = (0.07 + wx.cloud * 0.18) * h * z;
      const opacity = limit(wx.cloud * 1.18 - j * 0.029);
      if (!opacity) continue;
      ctx.globalAlpha = opacity * 0.7;
      const cloud = ctx.createLinearGradient(
        x,
        y - thickness,
        x,
        y + thickness * 0.55,
      );
      cloud.addColorStop(0, night ? "#d3e0f240" : "#ffffff8a");
      cloud.addColorStop(0.55, night ? "#a3b9ce66" : "#ecf2f6ad");
      cloud.addColorStop(1, wx.rain || wx.snow ? "#455c7575" : "#b2bbd20a");
      ctx.fillStyle = cloud;
      ctx.beginPath();
      ctx.moveTo(x - span, y);
      ctx.bezierCurveTo(
        x - span * 0.74,
        y - thickness * 0.05,
        x - span * 0.6,
        y - thickness * 0.59,
        x - span * 0.33,
        y - thickness * 0.36,
      );
      ctx.bezierCurveTo(
        x - span * 0.08,
        y - thickness * 1.32,
        x + span * 0.21,
        y - thickness,
        x + span * 0.33,
        y - thickness * 0.45,
      );
      ctx.bezierCurveTo(
        x + span * 0.64,
        y - thickness * 0.65,
        x + span * 0.63,
        y - thickness * 0.09,
        x + span,
        y,
      );
      ctx.quadraticCurveTo(x, y + thickness * 0.34, x - span, y);
      ctx.fill();
    }
    ctx.restore();
    if (wx.kind === "雾") {
      const fog = ctx.createLinearGradient(0, 0, 0, h);
      fog.addColorStop(0, "#e7efef00");
      fog.addColorStop(0.6, "#e7efefa0");
      fog.addColorStop(1, "#e7efef10");
      ctx.fillStyle = fog;
      ctx.fillRect(0, 0, w, h);
    }
  }
  function precipitation(ctx, w, h, time, wx) {
    if (!wx || (!wx.snow && !wx.rain)) return;
    const wind = windX(wx),
      random = rand();
    ctx.save();
    ctx.lineCap = "round";
    for (const rain of [true, false]) {
      const rate = (rain ? wx.rain : wx.snow) || 0;
      if (!rate) continue;
      const count = Math.min(
        850,
        Math.ceil((rain ? 0.00145 : 0.00185) * w * h * (0.34 + rate)),
      );
      for (let i = 0; i < count; i++) {
        const z = 0.2 + 0.8 * random() ** 1.4;
        const speed = rain ? 210 + 405 * z : 12 + 46 * z;
        const drift = wind * (rain ? 15 : 6) * z;
        const y = mod(random() * (h + 40) + speed * time, h + 40) - 20;
        const flutter = rain
          ? 0
          : 9 * z * Math.sin(time * (0.8 + z) + i * 0.53) +
            4 * Math.sin(y * 0.025 + i);
        const x =
          mod(random() * (w + 64) + time * drift + flutter, w + 64) - 32;
        ctx.globalAlpha = (rain ? 0.14 : 0.25) + z * (rain ? 0.38 : 0.63);
        ctx.beginPath();
        if (rain) {
          ctx.lineWidth = 0.42 + z * 0.82;
          ctx.strokeStyle = i % 3 ? "#edf7ff" : "#526f88";
          const len = (8 + z * 16) * (0.65 + 0.4 * rate);
          ctx.moveTo(x, y);
          ctx.lineTo(x + (drift * len) / speed, y + len);
          ctx.stroke();
        } else {
          const radius = 0.26 + z ** 2 * 2.65;
          ctx.fillStyle = "#fff";
          ctx.ellipse(
            x,
            y,
            radius,
            radius * (0.7 + 0.25 * Math.sin(i + time * 1.7)),
            i + time * 0.9,
            0,
            Math.PI * 2,
          );
          ctx.fill();
        }
      }
    }
    ctx.restore();
  }
  // This quantity is a visual cover fraction, not a measured snow depth.
  function snowLevel(previous, wx, seconds) {
    const floor = limit((wx.depth || 0) / 12);
    if (wx.snow > 0)
      return Math.min(
        1,
        Math.max(floor, previous) +
          seconds * wx.snow * (wx.sample ? 0.055 : 0.013),
      );
    const thaw = wx.rain
      ? 0.009
      : wx.temp > 0
        ? 0.0015 + 0.0003 * wx.temp
        : 0.00015;
    return Math.max(floor, previous - thaw * seconds);
  }

  function landscape(ctx, w, h, state, dark) {
    const { p, altitude, light, amber, colors, season, night } = state;
    const random = rand(),
      sunset = !night ? p > 0.5 : p < 0.5;
    const daylight = light * (dark ? 0.73 : 1);
    const wx = state.wx,
      cover = state.cover || 0;
    const veil = wx
      ? limit(wx.cloud * 0.63 + (wx.rain || 0) * 0.45 + (wx.snow || 0) * 0.4)
      : 0;
    const ice = mix("#99b5d3", "#f7fcff", light);
    let sky = mix(
      "#233454",
      mix(colors[0], sunset ? "#bd9aaa" : "#e9bda9", amber),
      daylight,
    );
    let mist = mix(
      "#7d8ca8",
      mix(colors[1], sunset ? "#ffad72" : "#ffcc93", amber),
      light,
    );
    sky = mix(sky, night ? "#252f43" : wx?.snow ? "#849cac" : "#64778b", veil);
    mist = mix(
      mist,
      night ? "#556881" : wx?.snow ? "#e2eaf1" : "#adbacc",
      veil,
    );
    const ridge = mix("#233958", colors[2], daylight);
    const gradient = ctx.createLinearGradient(0, 0, 0, h * 0.74);
    gradient.addColorStop(0, sky);
    gradient.addColorStop(0.87, mist);
    gradient.addColorStop(1, mist);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);
    const x = w * (0.28 + 0.44 * p),
      y = h * (0.565 - Math.pow(altitude, 0.64) * 0.305);
    const r = Math.min(h * 0.084, w * 0.04) * (night ? 0.82 : 1);
    function disk(x, y, r, c) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 2 * Math.PI);
      ctx.fillStyle = c;
      ctx.fill();
    }
    for (let i = 0; i < 100; i++) {
      const sx = random() * w,
        sy = random() * h * 0.57;
      ctx.globalAlpha = (1 - veil) * (1 - light) * (0.27 + random() * 0.66);
      disk(sx, sy, random() * 0.91 + 0.3, "#fff9e8");
    }
    ctx.globalAlpha =
      (1 - veil) ** 1.6 *
      (night ? smooth(altitude * 6) : smooth(altitude * 10));
    const halo = ctx.createRadialGradient(x, y, 0, x, y, r * (night ? 5 : 9));
    halo.addColorStop(0, night ? "#dbe8ff99" : "#fffde4e6");
    halo.addColorStop(0.24, night ? "#c7dfff50" : "#ffedab86");
    halo.addColorStop(1, night ? "#a0bfff00" : "#ffe4b000");
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, w, h);
    disk(x, y, r, night ? "#fff9e4" : mix("#fffef3", "#ffedb8", amber));
    if (night) {
      ctx.globalAlpha *= 0.1;
      for (let i = 0; i < 6; i++)
        disk(
          x + Math.cos(i * 1.8) * 0.57 * r,
          y + Math.sin(i * 1.8) * 0.43 * r,
          r * (0.08 + i * 0.024),
          "#a28f70",
        );
    }
    ctx.globalAlpha = 1;
    // Use the same cloud shapes and ridge noise across clock updates.
    const clouds = rand();
    for (let j = 0; j < (wx ? 0 : 17); j++) {
      const x = clouds() * w,
        y = clouds() * h * 0.42 + h * 0.02,
        len = w * (0.04 + 0.13 * clouds());
      ctx.fillStyle = night ? "#dedff316" : "#fff9f135";
      ctx.beginPath();
      ctx.moveTo(x - len, y);
      ctx.bezierCurveTo(
        x - 0.3 * len,
        y - h * 0.015,
        x - 0.1 * len,
        y - h * 0.007,
        x,
        y - h * 0.017,
      );
      ctx.bezierCurveTo(
        x + 0.2 * len,
        y - h * 0.04,
        x + 0.28 * len,
        y - h * 0.004,
        x + len,
        y,
      );
      ctx.quadraticCurveTo(x + 0.1 * len, y + h * 0.006, x - len, y);
      ctx.fill();
    }
    const trees = rand(),
      noise = rand(),
      winter = Math.max(0, 1 - Math.abs(season - 3));
    // Unequal ridge heights leave an open valley behind the flock.
    const rows = [
      [
        0.45, 0.39, 0.48, 0.43, 0.53, 0.43, 0.5, 0.46, 0.37, 0.43, 0.36, 0.47,
        0.42,
      ],
      [
        0.45, 0.52, 0.45, 0.54, 0.48, 0.55, 0.6, 0.53, 0.49, 0.57, 0.43, 0.52,
        0.43,
      ],
      [
        0.42, 0.43, 0.52, 0.6, 0.57, 0.64, 0.67, 0.61, 0.56, 0.52, 0.59, 0.48,
        0.45,
      ],
      [
        0.42, 0.55, 0.59, 0.65, 0.7, 0.73, 0.74, 0.68, 0.61, 0.66, 0.53, 0.54,
        0.4,
      ],
      [
        0.56, 0.59, 0.63, 0.72, 0.74, 0.82, 0.81, 0.75, 0.71, 0.64, 0.61, 0.55,
        0.59,
      ],
      [
        0.59, 0.6, 0.7, 0.72, 0.84, 0.87, 0.9, 0.78, 0.74, 0.69, 0.61, 0.63,
        0.59,
      ],
    ];
    const step = Math.max(0.8, w / 1450);
    const forest = colors
      .slice(3)
      .map((c) => mix("#18283d", c, 0.24 + 0.76 * daylight));
    function pine(px, py, height, base, shade) {
      ctx.fillStyle = base;
      ctx.beginPath();
      ctx.moveTo(px, py - height);
      for (const dir of [-1, 1]) {
        ctx.moveTo(px, py - height);
        for (let tier = 1; tier <= 6; tier++) {
          const v = tier / 7,
            half = height * v * (0.14 + 0.09 * trees());
          ctx.lineTo(px + dir * half, py - height * (1 - v));
          ctx.lineTo(px + dir * half * 0.58, py - height * (1 - v + 0.04));
        }
        ctx.lineTo(px + dir * height * 0.21, py);
        ctx.lineTo(px, py);
        ctx.closePath();
      }
      ctx.fill();
      if (cover > 0.01 && height > 6) {
        ctx.fillStyle = ice;
        ctx.globalAlpha = limit(cover * 1.4);
        for (let tier = 1; tier <= 5; tier++) {
          const v = tier / 7,
            cy = py - height * (1 - v),
            tip = cy - height * (0.1 + 0.06 * cover),
            dx = height * v * 0.187;
          ctx.beginPath();
          ctx.moveTo(px - dx, cy);
          ctx.lineTo(px, tip);
          ctx.lineTo(px + dx, cy);
          ctx.lineTo(px, cy - height * 0.07 * (1 - cover));
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      if (height > 10) {
        ctx.globalAlpha = 0.16 + 0.59 * winter;
        ctx.fillStyle = shade;
        ctx.beginPath();
        ctx.moveTo(px, py - height);
        ctx.lineTo(px - height * 0.08, py - height * 0.58);
        ctx.lineTo(px, py - height * 0.66);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }
    rows.forEach((row, k) => {
      const edge = [],
        count = Math.ceil(w / step);
      let n = 0;
      for (let j = 0; j <= count; j++) {
        const u = (j / count) * 12,
          i = Math.min(11, Math.floor(u)),
          t = u - i;
        const a = row[i],
          b = row[i + 1],
          m = (b - (row[i - 1] ?? a)) * 0.5,
          l = ((row[i + 2] ?? b) - a) * 0.5;
        const top =
          a +
          (b - a) * (3 - 2 * t) * t * t +
          m * t * (1 - t) ** 2 -
          l * t * t * (1 - t);
        n = n * 0.88 + (noise() - 0.5) * 0.012;
        const valley = k < 2 ? 0.07 * Math.exp(-((u - 8.2) ** 2) / 1.5) : 0;
        edge.push(
          (top +
            valley +
            n +
            0.009 * Math.sin(u * 11 + k) +
            0.004 * Math.cos(u * 31)) *
            h,
        );
      }
      const shade =
        k < 3
          ? mix(mist, ridge, [0.23, 0.42, 0.62][k])
          : mix(mist, forest[0], [0.57, 0.78, 0.96][k - 3]);
      const land = ctx.createLinearGradient(
        0,
        h * (0.32 + k * 0.065),
        0,
        h * (0.7 + k * 0.06),
      );
      land.addColorStop(0, shade);
      land.addColorStop(1, mix(shade, mist, k < 4 ? 0.62 : 0.2));
      ctx.fillStyle = land;
      ctx.beginPath();
      ctx.moveTo(0, h);
      edge.forEach((y, i) => ctx.lineTo((i * w) / count, y));
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();
      if (!k && wx) {
        const clip = new Path2D();
        clip.moveTo(0, 0);
        clip.lineTo(w, 0);
        for (let j = count; j >= 0; j -= 2)
          clip.lineTo((j * w) / count, edge[j]);
        clip.closePath();
        state.skyClip = clip;
      }
      if (cover > 0.005) {
        const thick = h * cover * (k < 3 ? 0.123 : 0.049);
        ctx.fillStyle = ice;
        ctx.globalAlpha =
          limit(cover * 3) * [0.43, 0.62, 0.87, 0.66, 0.75, 0.82][k];
        ctx.beginPath();
        for (let j = 0; j <= count; j++)
          ctx.lineTo((j * w) / count, edge[j] - cover * (k < 3 ? 1.2 : 2));
        for (let j = count; j >= 0; j--) {
          const x = (j * w) / count;
          const relief =
            0.47 +
            0.17 * Math.sin(x * 0.081 + k) +
            0.12 * Math.cos(x * 0.31) +
            0.12 * Math.sin(x * 0.81);
          const slope = limit(
            0.8 +
              (edge[Math.max(0, j - 5)] - edge[Math.min(count, j + 5)]) * 0.073,
          );
          ctx.lineTo(x, edge[j] + thick * relief * slope);
        }
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      if (k < 3) return;
      for (let j = 0; j < count; j += 1 + Math.floor(trees() * 3)) {
        const px = (j * w) / count,
          py = edge[j] + 2;
        const height = h * (0.017 + trees() ** 3 * 0.067) * (k - 2) * 0.57;
        const band = Math.sin(px * 0.042 + k) + trees() * 0.98;
        const c = mix(
          shade,
          forest[band > 1.46 ? 2 : band > 0.54 ? 1 : 0],
          (k - 2) * 0.27,
        );
        if (k > 3 && band > 0.59 && trees() < 0.55) {
          const rad = height * 0.26;
          ctx.fillStyle = shade;
          ctx.fillRect(px - 0.5, py - height * 0.63, 1, height * 0.66);
          for (let b = 0; b < 5; b++)
            disk(
              px + Math.cos(b * 1.25) * rad * 0.69,
              py - height * 0.57 + Math.sin(b * 1.25) * rad * 0.69,
              rad * (0.7 + trees() * 0.45),
              c,
            );
          if (cover > 0.01) {
            ctx.globalAlpha = limit(cover * 1.5);
            ctx.fillStyle = ice;
            const y = py - height * 0.57;
            ctx.beginPath();
            ctx.ellipse(
              px,
              y - rad * 0.79,
              rad * 1.48,
              rad * (0.32 + 0.58 * cover),
              0,
              Math.PI,
              Math.PI * 2,
            );
            ctx.quadraticCurveTo(
              px,
              y - rad * (1 - cover),
              px - rad * 1.48,
              y - rad * 0.79,
            );
            ctx.fill();
            ctx.globalAlpha = 1;
          }
        } else pine(px, py, height, c, mix("#dce7ed", mist, 0.35));
      }
    });
  }
  function flock(ctx, w, h, time, state, pace) {
    if (!state.wx) ctx.clearRect(0, 0, w, h);
    const speed = Math.min(43, w / 16);
    const spread = Math.min(1, w / 620);
    const pairs = [
      [0, 0, 1],
      [23, -10, 0.82],
      [44, -15, 0.7],
      [31, 9, 0.87],
      [58, 11, 0.65],
    ];
    ctx.fillStyle = state.light < 0.32 ? "#162337" : "#34444c";
    for (let j = 0; j < 2; j++) {
      const direction = j === 0 ? 1 : -1,
        travel = w + 200;
      const t = mod(
        (time * speed * (j ? 0.79 : 1) * pace) / travel + (j ? 0.09 : 0.5),
        1,
      );
      const headX = direction > 0 ? t * travel - 100 : (1 - t) * travel - 100;
      for (let i = 0; i < (j ? 3 : 5); i++) {
        const [dx, dy, scale] = pairs[i];
        const x =
          headX - direction * (dx * spread + 3 * Math.sin(time * 0.75 + i));
        const y =
          h * (j ? 0.24 : 0.335) +
          dy * spread +
          h *
            (0.038 * Math.sin((x / w) * 8 + j) +
              0.017 * Math.sin(time * 0.83 + i * 0.56));
        const a = time * (4.6 + i * 0.19) + i * 1.5 + j;
        const glide = smooth((Math.sin(a * 0.27) + 0.4) * 1.1);
        const wing =
          0.5 + 0.18 * Math.cos(a * 0.5) + glide * 0.85 * Math.sin(a * 2.68);
        const len =
          (j ? 6 : 9.1) * scale * Math.min(1, h / 188) * (0.84 + spread * 0.16);
        ctx.globalAlpha = (j ? 0.62 : 0.88) * (0.58 + 0.42 * state.light);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(
          0.13 * Math.cos(x * 0.01 + i * 0.61) + 0.1 * Math.sin(a * 0.35),
        );
        ctx.scale(len * direction, len);
        // Two curved wings bend at different rates, then flatten for a glide.
        ctx.beginPath();
        ctx.moveTo(-1, -wing * 0.51);
        ctx.quadraticCurveTo(-0.41, -0.03 - wing * 0.57, -0.015, -0.04);
        ctx.quadraticCurveTo(0.46, -0.1 - wing * 0.56, 1, -wing * 0.67);
        ctx.quadraticCurveTo(0.36, 0.015 - wing * 0.27, 0.04, 0.18);
        ctx.lineTo(-0.09, 0.15);
        ctx.quadraticCurveTo(-0.39, -wing * 0.23, -1, -wing * 0.51);
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.globalAlpha = 1;
  }
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  function mount(target) {
    const sky = document.createElement("canvas"),
      birds = document.createElement("canvas");
    sky.className = "skylight";
    birds.className = "flight";
    target.replaceChildren(sky, birds);
    let visible = false,
      raf = 0,
      deadline = 0,
      last = 0,
      elapsed = 0,
      cache = "",
      settings = null,
      dim = false,
      w = 0,
      h = 0,
      pixel = 1,
      state = null;
    let lastSnow = 0,
      pack = 0,
      source = "",
      clip = null;
    function layer() {
      if (!settings || !w || !h) return;
      state = clock(new Date(), settings);
      const wx = climate.frame(settings, state);
      const now = Date.now();
      if (source !== wx.source) {
        source = wx.source;
        pack = Math.max(
          limit((wx.depth || 0) / 12),
          wx.snow ? (wx.sample ? 0.08 : 0.23) : 0,
        );
        lastSnow = now;
      }
      pack = snowLevel(
        pack,
        wx,
        Math.max(0, Math.min(600, (now - lastSnow) / 1000)),
      );
      lastSnow = now;
      state.wx = wx;
      state.cover = pack;
      state.skyClip = clip;
      target.dataset.weather = wx.kind;
      target.dataset.minute = Math.floor(state.minute);
      target.dataset.snowLevel = pack.toFixed(3);
      const key = [
        w,
        h,
        pixel,
        dim,
        state.season,
        source,
        wx.stamp,
        Math.floor(pack * 60),
        Math.floor(state.minute * 4),
        state.rise,
        state.set,
      ].join("/");
      if (key === cache) return;
      cache = key;
      landscape(size(sky, w, h, pixel), w, h, state, dim);
      clip = state.skyClip;
      target.dataset.sun = state.night ? "moon" : "sun";
      target.dataset.season = state.season.toFixed(2);
      target.dataset.daylight = state.light < 0.54 ? "night" : "day";
    }
    function drawBirds() {
      if (!state || !w || !h) return;
      const ctx = size(birds, w, h, pixel);
      ctx.clearRect(0, 0, w, h);
      weatherLayer(ctx, w, h, elapsed, state);
      if (settings.birdMotion && !(state.wx.rain > 0.52))
        flock(ctx, w, h, elapsed, state, 1);
      precipitation(ctx, w, h, elapsed, state.wx);
    }
    function frame(now) {
      if (now - last >= 40) {
        elapsed += Math.min((now - last) / 1000, 0.09);
        last = now;
        drawBirds();
      }
      raf = requestAnimationFrame(frame);
    }
    function sync() {
      clearTimeout(deadline);
      if (!settings || !visible || !w || !h || document.hidden) {
        cancelAnimationFrame(raf);
        raf = 0;
        return;
      }
      layer();
      drawBirds();
      if (
        !reduced.matches &&
        (settings.birdMotion || state.wx.wind || state.wx.rain || state.wx.snow)
      ) {
        if (!raf) {
          last = performance.now();
          raf = requestAnimationFrame(frame);
        }
      } else {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      const interval =
        state.wx.snow && pack < 1
          ? state.wx.sample
            ? 700
            : 2400
          : pack > 0
            ? 6000
            : 15000;
      deadline = setTimeout(sync, interval + 30 - (Date.now() % interval));
    }
    const resize = new ResizeObserver((entries) => {
      const rect = entries[0].contentRect;
      w = Math.round(rect.width);
      h = Math.round(rect.height);
      pixel = Math.min(devicePixelRatio || 1, 2);
      sync();
    });
    const intersection = new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      sync();
    });
    resize.observe(target);
    intersection.observe(target);
    reduced.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return {
      update(options) {
        settings = options;
        dim = isNight(options);
        sync();
      },
      stop() {
        settings = null;
        sync();
        resize.disconnect();
        intersection.disconnect();
        document.removeEventListener("visibilitychange", sync);
        reduced.removeEventListener("change", sync);
      },
    };
  }
  return {
    mount,
    clock,
    landscape,
    flock,
    weatherLayer,
    precipitation,
    snowLevel,
    windX,
  };
})();
let topLandscape = null;

function updateScene(id, options = liveAppearance || prefs) {
  const el = $("#horizon");
  const force = options.landscapeMode === "always";
  const dynamic =
    force || (id === "liquid" && options.landscapeMode !== "still");
  const scene = dynamic ? "landscape" : id;
  if (el.dataset.current !== scene) {
    topLandscape?.stop();
    topLandscape = null;
    el.dataset.current = scene;
    if (dynamic) topLandscape = scenery.mount(el);
    else el.innerHTML = id === "liquid" ? mountain : illustrations.get(id);
  }
  const show =
    options.showCover !== false &&
    (force || !["chatgpt", "claude"].includes(id));
  document.body.classList.toggle("scenic", Boolean(show));
  topLandscape?.update(options);
}
paint(prefs);
climate.activate(prefs.weatherPlace);
function syncCover() {
  const y = Math.min($("#reader").scrollTop, 460);
  $("main").classList.toggle("scrolled", y > 54);
  $("#horizon").style.transform = "translateY(-" + y + "px)";
}
$("#reader").addEventListener("scroll", syncCover, { passive: true });
function readPage() {
  const reader = $("#reader");
  updateScene(document.body.dataset.style);
  syncCover();
  if (!cur) {
    reader.innerHTML =
      '<div class="sheet libraryEmpty"><h1>SparkLink</h1><p>' +
      t("灵感相连") +
      '</p><button id="first">' +
      icon("square-pen") +
      t("创建第一篇笔记") +
      '</button><button id="emptyFolder">' +
      icon("folder-plus") +
      t("新建文件夹") +
      '</button><button id="emptyTrash">' +
      icon("trash-2") +
      t("回收站") +
      "</button></div>";
    $("#emptyFolder").onclick = () => folders.entry();
    $("#emptyTrash").onclick = () => openLibrary(true);
    $("#first").onclick = () => editor();
    return;
  }
  const content = cur.body
    .replace(/^(?:#[\p{L}\d_-]+[ \t]*)+\r?\n/u, "")
    .replace(/^# (.+)\r?\n/, (line, title) =>
      title.trim() === cur.name ? "" : line,
    );
  const tags = [...new Set(cur.tags)]
    .map(
      (t) =>
        '<button class="tag" data-tag="' +
        esc(t) +
        '"># ' +
        esc(t) +
        "</button>",
    )
    .join("");
  reader.innerHTML =
    '<div class="sheet">' +
    "<h1>" +
    esc(cur.name) +
    '</h1><div class="meta">' +
    tags +
    "<small>" +
    icon("clock-3") +
    t("更新于") +
    " " +
    new Date(cur.modified).toLocaleDateString(locale) +
    "</small></div>" +
    markdown(content) +
    "</div>";
  const tasks = [...cur.body.matchAll(/^[ \t]*[-+*] \[([xX ])\](?=\s)/gm)];
  const boxes = reader.querySelectorAll("input[type=checkbox]");
  if (tasks.length === boxes.length && !cur.body.includes("<input")) {
    boxes.forEach((box, i) => {
      box.disabled = false;
      box.onchange = async () => {
        const n = cur,
          pos = tasks[i].index + tasks[i][0].length - 2;
        const body =
          n.body.slice(0, pos) +
          (box.checked ? "x" : " ") +
          n.body.slice(pos + 1);
        const y = reader.scrollTop;
        boxes.forEach((b) => (b.disabled = true));
        try {
          await api("save", {
            name: n.name,
            folder: n.folder,
            rev: n.rev,
            body,
          });
          await load(cur.name);
          reader.scrollTop = y;
        } catch (e) {
          box.checked = !box.checked;
          boxes.forEach((b) => (b.disabled = false));
          toast(e.message);
        }
      };
    });
  }
  reader
    .querySelectorAll("article h1,article h2,article h3")
    .forEach((el, i) => (el.id = "heading" + i));
}
function mini() {
  const ns = related(cur).slice(0, 10),
    points = ns.map((n, i) => {
      const a = (i * 2 * Math.PI) / ns.length - 0.9;
      return {
        ...n,
        x: 122 + Math.cos(a) * (i % 2 ? 80 : 88),
        y: 84 + Math.sin(a) * (i % 2 ? 57 : 63),
      };
    });
  let lines = "",
    nodes = "";
  for (const n of points) {
    for (const m of [
      { i: cur.i, x: 122, y: 84 },
      ...points.filter(
        (m) =>
          m.i < n.i && (n.links.includes(m.name) || m.links.includes(n.name)),
      ),
    ])
      lines +=
        `<line data-from="${n.i}" data-to="${m.i}" x1="` +
        n.x +
        '" x2="' +
        m.x +
        '" y1="' +
        n.y +
        '" y2="' +
        m.y +
        '" stroke="var(--edge)"/>';
    nodes +=
      '<g data-n="' +
      n.i +
      '" transform="translate(' +
      n.x +
      " " +
      n.y +
      ')"><title>' +
      esc(n.name) +
      '</title><circle r="5" fill="' +
      groupColor(n.g) +
      '"/><text y="17">' +
      esc(n.name.slice(0, 8)) +
      "</text></g>";
  }
  return (
    '<svg viewBox="0 0 244 174" class="mini">' +
    lines +
    nodes +
    `<g data-n="${cur.i}" transform="translate(122 84)"><circle r="8" fill="var(--p)"/><text y="22" style="font-weight:600">` +
    esc(cur.name.slice(0, 14)) +
    "</text></g></svg>"
  );
}
function inspect() {
  const back = notes.filter((n) => n.links.includes(cur.name));
  const heads = full
    ? []
    : [
        ...document.querySelectorAll(
          "#reader article h1,#reader article h2,#reader article h3",
        ),
      ];
  detail.innerHTML =
    (full
      ? '<button id="readCurrent">' +
        icon("book-open") +
        esc(cur.name) +
        "</button>" +
        markdown(cur.body)
      : '<div class="row"><h3>' +
        t("局部图谱") +
        '</h3><button id="expand" title="' +
        t("展开局部图谱") +
        '">' +
        icon("expand") +
        "</button></div>" +
        mini()) +
    (heads.length
      ? "<hr><h3>" +
        t("大纲") +
        "</h3>" +
        heads
          .map(
            (h, i) =>
              '<button class="outline" data-head="' +
              i +
              '">' +
              esc(h.textContent) +
              "</button>",
          )
          .join("")
      : "") +
    "<hr><h3>" +
    t("反向链接") +
    " <small>" +
    back.length +
    "</small></h3>" +
    back.map((n) => item(n)).join("") +
    (back.length ? "" : "<small>" + t("暂无引用") + "</small>");
  if (cur.mapRefs.length) {
    const refs = cur.mapRefs
      .map((ref) => {
        const target = byName(ref.name);
        return target
          ? '<button class="wide" data-n="' +
              target.i +
              '">' +
              icon("git-fork") +
              "<span>" +
              esc(ref.label) +
              " → " +
              esc(target.name) +
              "</span></button>"
          : "";
      })
      .join("");
    if (refs)
      detail.insertAdjacentHTML(
        "beforeend",
        "<hr><h3>" + t("导图关联") + "</h3>" + refs,
      );
  }
  if (full) $("#readCurrent").onclick = () => select(cur);
  else $("#expand").onclick = () => showGraph(1);
}
function daily() {
  const date = new Date().toLocaleDateString("sv-SE");
  if (byName(date)) select(byName(date));
  else
    editor(
      null,
      date,
      "#" +
        t("日记") +
        "\n\n## " +
        t("今日计划") +
        "\n- [ ] \n\n## " +
        t("灵感") +
        "\n\n## " +
        t("回顾") +
        "\n",
    );
}
function showGraph(m) {
  full = true;
  ai = false;
  mode = m;
  filter = -1;
  if (innerWidth <= 710) document.body.classList.add("hideLeft");
  render();
  reset();
}
$("#star").onclick = () => {
  if (!cur) return;
  if (stars.has(cur.name)) stars.delete(cur.name);
  else stars.add(cur.name);
  localStorage.savedNotes = JSON.stringify([...stars]);
  render();
};
$("#edit").onclick = () => editor(cur);
$("#prev").onclick = () => {
  if (full) {
    full = false;
    render();
    return;
  }
  future.push(cur.name);
  select(byName(trail.pop()), false);
};
$("#next").onclick = () => {
  trail.push(cur.name);
  select(byName(future.pop()), false);
};
$("#theme").onclick = () => {
  if (["auto", "custom"].includes(prefs.scheme)) {
    openSettings("rhythm");
    return;
  }
  storeAppearance({
    ...prefs,
    scheme: document.body.classList.contains("dark") ? "light" : "dark",
  });
};
$("#search").onkeydown = (e) => {
  if (e.key === "Enter" && !e.isComposing) $("#tree [data-n]")?.click();
  if (e.key === "Escape") {
    $("#search").value = "";
    tree();
  }
};
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-tag],[data-head]");
  if (!b) return;
  if (b.dataset.tag) {
    document.body.classList.remove("hideLeft");
    $("#search").value = "#" + b.dataset.tag;
    tree();
  } else {
    $("#heading" + b.dataset.head)?.scrollIntoView({ behavior: "smooth" });
    if (innerWidth <= 1080) document.body.classList.add("hideRight");
  }
});
function commands() {
  const actions = [
    [t("新建笔记"), "Ctrl I", () => editor()],
    [t("新建文件夹"), "", () => folders.entry()],
    ...(cur ? [[t("移动笔记"), "", () => folders.movePicker(cur)]] : []),
    [t("管理笔记"), "", () => openLibrary()],
    [t("回收站"), "", () => openLibrary(true)],
    [t("编辑当前页"), "Ctrl E", () => editor(cur)],
    [t("打开知识图谱"), "Ctrl G", () => showGraph(0)],
    [t("每日笔记"), "", daily],
    [
      t("思维导图"),
      "",
      () => {
        editor();
        $("#insert-map").click();
      },
    ],
    [t("节点漂浮"), "", () => openSettings("motion")],
    [
      t("切换主题封面"),
      "",
      () => {
        localStorage.cover = prefs.showCover ? "off" : "on";
        storeAppearance({ ...prefs, showCover: !prefs.showCover });
        render();
      },
    ],
    [t("外观与设置"), "", openSettings],
    [t("昼夜"), "", () => openSettings("rhythm")],
    [t("风景"), "", () => openSettings("landscape")],
    [t("天气"), "", () => openSettings("weather")],
    [t("切换主题"), "", () => $("#theme").click()],
    [t("知识助手"), "Ctrl J", summonAI],
    [
      t("导出当前 Markdown"),
      "",
      () => {
        if (!cur) return;
        const a = document.createElement("a");
        a.download = cur.name + ".md";
        a.href = URL.createObjectURL(new Blob([cur.body]));
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      },
    ],
  ];
  modal(
    t("命令面板"),
    actions
      .map(
        ([label, key], i) =>
          '<button class="wide command" data-command="' +
          i +
          '">' +
          label +
          "<small>" +
          key +
          "</small></button>",
      )
      .join(""),
    t("关闭"),
    () => {},
  );
  dialog.querySelectorAll(".command").forEach(
    (b, i) =>
      (b.onclick = () => {
        dialog.close();
        actions[i][2]();
      }),
  );
}

function enhanceEditor() {
  const field = $("dialog textarea"),
    title = $("dialog input");
  const bars = [
    ["bold", t("加粗"), "**", "**"],
    ["italic", t("斜体"), "*", "*"],
    ["heading-2", t("小标题"), "## ", ""],
    ["list-checks", t("任务"), "- [ ] ", ""],
    ["link-2", t("双链"), "[[", "]]"],
    ["quote", t("引用"), "> ", ""],
  ];
  field.insertAdjacentHTML(
    "beforebegin",
    '<div class="tools">' +
      bars
        .map(
          ([i, t], j) =>
            '<button data-bar="' +
            j +
            '" title="' +
            t +
            '">' +
            icon(i) +
            "</button>",
        )
        .join("") +
      '<button id="split">' +
      icon("columns-2") +
      t("预览") +
      "</button></div>",
  );
  field.insertAdjacentHTML(
    "afterend",
    '<div id="suggest"></div><div id="preview"></div>',
  );
  const wrap = document.createElement("div");
  wrap.className = "compose";
  field.before(wrap);
  wrap.append(field, $("#preview"));
  dialog.classList.add("editing");
  let draftKey = "draft-" + (title.readOnly ? title.value : "new");
  const initial = field.value,
    previous = JSON.parse(localStorage.getItem(draftKey) || "null");
  if (previous && previous.body !== initial) {
    $("#error").innerHTML =
      '<button id="recover">' + t("恢复上次草稿") + "</button>";
    $("#recover").onclick = () => {
      field.value = previous.body;
      if (!title.readOnly) title.value = previous.name;
      field.oninput();
      $("#error").textContent = "";
    };
  }
  const update = () => {
    $("#preview").innerHTML = $(".compose").classList.contains("split")
      ? markdown(field.value)
      : "";
    if (field.value === initial && title.readOnly)
      localStorage.removeItem(draftKey);
    else
      try {
        localStorage.setItem(
          draftKey,
          JSON.stringify({ name: title.value, body: field.value }),
        );
      } catch {
        $("#error").textContent = t("浏览器草稿空间不足，请手动保存");
      }
    const match = field.value
      .slice(0, field.selectionStart)
      .match(/\[\[([^\]\n]*)$/);
    const options = match
      ? notes.filter((n) => n.name.includes(match[1])).slice(0, 6)
      : [];
    $("#suggest").innerHTML = options
      .map((n) => "<button>" + esc(n.name) + "</button>")
      .join("");
    $("#suggest")
      .querySelectorAll("button")
      .forEach(
        (b, i) =>
          (b.onclick = () => {
            const end = field.selectionStart;
            field.setRangeText(
              options[i].name + "]]",
              end - match[1].length,
              end + (field.value.slice(end, end + 2) === "]]" ? 2 : 0),
              "end",
            );
            field.focus();
            update();
          }),
      );
  };
  field.oninput = title.oninput = update;
  dialog.querySelectorAll("[data-bar]").forEach(
    (b, i) =>
      (b.onclick = () => {
        const [, , start, end] = bars[i],
          a = field.selectionStart,
          z = field.selectionEnd;
        field.setRangeText(start + field.value.slice(a, z) + end, a, z);
        field.focus();
        field.setSelectionRange(a + start.length, z + start.length);
        update();
      }),
  );
  $("#split").onclick = () => {
    $("#split").setAttribute(
      "aria-pressed",
      String(wrap.classList.toggle("split")),
    );
    $("#preview").innerHTML = $(".compose").classList.contains("split")
      ? markdown(field.value)
      : "";
  };
  studio.attach(field, title);
  icons();
}
$("footer").insertAdjacentHTML(
  "afterbegin",
  '<button id="command" title="' +
    t("命令面板") +
    ' Ctrl P">' +
    icon("command") +
    "</button>",
);
$("#command").onclick = commands;
$("#ask textarea").onkeydown = (e) => {
  if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
    e.preventDefault();
    $("#ask").requestSubmit();
  }
};
copilot.init().catch(e => toast(e.message)).then(() => load()).catch(e => toast(e.message));

// Keep the specular highlight local to the hovered surface.
const finePointer = matchMedia(
  "(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)",
);
let highlightFrame = 0;
document.addEventListener(
  "pointermove",
  (e) => {
    if (!finePointer.matches || document.body.matches(".opaque,.noShine"))
      return;
    const button = e.target.closest(
      "button:not(:disabled),.sampleBar,#quickAsk",
    );
    if (!button || highlightFrame) return;
    highlightFrame = requestAnimationFrame(() => {
      highlightFrame = 0;
      if (!button.isConnected) return;
      const rect = button.getBoundingClientRect();
      button.style.setProperty("--shine-x", e.clientX - rect.left + "px");
      button.style.setProperty("--shine-y", e.clientY - rect.top + "px");
      const lens = button.closest(
        ".transport,.actions,.switcher,.tabs,#quickAsk,.sampleBar",
      );
      if (lens) {
        const bounds = lens.getBoundingClientRect();
        lens.style.setProperty(
          "--light",
          Math.round(((e.clientX - bounds.left) / bounds.width) * 100) + "%",
        );
      }
    });
  },
  { passive: true },
);
