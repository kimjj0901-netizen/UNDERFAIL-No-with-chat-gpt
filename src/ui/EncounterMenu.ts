import Phaser from "phaser";

export interface EncounterCommandItem {
  label: string;
  subtitle: string;
  muted?: boolean;
}

export interface EncounterCommandRowOptions {
  centerX?: number;
  centerY?: number;
  cardWidth?: number;
  cardHeight?: number;
  gap?: number;
  depth?: number;
}

/**
 * Pixel-grid command frames shared by encounters.
 * The owning Scene retains all input and resolution logic.
 */
export function drawEncounterCommandRow(
  scene: Phaser.Scene,
  items: EncounterCommandItem[],
  selectedIndex: number,
  onSelect: (index: number) => void,
  options: EncounterCommandRowOptions = {},
): Phaser.GameObjects.GameObject[] {
  const centerX = options.centerX ?? 465;
  const centerY = options.centerY ?? 450;
  const cardWidth = options.cardWidth ?? 184;
  const cardHeight = options.cardHeight ?? 58;
  const gap = options.gap ?? 34;
  const depth = options.depth ?? 35;
  const totalWidth = items.length * cardWidth + Math.max(0, items.length - 1) * gap;
  const firstCenter = centerX - totalWidth / 2 + cardWidth / 2;
  const objects: Phaser.GameObjects.GameObject[] = [];

  items.forEach((item, index) => {
    const x = firstCenter + index * (cardWidth + gap);
    const selected = index === selectedIndex;
    const titleColor = selected ? "#f0d35d" : (item.muted ? "#858783" : "#f1eee5");
    const borderColor = selected ? 0xf0d35d : 0xdedbd2;
    const card = scene.add.rectangle(x, centerY, cardWidth, cardHeight, 0x0b0d0e, 1)
      .setStrokeStyle(selected ? 2 : 1, borderColor, 1)
      .setDepth(depth)
      .setInteractive({ useHandCursor: true });

    const titleText = (selected ? "▶ " : "") + item.label;
    const title = scene.add.text(x, centerY - 9, titleText, {
      fontFamily: "monospace",
      fontSize: "15px",
      fontStyle: "bold",
      color: titleColor,
    }).setOrigin(0.5).setDepth(depth + 1);

    const subtitle = scene.add.text(x, centerY + 13, item.subtitle, {
      fontFamily: "'Noto Sans KR', 'Malgun Gothic', monospace",
      fontSize: "10px",
      color: selected ? "#ded8c7" : (item.muted ? "#777872" : "#b9b8b0"),
    }).setOrigin(0.5).setDepth(depth + 1);

    card.on("pointerdown", () => onSelect(index));
    title.setInteractive({ useHandCursor: true }).on("pointerdown", () => onSelect(index));
    subtitle.setInteractive({ useHandCursor: true }).on("pointerdown", () => onSelect(index));
    objects.push(card, title, subtitle);
  });

  return objects;
}


export interface EncounterCommandStripOptions {
  centerX?: number;
  centerY?: number;
  width?: number;
  height?: number;
  depth?: number;
}

/** One continuous command bar for encounters that need a compact menu. */
export function drawEncounterCommandStrip(
  scene: Phaser.Scene,
  items: EncounterCommandItem[],
  selectedIndex: number,
  onSelect: (index: number) => void,
  options: EncounterCommandStripOptions = {},
): Phaser.GameObjects.GameObject[] {
  const centerX = options.centerX ?? 480;
  const centerY = options.centerY ?? 450;
  const width = options.width ?? 864;
  const height = options.height ?? 62;
  const depth = options.depth ?? 35;
  const left = Math.round(centerX - width / 2);
  const top = Math.round(centerY - height / 2);
  const segmentWidth = width / items.length;
  const objects: Phaser.GameObjects.GameObject[] = [];
  const frame = scene.add.graphics().setDepth(depth);
  frame.fillStyle(0x050a12, 0.98).fillRect(left, top, width, height);
  frame.lineStyle(2, 0xf0f1ec, 1).strokeRect(left, top, width, height);
  frame.lineStyle(1, 0xe96c59, 0.95).strokeRect(left + 5, top + 5, width - 10, height - 10);

  items.forEach((item, index) => {
    const segmentX = left + index * segmentWidth;
    const selected = index === selectedIndex;
    if (selected) {
      frame.fillStyle(0x63353a, 0.96).fillRect(segmentX + 6, top + 6, segmentWidth - 12, height - 12);
      frame.lineStyle(2, 0xffc66d, 1).strokeRect(segmentX + 6, top + 6, segmentWidth - 12, height - 12);
    }
    if (index > 0) {
      frame.lineStyle(1, 0x718596, 0.82).lineBetween(segmentX, top + 12, segmentX, top + height - 12);
    }
    const label = scene.add.text(segmentX + segmentWidth / 2, centerY,
      (selected ? "▶ " : "") + item.label, {
        fontFamily: "monospace",
        fontSize: "16px",
        fontStyle: "bold",
        color: selected ? "#ffd36f" : (item.muted ? "#8494a4" : "#f0f1ec"),
      }).setOrigin(0.5).setDepth(depth + 1);
    const hitArea = scene.add.rectangle(
      segmentX + segmentWidth / 2, centerY, segmentWidth, height, 0xffffff, 0.001,
    ).setDepth(depth + 2).setInteractive({ useHandCursor: true });
    hitArea.on("pointerdown", () => onSelect(index));
    objects.push(label, hitArea);
  });
  objects.unshift(frame);
  return objects;
}

