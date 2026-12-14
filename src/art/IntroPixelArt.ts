import Phaser from "phaser";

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
  if (!texture) throw new Error("Unable to create intro pixel texture: " + key);

  const context = texture.getContext();
  context.imageSmoothingEnabled = false;
  context.clearRect(0, 0, width, height);
  draw(context);
  texture.refresh();
}

function rect(
  context: PixelContext,
  x: number,
  y: number,
  width: number,
  height: number,
  color: string,
): void {
  context.fillStyle = color;
  context.fillRect(x, y, width, height);
}

function pixelText(
  context: PixelContext,
  value: string,
  x: number,
  y: number,
  color: string,
  font = "bold 8px sans-serif",
): void {
  context.fillStyle = color;
  context.font = font;
  context.textBaseline = "top";
  context.fillText(value, x, y);
}

function drawTitleHallway(context: PixelContext): void {
  rect(context, 0, 0, 480, 270, "#506b7a");
  rect(context, 0, 0, 480, 24, "#26394d");
  rect(context, 0, 24, 480, 162, "#7895a0");
  rect(context, 0, 24, 480, 5, "#a9c3c5");
  rect(context, 0, 177, 480, 93, "#26384b");
  rect(context, 24, 29, 244, 136, "#17283d");
  rect(context, 30, 35, 232, 124, "#e4e9df");
  rect(context, 34, 39, 224, 116, "#243a53");
  rect(context, 34, 39, 8, 116, "#e96c59");
  rect(context, 48, 49, 204, 2, "#8cb8c2");
  rect(context, 48, 147, 204, 2, "#8cb8c2");
  rect(context, 48, 55, 44, 3, "#e96c59");
  rect(context, 48, 139, 92, 3, "#e96c59");
  rect(context, 292, 38, 102, 103, "#304b62");
  rect(context, 298, 44, 90, 91, "#d6e8df");
  rect(context, 303, 49, 38, 81, "#8ecbd2");
  rect(context, 346, 49, 36, 81, "#9ed8d8");
  rect(context, 341, 44, 5, 91, "#edf0e5");
  rect(context, 298, 86, 90, 5, "#edf0e5");
  rect(context, 406, 50, 58, 128, "#9d514b");
  rect(context, 412, 56, 46, 116, "#d36f59");
  rect(context, 418, 63, 34, 45, "#8fc5ca");
  rect(context, 418, 113, 34, 52, "#30495c");
  rect(context, 445, 120, 4, 8, "#f4d18a");
  rect(context, 286, 145, 112, 7, "#34485a");
  rect(context, 0, 184, 480, 86, "#394c5d");
  rect(context, 0, 186, 480, 4, "#8e9c9a");
  for (let x = 16; x < 480; x += 48) rect(context, x, 191, 2, 79, "#566977");
  for (let y = 214; y < 270; y += 19) rect(context, 0, y, 480, 1, "#566a78");
  rect(context, 0, 258, 480, 12, "#1b2b3e");
  rect(context, 300, 181, 120, 8, "#9b6a4f");
  rect(context, 308, 189, 7, 24, "#27384a");
  rect(context, 405, 189, 7, 24, "#27384a");
  rect(context, 426, 174, 34, 26, "#bb7057");
  rect(context, 431, 169, 24, 11, "#3d815e");
  rect(context, 425, 163, 11, 15, "#4d9c68");
  rect(context, 444, 159, 13, 17, "#62aa72");
}

