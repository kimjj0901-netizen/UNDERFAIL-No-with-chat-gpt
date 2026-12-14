import Phaser from "phaser";

const TITLE_KEY = "underfail-title-pixel";
const PLAYER_KEY = "character-player";

type PixelContext = CanvasRenderingContext2D;

function createCanvasTexture(
  scene: Phaser.Scene,
  key: string,
  width: number,
  height: number,
  draw: (context: PixelContext) => void,
): void {
  if (scene.textures.exists(key)) return;

  const texture = scene.textures.createCanvas(key, width, height);
  if (!texture) throw new Error("Unable to create pixel texture: " + key);

  const context = texture.getContext();
  context.imageSmoothingEnabled = false;
  context.clearRect(0, 0, width, height);
  draw(context);
  texture.refresh();
}

const LOGO_GLYPHS: Record<string, readonly string[]> = {
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  N: ["10001", "11001", "11001", "10101", "10011", "10011", "10001"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["11111", "00100", "00100", "00100", "00100", "00100", "11111"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
};

function drawPixelText(
  context: PixelContext,
  text: string,
  x: number,
  y: number,
  scale: number,
  color: string,
): void {
  context.fillStyle = color;
  let cursorX = x;

  for (const character of text) {
    const glyph = LOGO_GLYPHS[character];
    if (!glyph) {
      cursorX += 6 * scale;
      continue;
    }

    for (let row = 0; row < glyph.length; row += 1) {
      for (let column = 0; column < glyph[row].length; column += 1) {
        if (glyph[row][column] === "1") {
          context.fillRect(cursorX + column * scale, y + row * scale, scale, scale);
        }
      }
    }
    cursorX += 6 * scale;
  }
}

function drawTitleCorridor(context: PixelContext): void {
  const rect = (x: number, y: number, width: number, height: number, color: string): void => {
    context.fillStyle = color;
    context.fillRect(x, y, width, height);
  };

  // A school corridor, not a fantasy landscape or an implied time of day.
  rect(0, 0, 480, 270, "#c9c4b8");
  rect(0, 0, 480, 14, "#817d75");
  rect(0, 14, 480, 5, "#e4dfd3");
  rect(0, 19, 480, 151, "#c6c1b5");
  rect(0, 164, 480, 16, "#77756e");
  rect(0, 180, 480, 90, "#747a78");

  // Left windows.
  rect(23, 46, 92, 82, "#474b4a");
  rect(27, 50, 84, 74, "#78919a");
  rect(31, 54, 76, 66, "#9aadb0");
  rect(67, 54, 4, 66, "#596b70");
  rect(31, 84, 76, 4, "#596b70");
  rect(23, 128, 92, 5, "#6c6259");

  // School noticeboard.
  rect(360, 47, 96, 86, "#51483e");
  rect(365, 52, 86, 76, "#9a805d");
  rect(373, 59, 31, 30, "#e3dccb");
  rect(410, 59, 33, 42, "#d8d0bd");
  rect(373, 96, 31, 25, "#c5c0af");
  rect(378, 65, 20, 3, "#85847b");
  rect(378, 73, 17, 2, "#85847b");
  rect(416, 66, 21, 3, "#85847b");
  rect(416, 74, 25, 2, "#85847b");
  rect(416, 82, 18, 2, "#85847b");
  rect(379, 103, 19, 2, "#85847b");
  rect(379, 111, 16, 2, "#85847b");

  // The title is part of a school sign.
  rect(137, 22, 206, 45, "#363b3c");
  rect(141, 26, 198, 37, "#242a2b");
  drawPixelText(context, "UNDERFAIL", 160, 36, 3, "#eee9dc");

  // Classroom door beneath the sign.
  rect(190, 82, 100, 96, "#48413a");
  rect(196, 88, 88, 90, "#78624f");
  rect(204, 96, 72, 40, "#657c83");
  rect(208, 100, 64, 32, "#9aadb0");
  rect(237, 100, 3, 32, "#586d72");
  rect(208, 114, 64, 3, "#586d72");
  rect(204, 145, 72, 4, "#594b40");
  rect(268, 151, 5, 12, "#d3bd83");

  // Flat floor tiles, with no gradient or decorative noise.
  rect(0, 176, 480, 5, "#555c5b");
  rect(0, 181, 480, 5, "#a5a196");
  for (let y = 194; y < 270; y += 24) rect(0, y, 480, 1, "#5f6664");
  for (let x = 0; x < 480; x += 48) rect(x, 186, 1, 84, "#626a68");
  rect(0, 263, 480, 7, "#5c625f");
}

export function createPixelTitleTexture(scene: Phaser.Scene): void {
  createCanvasTexture(scene, TITLE_KEY, 480, 270, drawTitleCorridor);
}

export function createPixelPlayerTexture(scene: Phaser.Scene): void {
  createCanvasTexture(scene, PLAYER_KEY, 20, 32, (context) => {
    const rect = (x: number, y: number, width: number, height: number, color: string): void => {
      context.fillStyle = color;
      context.fillRect(x, y, width, height);
    };

    // Temporary, gender-neutral student silhouette. Costume details remain a proposal.
    rect(4, 31, 12, 1, "#b3a99a");
    rect(2, 15, 5, 12, "#272b2d");
    rect(3, 16, 3, 10, "#80664d");
    rect(3, 19, 3, 2, "#a18561");
    rect(4, 14, 2, 3, "#343a3b");
    rect(5, 2, 10, 11, "#272a2c");
    rect(6, 5, 8, 8, "#d4aa87");
    rect(6, 2, 8, 4, "#303538");
    rect(5, 4, 2, 7, "#303538");
    rect(13, 4, 2, 5, "#303538");
    rect(7, 8, 1, 1, "#282a2b");
    rect(12, 8, 1, 1, "#282a2b");
    rect(9, 11, 3, 1, "#a97862");
    rect(9, 13, 4, 2, "#c99879");
    rect(4, 15, 12, 10, "#292e31");
    rect(5, 15, 10, 9, "#526675");
    rect(8, 15, 4, 5, "#e2ddcf");
    rect(9, 19, 2, 4, "#353b40");
    rect(3, 16, 3, 8, "#292e31");
    rect(3, 17, 2, 6, "#526675");
    rect(14, 16, 3, 8, "#292e31");
    rect(15, 17, 2, 6, "#526675");
    rect(3, 24, 2, 2, "#d4aa87");
    rect(15, 24, 2, 2, "#d4aa87");
    rect(5, 24, 10, 7, "#292e31");
    rect(6, 25, 4, 5, "#343c42");
    rect(11, 25, 4, 5, "#343c42");
    rect(5, 30, 5, 2, "#25292c");
    rect(11, 30, 5, 2, "#25292c");
  });
}


export function createPixelPlayerLyingTexture(scene: Phaser.Scene): void {
  createCanvasTexture(scene, "character-player-lying", 32, 20, (context) => {
    const rect = (x: number, y: number, width: number, height: number, color: string): void => {
      context.fillStyle = color;
      context.fillRect(x, y, width, height);
    };

    // Separate horizontal pose avoids rotating and blurring the pixel sprite.
    rect(4, 18, 25, 1, "#b3a99a");
    rect(10, 11, 7, 5, "#272b2d");
    rect(11, 11, 5, 4, "#80664d");
    rect(2, 4, 10, 10, "#272a2c");
    rect(3, 6, 8, 7, "#d4aa87");
    rect(2, 4, 10, 4, "#303538");
    rect(2, 5, 2, 7, "#303538");
    rect(8, 5, 3, 5, "#303538");
    rect(5, 9, 1, 1, "#282a2b");
    rect(8, 9, 1, 1, "#282a2b");
    rect(6, 12, 3, 1, "#a97862");
    rect(10, 7, 11, 9, "#292e31");
    rect(11, 8, 9, 7, "#526675");
    rect(14, 8, 4, 4, "#e2ddcf");
    rect(20, 9, 4, 3, "#526675");
    rect(22, 8, 5, 4, "#292e31");
    rect(25, 7, 4, 5, "#343c42");
    rect(28, 8, 3, 4, "#25292c");
  });
}


function drawWelfareClassroom(context: PixelContext): void {
  const rect = (x: number, y: number, width: number, height: number, color: string): void => {
    context.fillStyle = color;
    context.fillRect(x, y, width, height);
  };

  // Room shell and floor.
  rect(0, 0, 480, 270, "#222a2a");
  rect(24, 22, 432, 168, "#665d50");
  rect(27, 25, 426, 162, "#969184");
  rect(30, 28, 420, 156, "#a8a294");
  rect(24, 190, 432, 56, "#696e63");
  rect(27, 193, 426, 50, "#8b887b");
  rect(24, 187, 432, 4, "#514b42");

  // Wall trim and simple, repeated floor boards.
  rect(30, 178, 420, 3, "#6e6251");
  rect(30, 184, 420, 2, "#b5a88b");
  for (let y = 202; y < 243; y += 10) rect(27, y, 426, 1, "#77776d");
  for (let x = 48; x < 455; x += 48) rect(x, 194, 1, 49, "#76766c");

  // North entry arch. The room name is not implied by any extra lore.
  rect(207, 22, 66, 62, "#3f403d");
  rect(211, 25, 58, 57, "#625546");
  rect(216, 29, 48, 50, "#8d8270");
  rect(222, 34, 36, 42, "#4b5553");
  rect(238, 34, 4, 42, "#b5a889");
  rect(212, 78, 56, 4, "#4a4339");

  // Windows on the left and right walls.
  for (const x of [47, 347]) {
    rect(x - 3, 59, 91, 48, "#494946");
    rect(x, 62, 85, 42, "#657e83");
    rect(x + 3, 65, 79, 36, "#9aabad");
    rect(x + 41, 65, 3, 36, "#5b6f72");
    rect(x + 3, 82, 79, 3, "#5b6f72");
    rect(x - 6, 108, 97, 4, "#695e4e");
  }

  // Bulletin board and a plain classroom notice.
  rect(143, 70, 84, 34, "#564a3d");
  rect(146, 73, 78, 28, "#b39b72");
  rect(151, 78, 31, 18, "#e0d8c4");
  rect(187, 78, 32, 3, "#666961");
  rect(187, 84, 26, 2, "#666961");
  rect(187, 90, 29, 2, "#666961");
  rect(151, 99, 67, 1, "#78684f");
  rect(255, 72, 73, 29, "#465a54");
  rect(260, 77, 63, 19, "#313f3d");
  rect(264, 82, 48, 2, "#c4b58f");
  rect(264, 89, 41, 2, "#c4b58f");

  // Puzzle station, aligned with the existing interaction/collision area.
  rect(207, 117, 71, 44, "#343f3c");
  rect(210, 120, 65, 38, "#74644f");
  rect(214, 124, 57, 30, "#4a5b4e");
  rect(218, 128, 49, 22, "#253b3b");
  for (const x of [223, 242, 261]) {
    rect(x, 132, 9, 9, "#b6a17a");
    rect(x + 2, 134, 5, 5, "#424d43");
    rect(x + 4, 136, 1, 1, "#e4d8bb");
  }

  // Desk and cabinet silhouettes for the two student positions.
  rect(82, 106, 41, 47, "#514638");
  rect(85, 109, 35, 40, "#8b6d4e");
  rect(89, 114, 27, 26, "#baa17b");
  rect(86, 150, 33, 3, "#403a32");
  rect(342, 110, 44, 47, "#4a443c");
  rect(345, 113, 38, 41, "#76604a");
  rect(349, 118, 30, 28, "#a18a6a");
  rect(347, 154, 34, 3, "#403a32");

  // Shared book shelf and wall phone.
  rect(44, 184, 59, 26, "#514333");
  rect(47, 187, 53, 20, "#7c6145");
  rect(48, 196, 51, 3, "#d0b78d");
  for (let x = 51; x <= 91; x += 8) rect(x, 188, 4, 7, "#d3c5a3");
  rect(410, 110, 24, 49, "#444a46");
  rect(413, 113, 18, 43, "#7d725d");
  rect(416, 117, 12, 11, "#a5aaa0");
  rect(417, 133, 3, 3, "#e0d6b9");
  rect(422, 133, 3, 3, "#e0d6b9");
  rect(417, 140, 3, 3, "#e0d6b9");
  rect(422, 140, 3, 3, "#e0d6b9");
  rect(416, 108, 12, 3, "#3b3e3a");
}

function drawWelfareCorridor(context: PixelContext): void {
  const rect = (x: number, y: number, width: number, height: number, color: string): void => {
    context.fillStyle = color;
    context.fillRect(x, y, width, height);
  };

  // Long corridor shell and tiled floor.
  rect(0, 0, 480, 270, "#323a38");
  rect(0, 0, 480, 195, "#9b988d");
  rect(0, 0, 480, 12, "#6a6b65");
  rect(0, 12, 480, 5, "#c8c1b3");
  rect(0, 180, 480, 15, "#77766d");
  rect(0, 195, 480, 75, "#777c72");
  rect(0, 195, 480, 4, "#d2c6a9");
  for (let y = 207; y < 270; y += 16) rect(0, y, 480, 1, "#5e6661");
  for (let x = 0; x < 480; x += 42) rect(x, 199, 1, 71, "#646b65");

  // Three high corridor windows.
  for (const x of [140, 215, 290]) {
    rect(x - 2, 39, 68, 60, "#494c49");
    rect(x + 1, 42, 62, 54, "#70898c");
    rect(x + 4, 45, 56, 48, "#9eada8");
    rect(x + 30, 45, 3, 48, "#53696b");
    rect(x + 4, 67, 56, 3, "#53696b");
  }

  // Distant arched doorways frame the passage without suggesting a time of day.
  rect(23, 88, 79, 108, "#4a4741");
  rect(28, 93, 69, 103, "#6d6557");
  rect(34, 100, 57, 96, "#4e6261");
  rect(376, 83, 82, 113, "#4a4741");
  rect(381, 88, 72, 108, "#6d6557");
  rect(387, 95, 60, 101, "#4e6261");

  // Bulletin board and hallway noticeboard.
  rect(128, 121, 91, 43, "#53483c");
  rect(132, 125, 83, 35, "#ae9b78");
  rect(137, 130, 31, 24, "#dfd6c3");
  rect(174, 130, 34, 3, "#63665f");
  rect(174, 137, 29, 2, "#63665f");
  rect(174, 144, 32, 2, "#63665f");
  rect(137, 157, 70, 1, "#77684f");

  // A snack-corner sign and wall-mounted phone, aligned with scene overlays.
  rect(150, 62, 61, 30, "#403f3a");
  rect(153, 65, 55, 24, "#6f604b");
  rect(157, 69, 47, 16, "#3a4743");
  rect(300, 120, 35, 48, "#454a45");
  rect(303, 123, 29, 42, "#7f765f");
  rect(307, 127, 21, 12, "#aab0a2");
  rect(309, 131, 17, 2, "#64716b");
  for (const x of [308, 317, 326]) {
    rect(x, 145, 3, 3, "#d9caa5");
    rect(x, 153, 3, 3, "#d9caa5");
  }

  // Side shelf and central pillar match existing scene collision regions.
  rect(21, 163, 84, 31, "#4b4034");
  rect(24, 166, 78, 25, "#82694b");
  rect(25, 178, 76, 3, "#d0b88e");
  for (let x = 28; x < 99; x += 10) rect(x, 167, 5, 9, "#d6c5a2");
  rect(226, 122, 27, 73, "#50574e");
  rect(229, 125, 21, 67, "#8f8771");
  rect(223, 120, 33, 4, "#5a554b");
  rect(223, 191, 33, 4, "#5a554b");

  // The blocked right-hand passage is a plain gate, not a magical portal.
  rect(419, 58, 49, 169, "#48443d");
  rect(423, 62, 41, 161, "#8a806b");
  rect(428, 69, 31, 154, "#3c4b47");
  for (let x = 432; x < 459; x += 9) rect(x, 76, 3, 140, "#a0a08f");
  rect(424, 217, 40, 6, "#554b40");
}

export function createPixelWelfareTextures(scene: Phaser.Scene): void {
  createCanvasTexture(scene, "welfare-classroom", 480, 270, drawWelfareClassroom);
  createCanvasTexture(scene, "welfare-corridor", 480, 270, drawWelfareCorridor);
}


function drawHomeEconomicsRoom(context: PixelContext): void {
  const rect = (x: number, y: number, width: number, height: number, color: string): void => {
    context.fillStyle = color;
    context.fillRect(x, y, width, height);
  };

  rect(0, 0, 480, 270, "#8b9080");
  rect(0, 0, 480, 169, "#c9bea7");
  rect(0, 0, 480, 11, "#485047");
  rect(0, 14, 480, 3, "#88775f");
  rect(0, 164, 480, 5, "#74624d");
  rect(0, 169, 480, 101, "#7c8375");
  for (let y = 180; y < 270; y += 22) rect(0, y, 480, 1, "#a4a692");
  for (let x = 40; x < 480; x += 40) rect(x, 169, 1, 101, "#a4a692");

  rect(18, 33, 101, 100, "#594f42");
  rect(22, 37, 93, 92, "#728a83");
  rect(26, 41, 85, 84, "#a9b7a9");
  rect(66, 41, 4, 84, "#5e706a");
  rect(26, 81, 85, 4, "#5e706a");
  rect(18, 133, 101, 4, "#665743");

  rect(137, 25, 119, 54, "#66513d");
  rect(141, 29, 111, 46, "#9a845f");
  rect(147, 35, 99, 34, "#43594d");
  rect(154, 41, 23, 22, "#e1d8c6");
  rect(184, 41, 23, 22, "#c8a879");
  rect(214, 41, 26, 22, "#899a87");
  rect(157, 46, 17, 2, "#6b7168");
  rect(187, 46, 17, 2, "#6b7168");
  rect(218, 46, 17, 2, "#6b7168");

  rect(273, 28, 82, 76, "#594d3d");
  rect(277, 32, 74, 68, "#9a8a70");
  rect(282, 38, 64, 27, "#d9d1bf");
  rect(286, 42, 16, 18, "#5d635d");
  rect(307, 42, 16, 18, "#5d635d");
  rect(328, 42, 14, 18, "#5d635d");
  rect(282, 71, 64, 24, "#72644e");
  rect(289, 77, 50, 3, "#c7b28d");
  rect(289, 85, 50, 3, "#c7b28d");
  rect(281, 100, 66, 4, "#473f34");

  rect(367, 25, 87, 85, "#625441");
  rect(371, 29, 79, 77, "#9a8768");
  rect(375, 52, 71, 3, "#5c503f");
  rect(375, 79, 71, 3, "#5c503f");
  for (const x of [379, 402, 425]) {
    rect(x, 35, 16, 14, "#e0d6c1");
    rect(x, 58, 16, 18, "#c2a87b");
    rect(x, 86, 16, 15, "#a5b0a0");
  }

  rect(80, 120, 320, 41, "#554638");
  rect(84, 124, 312, 32, "#98734e");
  rect(88, 129, 304, 22, "#c09b6d");
  rect(88, 137, 304, 2, "#876344");
  rect(94, 160, 7, 13, "#504639");
  rect(379, 160, 7, 13, "#504639");

  rect(11, 184, 39, 72, "#536052");
  rect(14, 187, 33, 66, "#788575");
  rect(17, 197, 27, 3, "#c8b890");
  rect(17, 210, 27, 3, "#c8b890");
  rect(17, 223, 27, 3, "#c8b890");
  rect(44, 206, 2, 3, "#e2d7be");

  rect(427, 176, 43, 85, "#536052");
  rect(431, 180, 35, 77, "#788575");
  rect(435, 193, 27, 3, "#c8b890");
  rect(435, 209, 27, 3, "#c8b890");
  rect(435, 225, 27, 3, "#c8b890");
  rect(455, 215, 3, 4, "#e2d7be");
}

function drawClassroomWingRoom(context: PixelContext): void {
  const rect = (x: number, y: number, width: number, height: number, color: string): void => {
    context.fillStyle = color;
    context.fillRect(x, y, width, height);
  };

  rect(0, 0, 480, 270, "#626b67");
  rect(0, 0, 480, 153, "#b7b4a9");
  rect(0, 0, 480, 13, "#777970");
  rect(0, 13, 480, 3, "#ded8c9");
  rect(0, 148, 480, 5, "#716d62");
  rect(0, 153, 480, 117, "#7b8278");
  rect(0, 158, 480, 3, "#a6a998");

  for (let y = 174; y < 270; y += 22) rect(0, y, 480, 1, "#9ca394");
  for (let x = 32; x < 480; x += 48) rect(x, 161, 1, 109, "#8e9689");

  rect(27, 34, 88, 5, "#8c8676");
  rect(135, 34, 88, 5, "#8c8676");
  rect(243, 34, 88, 5, "#8c8676");
  rect(351, 34, 88, 5, "#8c8676");
  rect(27, 43, 412, 2, "#9b9586");

  rect(421, 44, 45, 105, "#56564f");
  rect(425, 48, 37, 97, "#847b69");
  rect(430, 54, 27, 85, "#465854");
  rect(437, 54, 3, 85, "#c3b79b");
  rect(450, 92, 4, 4, "#d4c397");

  rect(0, 146, 480, 4, "#5e625c");
  rect(0, 152, 480, 2, "#c8c0ad");
  for (let x = 12; x < 480; x += 96) rect(x, 48, 1, 96, "#a49f92");
}

export function createPixelSchoolRoomTextures(scene: Phaser.Scene): void {
  createCanvasTexture(scene, "home-economics-room", 480, 270, drawHomeEconomicsRoom);
  createCanvasTexture(scene, "classroom-wing-room", 480, 270, drawClassroomWingRoom);
}


function drawGeneralClassroom(context: PixelContext): void {
  const rect = (x: number, y: number, width: number, height: number, color: string): void => {
    context.fillStyle = color;
    context.fillRect(x, y, width, height);
  };

  // Classroom wall and durable school flooring.
  rect(0, 0, 480, 270, "#777f76");
  rect(0, 0, 480, 180, "#b8b4a8");
  rect(0, 0, 480, 12, "#74766d");
  rect(0, 13, 480, 3, "#ded7c7");
  rect(0, 174, 480, 6, "#656a62");
  rect(0, 180, 480, 90, "#777f76");
  for (let y = 192; y < 270; y += 18) rect(0, y, 480, 1, "#a1a493");
  for (let x = 32; x < 480; x += 40) rect(x, 181, 1, 89, "#92998c");

  // Metal lockers along the student corridor.
  for (let i = 0; i < 7; i += 1) {
    const x = 17 + i * 36;
    rect(x, 58, 29, 82, "#444b49");
    rect(x + 2, 60, 25, 78, "#7b827a");
    rect(x + 5, 65, 2, 64, "#a5a99b");
    rect(x + 10, 71, 14, 2, "#56605a");
    rect(x + 10, 79, 14, 2, "#56605a");
    rect(x + 21, 97, 2, 2, "#ded5bd");
    rect(x + 2, 136, 25, 2, "#343c3a");
  }

  // Tech laboratory entrance and resin sample display.
  rect(134, 43, 78, 111, "#4a4e48");
  rect(138, 47, 70, 103, "#746f5f");
  rect(144, 53, 58, 91, "#3f5049");
  rect(149, 58, 48, 80, "#64736a");
  rect(148, 72, 50, 3, "#c8b995");
  rect(148, 83, 50, 2, "#c8b995");
  rect(148, 94, 50, 2, "#c8b995");
  rect(204, 95, 4, 8, "#ded0ac");

  rect(143, 104, 57, 48, "#333b38");
  rect(147, 108, 49, 40, "#6a7770");
  rect(151, 112, 41, 31, "#9da99c");
  rect(155, 116, 8, 23, "#d5c29a");
  rect(169, 119, 19, 18, "#82958a");
  rect(158, 112, 2, 4, "#4b5750");
  rect(177, 112, 2, 4, "#4b5750");

  // Workbench and storage drawers.
  rect(255, 171, 111, 13, "#46443a");
  rect(260, 174, 101, 7, "#997650");
  rect(261, 184, 6, 24, "#5b5142");
  rect(352, 184, 6, 24, "#5b5142");
  rect(270, 166, 21, 5, "#aeb5a8");
  rect(300, 166, 17, 5, "#c2a577");

  // Low cabinet near the return path.
  rect(14, 180, 57, 81, "#3d4641");
  rect(18, 184, 49, 73, "#748174");
  rect(23, 194, 39, 4, "#c6b991");
  rect(23, 206, 39, 4, "#c6b991");
  rect(23, 218, 39, 4, "#c6b991");
  rect(58, 209, 3, 3, "#e0d4b8");

  // Adjacent home-economics room doorway.
  rect(408, 177, 62, 87, "#414a44");
  rect(412, 181, 54, 79, "#7b8577");
  rect(418, 187, 42, 67, "#4b6158");
  rect(438, 187, 3, 67, "#c4b795");
  rect(453, 217, 4, 4, "#e0d1ad");
}

export function createPixelGeneralClassroomTextures(scene: Phaser.Scene): void {
  createCanvasTexture(scene, "general-classroom-room", 480, 270, drawGeneralClassroom);
  createCanvasTexture(scene, "character-sanz-prototype", 20, 40, (context) => {
    const rect = (x: number, y: number, width: number, height: number, color: string): void => {
      context.fillStyle = color;
      context.fillRect(x, y, width, height);
    };
    // Temporary silhouette only; it does not establish SANZ's final character design.
    rect(5, 1, 10, 12, "#252a2a");
    rect(4, 4, 12, 11, "#b68f70");
    rect(3, 3, 4, 10, "#252a2a");
    rect(13, 3, 4, 9, "#252a2a");
    rect(7, 8, 1, 1, "#eee8d9");
    rect(12, 8, 1, 1, "#eee8d9");
    rect(8, 12, 5, 1, "#705343");
    rect(3, 14, 14, 17, "#182326");
    rect(5, 15, 10, 13, "#394541");
    rect(1, 16, 4, 12, "#182326");
    rect(15, 16, 4, 12, "#182326");
    rect(1, 27, 4, 2, "#b68f70");
    rect(15, 27, 4, 2, "#b68f70");
    rect(4, 30, 5, 8, "#282e2d");
    rect(11, 30, 5, 8, "#282e2d");
    rect(3, 37, 6, 2, "#151b1c");
    rect(11, 37, 6, 2, "#151b1c");
  });
}
