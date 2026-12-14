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

function drawTitleDesk(context: PixelContext): void {
  rect(context, 0, 0, 480, 270, "#343d39");
  rect(context, 0, 0, 480, 14, "#252e2b");
  rect(context, 0, 14, 480, 4, "#657067");
  rect(context, 0, 246, 480, 24, "#252d2a");
  rect(context, 0, 246, 480, 3, "#8c8a76");

  for (let y = 27; y < 244; y += 23) {
    rect(context, 0, y, 480, 1, y % 46 === 27 ? "#4b554e" : "#3c4640");
  }
  for (let x = 18; x < 480; x += 64) {
    rect(context, x, 18, 1, 226, "#414b44");
  }

  // A quiet, framed writing surface leaves negative space for the game title.
  rect(context, 19, 28, 222, 206, "#252f2d");
  rect(context, 23, 32, 214, 198, "#5d6258");
  rect(context, 27, 36, 206, 190, "#444d46");
  rect(context, 31, 40, 198, 182, "#3b4540");
  rect(context, 31, 40, 198, 2, "#85816f");
  rect(context, 31, 220, 198, 2, "#252e2b");
  rect(context, 31, 40, 2, 182, "#85816f");
  rect(context, 227, 40, 2, 182, "#252e2b");

  // The placement notice is the only foreground focal object.
  rect(context, 259, 33, 196, 211, "#202925");
  rect(context, 255, 29, 196, 211, "#a49a83");
  rect(context, 259, 33, 188, 203, "#e0d6bd");
  rect(context, 263, 37, 180, 195, "#eee5cf");
  rect(context, 263, 37, 180, 2, "#fff6e1");
  rect(context, 263, 230, 180, 2, "#b9ad93");
  rect(context, 263, 37, 2, 195, "#fff6e1");
  rect(context, 441, 37, 2, 195, "#b9ad93");
  rect(context, 430, 218, 13, 14, "#d2c6aa");
  rect(context, 430, 218, 13, 2, "#b1a58b");
  pixelText(context, "고교 배정 통지서", 281, 55, "#343b37", "bold 9px sans-serif");
  rect(context, 281, 73, 144, 2, "#817967");
  pixelText(context, "학생 성명", 281, 88, "#625e53", "7px sans-serif");
  rect(context, 281, 101, 140, 1, "#a69b83");
  pixelText(context, "배정 학교", 281, 117, "#625e53", "7px sans-serif");
  rect(context, 281, 130, 140, 1, "#a69b83");
  pixelText(context, "확인 사항", 281, 146, "#625e53", "7px sans-serif");
  rect(context, 281, 160, 140, 1, "#a69b83");
  rect(context, 281, 177, 68, 19, "#d6cbb2");
  rect(context, 357, 177, 64, 19, "#d6cbb2");
  rect(context, 281, 204, 140, 2, "#b1a58b");

  // Pencil and eraser remain secondary classroom objects.
  rect(context, 220, 194, 8, 38, "#c4a16b");
  rect(context, 222, 190, 4, 5, "#e7d2a1");
  rect(context, 220, 228, 8, 4, "#3b3832");
  rect(context, 212, 208, 6, 16, "#b7b09a");
  rect(context, 212, 208, 6, 2, "#e3dac6");
}