export interface EncounterChoiceListOptions {
  left?: number;
  top?: number;
  width?: number;
  rowHeight?: number;
  fontSize?: string;
  depth?: number;
}

/**
 * Simple square-edged choice rows. Selection is shown by a marker and border,
 * not color alone. The owning Scene keeps the original choice logic.
 */
export function drawEncounterChoiceList(
  scene: Phaser.Scene,
  labels: readonly string[],
  selectedIndex: number,
  onSelect: (index: number) => void,
  options: EncounterChoiceListOptions = {},
): Phaser.GameObjects.GameObject[] {
  const left = options.left ?? 90;
  const top = options.top ?? 380;
  const width = options.width ?? 780;
  const rowHeight = options.rowHeight ?? 28;
  const fontSize = options.fontSize ?? "14px";
  const depth = options.depth ?? 35;
  const objects: Phaser.GameObjects.GameObject[] = [];

  labels.forEach((label, index) => {
    const selected = index === selectedIndex;
    const centerY = top + index * rowHeight + rowHeight / 2;
    const row = scene.add.rectangle(
      left + width / 2,
      centerY,
      width,
      Math.max(20, rowHeight - 3),
      selected ? 0x222321 : 0x080a0b,
      selected ? 1 : 0,
    )
      .setStrokeStyle(selected ? 1 : 0, selected ? 0xf0d35d : 0x080a0b, selected ? 1 : 0)
      .setDepth(depth)
      .setInteractive({ useHandCursor: true });

    const displayLabel = (selected ? "▶" : " ") + "  " + label;
    const text = scene.add.text(left + 16, centerY, displayLabel, {
      fontFamily: "'Noto Sans KR', 'Malgun Gothic', monospace",
      fontSize,
      color: selected ? "#f0d35d" : "#f1eee5",
      wordWrap: { width: width - 34 },
    })
      .setOrigin(0, 0.5)
      .setDepth(depth + 1)
      .setInteractive({ useHandCursor: true });

    const choose = (): void => onSelect(index);
    row.on("pointerdown", choose);
    text.on("pointerdown", choose);
    objects.push(row, text);
  });

  return objects;
}

export interface EncounterPanelOptions {
  centerX?: number;
  centerY?: number;
  width?: number;
  height?: number;
  depth?: number;
  fillColor?: number;
  fillAlpha?: number;
}

/**
 * A flat, square-edged panel with a hand-built border.
 * No gradient, rounded corners, or ornamental inner frame.
 */
export function drawEncounterPanel(
  scene: Phaser.Scene,
  options: EncounterPanelOptions = {},
): Phaser.GameObjects.Graphics {
  const centerX = options.centerX ?? 480;
  const centerY = options.centerY ?? 390;
  const width = options.width ?? 876;
  const height = options.height ?? 148;
  const depth = options.depth ?? 30;
  const fillColor = options.fillColor ?? 0x050607;
  const fillAlpha = options.fillAlpha ?? 1;
  const x = Math.round(centerX - width / 2);
  const y = Math.round(centerY - height / 2);
  const frame = scene.add.graphics().setDepth(depth);

  frame.fillStyle(fillColor, fillAlpha).fillRect(x, y, width, height);
  frame.fillStyle(0xf1eee5, 1);
  frame.fillRect(x, y, width, 2);
  frame.fillRect(x, y + height - 2, width, 2);
  frame.fillRect(x, y, 2, height);
  frame.fillRect(x + width - 2, y, 2, height);

  return frame;
}