function drawNameEntryHall(context: PixelContext): void {
  rect(context, 0, 0, 480, 270, "#26394e");
  rect(context, 0, 0, 480, 20, "#17283b");
  rect(context, 0, 20, 480, 174, "#536d80");
  rect(context, 0, 194, 480, 76, "#26384c");
  for (let i = 0; i < 5; i += 1) {
    const x = 14 + i * 47;
    rect(context, x, 34, 39, 137, "#9b514d");
    rect(context, x + 4, 39, 31, 126, "#c56b59");
    rect(context, x + 7, 48, 25, 2, "#f0b28f");
    rect(context, x + 7, 145, 25, 2, "#874943");
    rect(context, x + 29, 83, 3, 9, "#f3d28d");
  }
  for (let i = 0; i < 5; i += 1) {
    const x = 247 + i * 45;
    rect(context, x, 34, 37, 137, "#2b526b");
    rect(context, x + 4, 39, 29, 126, "#467b8e");
    rect(context, x + 7, 48, 23, 2, "#a5d7d8");
    rect(context, x + 7, 145, 23, 2, "#213e58");
    rect(context, x + 27, 83, 3, 9, "#f3d28d");
  }
  rect(context, 126, 26, 228, 154, "#344a60");
  rect(context, 132, 32, 216, 142, "#7895a0");
  rect(context, 140, 40, 200, 126, "#526f83");
  rect(context, 148, 48, 184, 5, "#a9c6c5");
  rect(context, 148, 154, 184, 5, "#a9c6c5");
  rect(context, 0, 194, 480, 5, "#8c9b9c");
  for (let x = 0; x < 480; x += 40) rect(context, x, 218, 2, 52, "#3e5668");
  rect(context, 0, 258, 480, 12, "#17283b");
}

function drawStudent(
  context: PixelContext,
  x: number,
  y: number,
  coat: string,
  hair: string,
  accessory = 0,
): void {
  rect(context, x + 3, y, 7, 7, "#c49b78");
  rect(context, x + 2, y - 1, 9, 3, hair);
  rect(context, x + 1, y + 2, 3, 5, hair);
  rect(context, x + 10, y + 2, 2, 4, hair);
  rect(context, x + 5, y + 4, 1, 1, "#282d2d");
  rect(context, x + 8, y + 4, 1, 1, "#282d2d");
  rect(context, x + 3, y + 8, 8, 10, coat);
  rect(context, x + 1, y + 9, 3, 8, coat);
  rect(context, x + 10, y + 9, 3, 8, coat);
  rect(context, x + 4, y + 18, 3, 8, "#343b3a");
  rect(context, x + 8, y + 18, 3, 8, "#343b3a");
  if (accessory === 1) {
    rect(context, x - 6, y + 13, 5, 8, "#9b7856");
    rect(context, x - 7, y + 12, 7, 2, "#d2c4a2");
    rect(context, x - 5, y + 15, 3, 3, "#738a7b");
  } else if (accessory === 2) {
    rect(context, x + 13, y + 12, 5, 10, "#684e3f");
    rect(context, x + 14, y + 9, 3, 5, "#d9c39c");
    rect(context, x + 16, y + 7, 2, 3, "#d9c39c");
  } else if (accessory === 3) {
    rect(context, x + 13, y + 14, 8, 5, "#b28b5e");
    rect(context, x + 15, y + 12, 4, 2, "#e4d0a8");
  }
}

function drawPastSchool(context: PixelContext): void {
  rect(context, 0, 0, 480, 270, "#74c6d7");
  rect(context, 0, 0, 480, 96, "#a9e0df");
  rect(context, 0, 96, 480, 174, "#68a96e");
  rect(context, 0, 188, 480, 82, "#43845f");
  rect(context, 0, 188, 480, 4, "#b7d77d");
  rect(context, 88, 70, 310, 119, "#ad654f");
  rect(context, 96, 58, 294, 128, "#f0d49e");
  rect(context, 96, 58, 294, 12, "#e96d5a");
  rect(context, 82, 83, 322, 13, "#b34f4e");
  for (const x of [109, 174, 260, 325]) {
    rect(context, x, 104, 50, 54, "#3d7891");
    rect(context, x + 6, 110, 38, 42, "#9adbd8");
    rect(context, x, 132, 50, 3, "#f1d49e");
  }
  rect(context, 226, 124, 41, 65, "#31556b");
  rect(context, 233, 131, 27, 58, "#203f57");
  rect(context, 255, 153, 3, 3, "#f6d68d");
  rect(context, 20, 100, 8, 89, "#79533d");
  rect(context, 4, 76, 42, 43, "#2d815a");
  rect(context, 10, 62, 31, 30, "#54a96b");
  rect(context, 440, 99, 8, 89, "#79533d");
  rect(context, 424, 73, 48, 46, "#2d815a");
  rect(context, 432, 60, 31, 30, "#54a96b");
  rect(context, 28, 178, 76, 5, "#d69a59");
  rect(context, 34, 183, 5, 18, "#584c40");
  rect(context, 94, 183, 5, 18, "#584c40");
  rect(context, 380, 178, 70, 5, "#d69a59");
  rect(context, 386, 183, 5, 18, "#584c40");
  rect(context, 440, 183, 5, 18, "#584c40");
  drawStudent(context, 80, 197, "#3d7d9a", "#293547", 1);
  drawStudent(context, 166, 194, "#c86b55", "#3c3034", 2);
  drawStudent(context, 274, 196, "#4f8a62", "#2c3740", 3);
  drawStudent(context, 366, 197, "#765f99", "#39333c", 0);
}