function drawNameEntryDesk(context: PixelContext): void {
  rect(context, 0, 0, 480, 270, "#39443d");
  rect(context, 0, 0, 480, 12, "#29332e");
  for (let y = 18; y < 270; y += 26) rect(context, 0, y, 480, 1, "#4c574b");
  for (let x = 24; x < 480; x += 58) rect(context, x, 12, 1, 258, "#414c43");

  rect(context, 42, 27, 396, 220, "#252e2a");
  rect(context, 38, 23, 396, 220, "#a89d85");
  rect(context, 42, 27, 388, 212, "#eee5cf");
  rect(context, 49, 34, 374, 198, "#e3d8c0");
  rect(context, 49, 34, 374, 2, "#faf0da");
  rect(context, 49, 230, 374, 2, "#b4a88f");
  rect(context, 49, 34, 2, 198, "#faf0da");
  rect(context, 421, 34, 2, 198, "#b4a88f");

  pixelText(context, "이야기의 첫 장", 74, 54, "#77705f", "7px sans-serif");
  rect(context, 74, 72, 326, 1, "#c1b69c");
  rect(context, 74, 190, 326, 1, "#c1b69c");
  rect(context, 74, 208, 326, 1, "#c1b69c");

  // A small pencil rests along the page edge.
  rect(context, 402, 82, 8, 116, "#b18a57");
  rect(context, 404, 74, 4, 9, "#e1d1af");
  rect(context, 402, 198, 8, 7, "#4b4032");
  rect(context, 403, 205, 6, 3, "#252925");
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
  rect(context, 0, 0, 480, 270, "#b9b8a7");
  rect(context, 0, 0, 480, 102, "#c6c8b8");
  rect(context, 0, 102, 480, 38, "#a7ad9c");
  rect(context, 0, 140, 480, 130, "#7b846e");
  rect(context, 0, 188, 480, 82, "#68745f");
  rect(context, 0, 188, 480, 3, "#9b9d7d");

  // The former school is shown as an ordinary, welcoming place.
  rect(context, 102, 66, 275, 113, "#5c6257");
  rect(context, 110, 58, 259, 121, "#d0c5a7");
  rect(context, 110, 58, 259, 9, "#6c685b");
  rect(context, 95, 86, 289, 12, "#91856c");
  rect(context, 121, 103, 44, 44, "#647a7c");
  rect(context, 127, 109, 32, 32, "#b8c1b0");
  rect(context, 181, 103, 44, 44, "#647a7c");
  rect(context, 187, 109, 32, 32, "#b8c1b0");
  rect(context, 254, 103, 44, 44, "#647a7c");
  rect(context, 260, 109, 32, 32, "#b8c1b0");
  rect(context, 314, 103, 44, 44, "#647a7c");
  rect(context, 320, 109, 32, 32, "#b8c1b0");
  rect(context, 121, 123, 44, 3, "#536768");
  rect(context, 181, 123, 44, 3, "#536768");
  rect(context, 254, 123, 44, 3, "#536768");
  rect(context, 314, 123, 44, 3, "#536768");
  rect(context, 226, 126, 36, 53, "#4c5550");
  rect(context, 232, 133, 24, 46, "#33413d");
  rect(context, 244, 146, 2, 2, "#d7c9a7");

  // Courtyard trees and low benches frame the students.
  rect(context, 18, 87, 8, 93, "#64513d");
  rect(context, 4, 66, 42, 42, "#687a62");
  rect(context, 11, 56, 29, 27, "#819076");
  rect(context, 442, 88, 8, 91, "#64513d");
  rect(context, 428, 65, 44, 43, "#687a62");
  rect(context, 435, 56, 30, 29, "#819076");
  rect(context, 30, 179, 72, 5, "#9d8059");
  rect(context, 35, 184, 5, 19, "#554b3b");
  rect(context, 93, 184, 5, 19, "#554b3b");
  rect(context, 382, 179, 66, 5, "#9d8059");
  rect(context, 387, 184, 5, 19, "#554b3b");
  rect(context, 440, 184, 5, 19, "#554b3b");

  drawStudent(context, 80, 197, "#687e82", "#393a3b", 1);
  drawStudent(context, 166, 194, "#8c6956", "#493a34", 2);
  drawStudent(context, 274, 196, "#566f62", "#383c3a", 3);
  drawStudent(context, 366, 197, "#6c7180", "#403934", 0);
}

function drawPastSchoolDetail(context: PixelContext): void {
  rect(context, 0, 0, 480, 270, "#aeb5a5");
  rect(context, 0, 0, 480, 128, "#c5c8b8");
  rect(context, 0, 128, 480, 142, "#7d866f");
  rect(context, 0, 190, 480, 80, "#66735f");
  rect(context, 42, 42, 396, 104, "#777463");
  rect(context, 48, 48, 384, 92, "#b8b09a");
  rect(context, 66, 62, 102, 62, "#71817b");
  rect(context, 73, 68, 88, 50, "#d4c9ac");
  rect(context, 184, 62, 102, 62, "#71817b");
  rect(context, 191, 68, 88, 50, "#d4c9ac");
  rect(context, 302, 62, 118, 62, "#71817b");
  rect(context, 309, 68, 106, 50, "#d4c9ac");

  // The three small groups suggest different interests without assigning the protagonist a path.
  drawStudent(context, 112, 158, "#71858b", "#373b3c", 1);
  drawStudent(context, 230, 155, "#98735c", "#493933", 2);
  drawStudent(context, 350, 158, "#607b67", "#363a37", 3);
  rect(context, 93, 196, 34, 3, "#d4c4a1");
  rect(context, 211, 196, 37, 3, "#d4c4a1");
  rect(context, 333, 196, 42, 3, "#d4c4a1");
  rect(context, 25, 230, 430, 4, "#515e51");
  rect(context, 25, 234, 430, 36, "#747f68");
}

