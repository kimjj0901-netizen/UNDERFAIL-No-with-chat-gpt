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