function drawPastSchoolDetail(context: PixelContext): void {
  rect(context, 0, 0, 480, 270, "#f0c98e");
  rect(context, 0, 0, 480, 128, "#f5dcae");
  rect(context, 0, 128, 480, 142, "#d98668");
  rect(context, 0, 205, 480, 65, "#b96358");
  rect(context, 28, 27, 424, 113, "#31536b");
  rect(context, 35, 34, 410, 99, "#8fc8c9");
  rect(context, 45, 44, 122, 78, "#e8a56f");
  rect(context, 179, 44, 122, 78, "#6f9f86");
  rect(context, 313, 44, 122, 78, "#9c83b5");
  rect(context, 51, 51, 110, 64, "#f2d49b");
  rect(context, 185, 51, 110, 64, "#c9e1c3");
  rect(context, 319, 51, 110, 64, "#d9c8e6");
  rect(context, 51, 108, 110, 7, "#df775e");
  rect(context, 185, 108, 110, 7, "#3f7c96");
  rect(context, 319, 108, 110, 7, "#805d9b");
  drawStudent(context, 112, 158, "#3e7894", "#28394b", 1);
  drawStudent(context, 230, 155, "#ce7058", "#3a2e35", 2);
  drawStudent(context, 350, 158, "#528e68", "#2d3b3a", 3);
  rect(context, 93, 196, 34, 3, "#fff0c8");
  rect(context, 211, 196, 37, 3, "#fff0c8");
  rect(context, 333, 196, 42, 3, "#fff0c8");
  rect(context, 25, 230, 430, 4, "#754c4a");
  rect(context, 25, 234, 430, 36, "#a95754");
}