function drawClosureDocument(context: PixelContext): void {
  rect(context, 0, 0, 480, 270, "#303a38");
  for (let y = 12; y < 270; y += 22) rect(context, 0, y, 480, 1, "#37423e");
  rect(context, 29, 22, 420, 232, "#202b29");
  rect(context, 24, 17, 420, 232, "#8e846f");
  rect(context, 28, 21, 412, 224, "#e1d5b8");
  rect(context, 34, 27, 400, 212, "#eee4cb");
  rect(context, 40, 33, 388, 200, "#dbd0b5");
  pixelText(context, "폐교 확인서", 180, 42, "#343a36", "bold 12px serif");
  rect(context, 75, 64, 300, 2, "#837965");
  pixelText(context, "성적 부진으로 인한 폐교 확인서", 76, 73, "#4b4c43", "bold 8px sans-serif");
  pixelText(context, "합주곡 혼합고등학교", 76, 88, "#716955", "7px sans-serif");

  // A small group photograph remains the visual center of the document.
  rect(context, 73, 111, 142, 91, "#786d59");
  rect(context, 78, 116, 132, 81, "#a7a58e");
  rect(context, 84, 121, 120, 37, "#b8b9a8");
  rect(context, 84, 158, 120, 34, "#65735f");
  rect(context, 104, 131, 82, 28, "#747967");
  rect(context, 111, 133, 68, 21, "#c5b99a");
  rect(context, 121, 137, 5, 7, "#423f38");
  rect(context, 143, 137, 5, 7, "#423f38");
  rect(context, 165, 137, 5, 7, "#423f38");
  for (const x of [102, 121, 140, 159, 178, 193]) {
    rect(context, x, 165, 7, 9, "#343c3a");
    rect(context, x + 1, 162, 5, 4, "#c49a77");
  }

  // Administrative lines and a red stamped mark.
  pixelText(context, "확인 항목", 239, 113, "#464940", "bold 7px sans-serif");
  for (let i = 0; i < 4; i += 1) {
    rect(context, 239, 130 + i * 15, 5, 5, "#8d816a");
    rect(context, 249, 132 + i * 15, 113, 1, "#9f947b");
  }
  rect(context, 75, 213, 300, 1, "#978b72");
  rect(context, 75, 222, 180, 1, "#978b72");
  rect(context, 350, 176, 57, 48, "#a44c43");
  rect(context, 356, 182, 45, 36, "#e0d1b3");
  rect(context, 360, 186, 37, 28, "#a44c43");
  pixelText(context, "확인", 366, 195, "#f0dfc4", "bold 8px serif");

  // Only a sleeve and hand enter the frame; no face or identity is shown.
  rect(context, 416, 0, 64, 71, "#253a40");
  rect(context, 409, 8, 71, 54, "#344c50");
  rect(context, 402, 48, 52, 21, "#c3a27f");
  rect(context, 394, 58, 47, 20, "#d2b18c");
  rect(context, 389, 72, 38, 10, "#b88f70");
  rect(context, 408, 35, 9, 29, "#bca879");
  rect(context, 400, 33, 25, 8, "#d4c39e");

  // The tear drops on the paper are small and secondary to the photograph.
  rect(context, 205, 94, 3, 5, "#aabfc0");
  rect(context, 202, 99, 5, 2, "#aabfc0");
  rect(context, 219, 101, 2, 4, "#aabfc0");
  rect(context, 217, 105, 4, 2, "#aabfc0");
}

function drawPresentSchool(context: PixelContext): void {
  rect(context, 0, 0, 480, 270, "#8c958c");
  rect(context, 0, 0, 480, 110, "#a9b0a6");
  rect(context, 0, 110, 480, 65, "#7b887f");
  rect(context, 0, 175, 480, 95, "#505f58");
  rect(context, 120, 46, 282, 137, "#3e4d48");
  rect(context, 129, 38, 264, 145, "#6b756a");
  rect(context, 144, 51, 234, 119, "#58675f");
  rect(context, 144, 51, 234, 7, "#394a45");
  rect(context, 162, 76, 38, 53, "#313f3c");
  rect(context, 210, 76, 38, 53, "#313f3c");
  rect(context, 296, 76, 38, 53, "#313f3c");
  rect(context, 344, 76, 23, 53, "#313f3c");
  rect(context, 162, 76, 38, 3, "#a1a18f");
  rect(context, 210, 76, 38, 3, "#a1a18f");
  rect(context, 296, 76, 38, 3, "#a1a18f");
  rect(context, 344, 76, 23, 3, "#a1a18f");
  rect(context, 262, 111, 31, 72, "#34443e");
  rect(context, 275, 119, 3, 3, "#c5b58f");

  // Gate bars establish distance and restriction without a supernatural motif.
  rect(context, 0, 181, 480, 7, "#263631");
  rect(context, 0, 187, 480, 4, "#9c9b84");
  for (let x = 12; x < 480; x += 32) {
    rect(context, x, 184, 4, 76, "#283833");
    rect(context, x + 1, 186, 1, 70, "#788276");
  }
  rect(context, 0, 257, 480, 13, "#35443d");

  // The notice sits in the foreground, aligned with the protagonist's point of view.
  rect(context, 20, 137, 166, 121, "#27312d");
  rect(context, 16, 133, 166, 121, "#9c9078");
  rect(context, 20, 137, 158, 113, "#e0d4b9");
  rect(context, 26, 143, 146, 101, "#eee4cd");
  pixelText(context, "고교 배정 통지서", 39, 153, "#3a413b", "bold 8px sans-serif");
  rect(context, 39, 169, 116, 2, "#948a73");
  for (let i = 0; i < 4; i += 1) rect(context, 39, 183 + i * 11, 116 - (i % 2) * 18, 1, "#a49a82");
  rect(context, 39, 229, 53, 7, "#c8b99a");
  rect(context, 100, 229, 55, 7, "#c8b99a");
}

