import Phaser from "phaser";
import { BootScene } from "./scenes/BootScene";
import { TitleScene } from "./scenes/TitleScene";
import { NameEntryScene } from "./scenes/NameEntryScene";
import { PrologueScene } from "./scenes/PrologueScene";
import { FlowerFieldScene } from "./scenes/FlowerFieldScene";
import { BullyBattleScene } from "./scenes/BullyBattleScene";
import { RoomScene } from "./scenes/RoomScene";
import { SecondRankEncounterScene } from "./scenes/SecondRankEncounterScene";
import { WelfareCorridorScene } from "./scenes/WelfareCorridorScene";
import { SnackCornerScene } from "./scenes/SnackCornerScene";
import { DomitoriellLivingSpaceScene } from "./scenes/DomitoriellLivingSpaceScene";
import { RegularEncounterScene } from "./scenes/RegularEncounterScene";
import { NerdstablookEncounterScene } from "./scenes/NerdstablookEncounterScene";
import { BattleScene } from "./scenes/BattleScene";
import { PrototypeEndScene } from "./scenes/PrototypeEndScene";
import { GeneralClassroomScene } from "./scenes/GeneralClassroomScene";
import { HomeEconomicsScene } from "./scenes/HomeEconomicsScene";
import { ClassroomWingScene } from "./scenes/ClassroomWingScene";
import { WaterfallEntryScene } from "./scenes/WaterfallEntryScene";
import { WaterfallContinuationScene } from "./scenes/WaterfallContinuationScene";
import "./style.css";

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: "game",
  width: 960,
  height: 540,
  backgroundColor: "#10151b",
  render: { pixelArt: true },
  dom: { createContainer: true },
  scene: [
    BootScene,
    TitleScene,
    NameEntryScene,
    PrologueScene,
    FlowerFieldScene,
    BullyBattleScene,
    RoomScene,
    SecondRankEncounterScene,
    WelfareCorridorScene,
    SnackCornerScene,
    DomitoriellLivingSpaceScene,
    RegularEncounterScene,
    NerdstablookEncounterScene,
    BattleScene,
    PrototypeEndScene,
    GeneralClassroomScene,
    HomeEconomicsScene,
    ClassroomWingScene,
    WaterfallEntryScene,
    WaterfallContinuationScene,
  ],
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
};

new Phaser.Game(config);