function drawClosureDocument(context: PixelContext): void {
  rect(context, 0, 0, 480, 270, "#202a3c");
  for (let y = 12; y < 270; y += 22) rect(context, 0, y, 480, 1, "#2d3b50");
  rect(context, 29, 22, 420, 232, "#111d30");
  rect(context, 24, 17, 420, 232, "#53647c");
  rect(context, 28, 21, 412, 224, "#d7e0df");
  rect(context, 34, 27, 400, 212, "#f3f0e7");
  rect(context, 40, 33, 388, 200, "#e1e6df");
  pixelText(context, "폐교 확인서", 180, 42, "#27374a", "bold 12px serif");
  rect(context, 75, 64, 300, 2, "#526579");
  pixelText(context, "성적 부진으로 인한 폐교 확인서", 76, 73, "#39485a", "bold 8px sans-serif");
  pixelText(context, "합주곡 혼합고등학교", 76, 88, "#516477", "7px sans-serif");
  rect(context, 73, 111, 142, 91, "#354b60");
  rect(context, 78, 116, 132, 81, "#83b8b6");
  rect(context, 84, 121, 120, 37, "#d4bb91");
  rect(context, 84, 158, 120, 34, "#4f8f72");
  rect(context, 104, 131, 82, 28, "#e6d09e");
  rect(context, 111, 133, 68, 21, "#d5e0d6");
  rect(context, 121, 137, 5, 7, "#35465b");
  rect(context, 143, 137, 5, 7, "#35465b");
  rect(context, 165, 137, 5, 7, "#35465b");
  for (const x of [102, 121, 140, 159, 178, 193]) {
    rect(context, x, 165, 7, 9, "#2e4054");
    rect(context, x + 1, 162, 5, 4, "#ce9f76");
  }
  pixelText(context, "확인 항목", 239, 113, "#35475a", "bold 7px sans-serif");
  for (let i = 0; i < 4; i += 1) {
    rect(context, 239, 130 + i * 15, 5, 5, "#df765c");
    rect(context, 249, 132 + i * 15, 113, 1, "#82939b");
  }
  rect(context, 75, 213, 300, 1, "#82939b");
  rect(context, 75, 222, 180, 1, "#82939b");
  rect(context, 350, 176, 57, 48, "#b53e43");
  rect(context, 356, 182, 45, 36, "#f2d8c9");
  rect(context, 360, 186, 37, 28, "#c94c4c");
  pixelText(context, "확인", 366, 195, "#fff0dc", "bold 8px serif");
  rect(context, 416, 0, 64, 71, "#294454");
  rect(context, 409, 8, 71, 54, "#3d6371");
  rect(context, 402, 48, 52, 21, "#bc886c");
  rect(context, 394, 58, 47, 20, "#d5a17e");
  rect(context, 389, 72, 38, 10, "#b78368");
  rect(context, 408, 35, 9, 29, "#bba978");
  rect(context, 400, 33, 25, 8, "#e4d7b9");
  rect(context, 205, 94, 3, 5, "#8fc2d0");
  rect(context, 202, 99, 5, 2, "#8fc2d0");
  rect(context, 219, 101, 2, 4, "#8fc2d0");
  rect(context, 217, 105, 4, 2, "#8fc2d0");
}

function drawPresentSchool(context: PixelContext): void {
  rect(context, 0, 0, 480, 270, "#91b6c3");
  rect(context, 0, 0, 480, 110, "#b8d3d5");
  rect(context, 0, 110, 480, 65, "#718da0");
  rect(context, 0, 175, 480, 95, "#34495f");
  rect(context, 120, 46, 282, 137, "#263e56");
  rect(context, 129, 38, 264, 145, "#657f92");
  rect(context, 144, 51, 234, 119, "#3b5b73");
  rect(context, 144, 51, 234, 7, "#263e56");
  for (const x of [162, 210, 296, 344]) rect(context, x, 76, x === 344 ? 23 : 38, 53, "#1c3147");
  for (const x of [162, 210, 296, 344]) rect(context, x, 76, x === 344 ? 23 : 38, 3, "#d1e4dc");
  rect(context, 262, 111, 31, 72, "#263d55");
  rect(context, 275, 119, 3, 3, "#e5c58d");
  rect(context, 0, 181, 480, 7, "#192e43");
  rect(context, 0, 187, 480, 4, "#d96c59");
  for (let x = 12; x < 480; x += 32) {
    rect(context, x, 184, 4, 76, "#20384d");
    rect(context, x + 1, 186, 1, 70, "#9bb1b7");
  }
  rect(context, 0, 257, 480, 13, "#24374c");
  rect(context, 20, 137, 166, 121, "#24384c");
  rect(context, 16, 133, 166, 121, "#e76c57");
  rect(context, 20, 137, 158, 113, "#f2d58f");
  rect(context, 26, 143, 146, 101, "#f6e7b9");
  pixelText(context, "고교 배정 통지서", 39, 153, "#293e53", "bold 8px sans-serif");
  rect(context, 39, 169, 116, 2, "#748695");
  for (let i = 0; i < 4; i += 1) rect(context, 39, 183 + i * 11, 116 - (i % 2) * 18, 1, "#8d9b9d");
  rect(context, 39, 229, 53, 7, "#d88a62");
  rect(context, 100, 229, 55, 7, "#d88a62");
}