function drawPresentDetail(context: PixelContext): void {
  rect(context, 0, 0, 480, 270, "#929a90");
  rect(context, 0, 0, 480, 116, "#b2b7a9");
  rect(context, 0, 116, 480, 154, "#4c5b53");
  rect(context, 36, 27, 408, 154, "#37473f");
  rect(context, 43, 34, 394, 140, "#737d70");
  rect(context, 55, 46, 370, 115, "#58675e");
  rect(context, 55, 46, 370, 5, "#36453e");
  for (let x = 75; x < 425; x += 45) {
    rect(context, x, 65, 25, 66, "#303f3a");
    rect(context, x + 2, 67, 21, 62, "#68776d");
    rect(context, x + 11, 67, 2, 62, "#404f48");
  }
  rect(context, 0, 186, 480, 6, "#293832");
  for (let x = 9; x < 480; x += 30) {
    rect(context, x, 191, 4, 79, "#2b3933");
    rect(context, x + 1, 193, 1, 72, "#879082");
  }
  // Closer framing makes the school gate feel larger than the player.
  rect(context, 282, 115, 174, 142, "#27312d");
  rect(context, 276, 109, 174, 142, "#9a8f78");
  rect(context, 282, 115, 162, 130, "#e5dac1");
  rect(context, 288, 121, 150, 118, "#f0e6d0");
  pixelText(context, "배정 통지서", 310, 136, "#3c423c", "bold 9px sans-serif");
  rect(context, 310, 154, 119, 2, "#938975");
  for (let i = 0; i < 5; i += 1) rect(context, 310, 169 + i * 12, 118 - (i % 2) * 13, 1, "#a49a83");
  rect(context, 310, 226, 52, 6, "#c7b99d");
  rect(context, 368, 226, 61, 6, "#c7b99d");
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
  rect(context, 0, 0, 480, 270, "#aeb6a7");
  rect(context, 0, 0, 480, 98, "#c1c5b5");
  rect(context, 0, 98, 480, 37, "#a0aa96");
  rect(context, 0, 135, 480, 54, "#718368");
  rect(context, 0, 189, 480, 81, "#445d48");
  rect(context, 0, 189, 480, 4, "#849074");
  rect(context, 0, 241, 480, 29, "#354b3d");

  // A low, open patch leaves room for the protagonist's lying pose.
  rect(context, 105, 183, 92, 49, "#536746");
  rect(context, 116, 190, 70, 32, "#71815b");
  rect(context, 122, 196, 58, 21, "#7c8861");
  rect(context, 112, 224, 79, 3, "#40573f");

  // Flowers are grouped around the clearing rather than scattered as decoration.
  drawFlower(context, 38, 158, "#d6c5aa", "#877d61", 42);
  drawFlower(context, 83, 180, "#9da9bc", "#ddc99b", 34);
  drawFlower(context, 210, 160, "#d3b2a9", "#e2c99d", 49);
  drawFlower(context, 270, 172, "#c0b4d0", "#e3d2ad", 38);
  drawFlower(context, 336, 157, "#d2c69f", "#7f765e", 51);
  drawFlower(context, 420, 181, "#b3c0a4", "#e3d2ad", 37);
  drawFlower(context, 16, 217, "#c5b5a8", "#e4d2a9", 27);
  drawFlower(context, 232, 218, "#b6c1a3", "#d9c59a", 31);
  drawFlower(context, 385, 220, "#c8b2bd", "#e0c99c", 29);

  // Low stems and broad leaves establish a foreground layer.
  for (let x = 0; x < 480; x += 24) {
    rect(context, x, 255 - (x % 3) * 4, 2, 15 + (x % 4) * 2, "#344b3b");
    rect(context, x + 2, 262 - (x % 2) * 4, 9, 3, "#526b48");
  }
  rect(context, 0, 268, 480, 2, "#293c32");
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
  createCanvasTexture(scene, "underfail-title-pixel", 480, 270, drawTitleDesk);
  createCanvasTexture(scene, "underfail-name-entry-pixel", 480, 270, drawNameEntryDesk);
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