function drawPresentDetail(context: PixelContext): void {
  rect(context, 0, 0, 480, 270, "#7899a9");
  rect(context, 0, 0, 480, 116, "#a9c7cb");
  rect(context, 0, 116, 480, 154, "#32495f");
  rect(context, 36, 27, 408, 154, "#233b52");
  rect(context, 43, 34, 394, 140, "#718d9a");
  rect(context, 55, 46, 370, 115, "#3d5e75");
  rect(context, 55, 46, 370, 5, "#223a52");
  for (let x = 75; x < 425; x += 45) {
    rect(context, x, 65, 25, 66, "#233b51");
    rect(context, x + 2, 67, 21, 62, "#7597a0");
    rect(context, x + 11, 67, 2, 62, "#344f66");
  }
  rect(context, 0, 186, 480, 6, "#df6e58");
  for (let x = 9; x < 480; x += 30) {
    rect(context, x, 191, 4, 79, "#1e354b");
    rect(context, x + 1, 193, 1, 72, "#a6c1c2");
  }
  rect(context, 282, 115, 174, 142, "#24384c");
  rect(context, 276, 109, 174, 142, "#e66b57");
  rect(context, 282, 115, 162, 130, "#f0d48d");
  rect(context, 288, 121, 150, 118, "#f8ebc3");
  pixelText(context, "배정 통지서", 310, 136, "#2c4054", "bold 9px sans-serif");
  rect(context, 310, 154, 119, 2, "#758897");
  for (let i = 0; i < 5; i += 1) rect(context, 310, 169 + i * 12, 118 - (i % 2) * 13, 1, "#99a3a0");
  rect(context, 310, 226, 52, 6, "#d78c65");
  rect(context, 368, 226, 61, 6, "#d78c65");
}

function drawFlower(
  context: PixelContext,
  x: number,
  y: number,
  petal: string,
  center: string,
  height: number,
): void {
  rect(context, x + 4, y + 8, 2, height, "#566e50");
  rect(context, x + 6, y + height + 4, 5, 2, "#566e50");
  rect(context, x - 2, y + 17, 6, 3, "#647b55");
  rect(context, x + 6, y + 23, 6, 3, "#647b55");
  rect(context, x + 2, y + 2, 6, 5, petal);
  rect(context, x - 2, y + 6, 6, 5, petal);
  rect(context, x + 6, y + 6, 6, 5, petal);
  rect(context, x + 2, y + 10, 6, 5, petal);
  rect(context, x + 3, y + 6, 5, 5, center);
}

function drawFlowerField(context: PixelContext): void {
  rect(context, 0, 0, 480, 270, "#9bd6df");
  rect(context, 0, 0, 480, 76, "#bfe7df");
  rect(context, 22, 22, 54, 5, "#eaf0d5");
  rect(context, 30, 17, 38, 5, "#eaf0d5");
  rect(context, 340, 35, 72, 5, "#eaf0d5");
  rect(context, 350, 30, 52, 5, "#eaf0d5");
  context.fillStyle = "#7c94b5";
  context.beginPath();
  context.moveTo(0,112); context.lineTo(68,83); context.lineTo(130,110);
  context.lineTo(205,78); context.lineTo(280,112); context.lineTo(360,88);
  context.lineTo(480,116); context.lineTo(480,160); context.lineTo(0,160);
  context.closePath(); context.fill();
  context.fillStyle = "#6a9d82";
  context.beginPath();
  context.moveTo(0,137); context.lineTo(76,115); context.lineTo(152,143);
  context.lineTo(236,119); context.lineTo(322,146); context.lineTo(398,116);
  context.lineTo(480,141); context.lineTo(480,190); context.lineTo(0,190);
  context.closePath(); context.fill();
  rect(context, 0, 160, 480, 110, "#47775c");
  rect(context, 0, 196, 480, 74, "#315d4b");
  rect(context, 0, 212, 480, 58, "#254d43");
  rect(context, 111, 169, 91, 60, "#8bbd76");
  rect(context, 119, 176, 76, 45, "#a8cf7d");
  rect(context, 127, 183, 61, 31, "#b6d58a");
  rect(context, 116, 223, 85, 5, "#547c50");
  drawFlower(context, 26, 120, "#f28a78", "#f5d875", 54);
  drawFlower(context, 78, 154, "#e7a6cf", "#ffdf7f", 42);
  drawFlower(context, 214, 132, "#f2d56d", "#9b5b87", 66);
  drawFlower(context, 270, 159, "#a9a4e3", "#f4d56f", 45);
  drawFlower(context, 350, 126, "#f17f73", "#f4d16b", 62);
  drawFlower(context, 421, 155, "#e7b8da", "#f8df8d", 46);
  drawFlower(context, 26, 205, "#f4d478", "#9b5b87", 28);
  drawFlower(context, 224, 207, "#f18c83", "#f4dc81", 31);
  drawFlower(context, 385, 204, "#b4b0ed", "#f6d77b", 34);
  for (let x = 0; x < 480; x += 19) {
    const y = 246 + (x % 4) * 3;
    rect(context, x, y, 2, 15 + (x % 3) * 3, "#183e39");
    rect(context, x + 2, y + 4, 7, 3, "#5b9a59");
  }
  for (const x of [18, 58, 240, 312, 455]) {
    rect(context, x, 235, 4, 4, "#f5d875");
    rect(context, x - 3, 239, 10, 3, "#f28a78");
  }
  rect(context, 0, 268, 480, 2, "#183d37");
}

function drawBullySprite(context: PixelContext): void {
  // [PROTOTYPE] Pixel translation of the existing bully_student.svg silhouette and costume.
  rect(context, 5, 39, 8, 2, "#20272d");
  rect(context, 17, 39, 8, 2, "#20272d");
  rect(context, 7, 31, 5, 8, "#29323a");
  rect(context, 18, 31, 5, 8, "#29323a");
  rect(context, 4, 18, 21, 15, "#58443f");
  rect(context, 6, 19, 17, 12, "#89684f");
  rect(context, 11, 18, 7, 12, "#dbc9a8");
  rect(context, 13, 21, 3, 8, "#6c5145");
  rect(context, 3, 20, 5, 12, "#6a5046");
  rect(context, 1, 27, 4, 7, "#c29a77");
  rect(context, 21, 18, 5, 10, "#6a5046");
  rect(context, 22, 11, 4, 8, "#c29a77");
  rect(context, 21, 8, 6, 5, "#c29a77");
  rect(context, 7, 5, 14, 13, "#c29a77");
  rect(context, 5, 7, 3, 8, "#c29a77");
  rect(context, 6, 3, 16, 6, "#232a35");
  rect(context, 4, 5, 5, 8, "#232a35");
  rect(context, 9, 1, 8, 5, "#232a35");
  rect(context, 16, 3, 8, 6, "#232a35");
  rect(context, 21, 8, 3, 5, "#232a35");
  rect(context, 9, 10, 2, 2, "#343034");
  rect(context, 17, 10, 2, 2, "#343034");
  rect(context, 11, 14, 7, 1, "#805044");
  rect(context, 19, 20, 4, 4, "#d0b16f");
  rect(context, 20, 21, 2, 2, "#4b6562");
}

function drawDomitoriellSprite(context: PixelContext): void {
  // [PROTOTYPE] Pixel translation of the existing teacher SVG silhouette and costume.
  rect(context, 4, 46, 9, 2, "#283236");
  rect(context, 17, 46, 9, 2, "#283236");
  rect(context, 6, 37, 6, 9, "#303b3d");
  rect(context, 17, 37, 6, 9, "#303b3d");
  rect(context, 3, 19, 22, 20, "#294b4b");
  rect(context, 6, 20, 16, 17, "#6a887a");
  rect(context, 9, 19, 10, 14, "#d7c5a4");
  rect(context, 13, 25, 3, 10, "#d3be96");
  rect(context, 2, 22, 5, 13, "#49695f");
  rect(context, 21, 22, 5, 13, "#49695f");
  rect(context, 1, 31, 5, 5, "#d5b597");
  rect(context, 22, 31, 5, 5, "#d5b597");
  rect(context, 8, 7, 13, 13, "#d5b597");
  rect(context, 5, 8, 4, 9, "#d5b597");
  rect(context, 7, 3, 15, 7, "#413a37");
  rect(context, 4, 5, 6, 8, "#413a37");
  rect(context, 18, 5, 7, 10, "#413a37");
  rect(context, 21, 4, 5, 13, "#58443d");
  rect(context, 25, 12, 2, 13, "#58443d");
  rect(context, 10, 11, 2, 1, "#55443e");
  rect(context, 17, 11, 2, 1, "#55443e");
  rect(context, 12, 14, 6, 2, "#9b7060");
  rect(context, 14, 18, 3, 4, "#d5c29a");
  rect(context, 12, 23, 7, 2, "#c4a16a");
  rect(context, 14, 21, 3, 6, "#36514f");
}

function drawPromisePetal(context: PixelContext): void {
  rect(context, 4, 0, 3, 3, "#d8c4a3");
  rect(context, 1, 3, 4, 3, "#c9ad9a");
  rect(context, 6, 3, 4, 3, "#c9ad9a");
  rect(context, 4, 6, 3, 4, "#d8c4a3");
  rect(context, 4, 3, 3, 3, "#f0dfb9");
  rect(context, 2, 4, 1, 1, "#8e6d65");
}

function drawBattleMarker(context: PixelContext): void {
  rect(context, 3, 0, 2, 2, "#e8d7ae");
  rect(context, 2, 2, 4, 3, "#e8d7ae");
  rect(context, 1, 4, 6, 2, "#c8ad77");
  rect(context, 2, 6, 4, 1, "#a88c62");
  rect(context, 3, 7, 2, 1, "#536d62");
  rect(context, 3, 3, 2, 2, "#334b49");
}

function drawRescueArc(context: PixelContext): void {
  // A restrained pixel barrier, using broad stepped bands rather than a vector glow.
  for (let x = 24; x < 386; x += 8) {
    const t = (x - 205) / 181;
    const y = Math.round(94 - (1 - t * t) * 56);
    rect(context, x, y, 6, 3, "#d8c8a4");
    rect(context, x, y + 5, 6, 2, "#809989");
    if (x % 24 === 0) rect(context, x + 1, y + 9, 3, 2, "#b6b49a");
  }
  rect(context, 193, 31, 24, 3, "#e2d5b8");
  rect(context, 197, 25, 16, 3, "#e2d5b8");
  rect(context, 201, 20, 8, 3, "#e2d5b8");
}

export function createPixelIntroTextures(scene: Phaser.Scene): void {
  createCanvasTexture(scene, "underfail-title-pixel", 480, 270, drawTitleHallway);
  createCanvasTexture(scene, "underfail-name-entry-pixel", 480, 270, drawNameEntryHall);
  createCanvasTexture(scene, "opening-past-school-pixel", 480, 270, drawPastSchool);
  createCanvasTexture(scene, "opening-past-school-detail-pixel", 480, 270, drawPastSchoolDetail);
  createCanvasTexture(scene, "opening-closure-pixel", 480, 270, drawClosureDocument);
  createCanvasTexture(scene, "opening-present-pixel", 480, 270, drawPresentSchool);
  createCanvasTexture(scene, "opening-present-detail-pixel", 480, 270, drawPresentDetail);
  createCanvasTexture(scene, "opening-flower-field-pixel", 480, 270, drawFlowerField);
  createCanvasTexture(scene, "character-bully-pixel", 28, 42, drawBullySprite);
  createCanvasTexture(scene, "character-domitoriell-pixel", 28, 48, drawDomitoriellSprite);
  createCanvasTexture(scene, "promise-petal-pixel", 10, 10, drawPromisePetal);
  createCanvasTexture(scene, "battle-marker-pixel", 8, 8, drawBattleMarker);
  createCanvasTexture(scene, "rescue-arc-pixel", 410, 145, drawRescueArc);
}
