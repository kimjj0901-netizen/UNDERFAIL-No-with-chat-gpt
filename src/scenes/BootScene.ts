import Phaser from "phaser";
import { createPixelPlayerLyingTexture, createPixelPlayerTexture, createPixelTitleTexture } from "../art/PixelArt";

export class BootScene extends Phaser.Scene {
  constructor() {
    super("BootScene");
  }

  preload(): void {
    // Shared original SVG assets are loaded once and reused by later Scenes.
    this.load.svg("opening-past-school", "/assets/opening/past_school.svg", { width: 960, height: 540 });
    this.load.svg("opening-closure", "/assets/opening/closure_document.svg", { width: 960, height: 540 });
    this.load.svg("opening-present", "/assets/opening/present_school.svg", { width: 960, height: 540 });
    this.load.svg("opening-flower-field", "/assets/opening/flower_field.svg", { width: 960, height: 540 });

    this.load.svg("character-bully", "/assets/characters/bully_student.svg", { width: 180, height: 240 });
    this.load.svg("character-domitoriell", "/assets/characters/domitoriell_teacher.svg", { width: 190, height: 260 });
    this.load.svg("character-proggithub", "/assets/characters/proggithub.svg", { width: 120, height: 150 });
    this.load.svg("character-second-rank", "/assets/characters/second_rank_student.svg", { width: 120, height: 170 });

    this.load.svg("promise-petal", "/assets/effects/promise_petal.svg", { width: 64, height: 64 });
    this.load.svg("battle-marker", "/assets/effects/battle_marker.svg", { width: 64, height: 64 });
    this.load.svg("rescue-arc", "/assets/effects/rescue_arc.svg", { width: 960, height: 340 });
    this.load.svg("welfare-classroom", "/assets/rooms/welfare_classroom.svg", { width: 960, height: 540 });
    this.load.svg("warm-thermos", "/assets/items/warm_thermos.svg", { width: 90, height: 110 });
    this.load.svg("welfare-corridor", "/assets/rooms/welfare_corridor.svg", { width: 960, height: 540 });
    this.load.svg("welfare-phone", "/assets/items/welfare_phone.svg", { width: 90, height: 120 });
    this.load.svg("character-nerdstablook", "/assets/characters/nerdstablook.svg", { width: 180, height: 230 });
    this.load.svg("home-economics-room", "/assets/rooms/home_economics_room.svg", { width: 960, height: 540 });
    this.load.svg("character-paprika-prototype", "/assets/characters/paprika_teacher_prototype.svg", { width: 150, height: 210 });
    this.load.svg("classroom-wing-room", "/assets/rooms/classroom_wing_room.svg", { width: 960, height: 540 });
    this.load.svg("old-wing-bridge", "/assets/rooms/old_wing_bridge.svg", { width: 960, height: 540 });
    this.load.svg("waterfall-entrance", "/assets/rooms/waterfall_entrance.svg", { width: 960, height: 540 });
    this.load.svg("waterfall-platforms", "/assets/rooms/waterfall_platforms.svg", { width: 960, height: 540 });
    this.load.svg("waterfall-observatory", "/assets/rooms/waterfall_observatory.svg", { width: 960, height: 540 });
    this.load.svg("waterfall-crystals", "/assets/rooms/waterfall_crystals.svg", { width: 960, height: 540 });
    this.load.svg("waterfall-deep-hall", "/assets/rooms/waterfall_deep_hall.svg", { width: 960, height: 540 });
    this.load.svg("waterfall-rain-room", "/assets/rooms/waterfall_rain_room.svg", { width: 960, height: 540 });
    this.load.svg("waterfall-scrap-storage", "/assets/rooms/waterfall_scrap_storage.svg", { width: 960, height: 540 });
    this.load.svg("waterfall-village", "/assets/rooms/waterfall_village.svg", { width: 960, height: 540 });
    this.load.svg("waterfall-chamber-arena", "/assets/rooms/waterfall_chamber_arena.svg", { width: 960, height: 540 });
    this.load.svg("character-top-rank-prototype", "/assets/characters/top_rank_prototype.svg", { width: 180, height: 240 });
    this.load.svg("character-potatied-prototype", "/assets/characters/potatied_prototype.svg", { width: 130, height: 190 });
    this.load.svg("character-chamber-shadow", "/assets/characters/chamber_shadow_prototype.svg", { width: 150, height: 220 });
    this.load.svg("welfare-timid", "/assets/characters/welfare_timid.svg", { width: 100, height: 120 });
    this.load.svg("welfare-rhythm", "/assets/characters/welfare_rhythm.svg", { width: 110, height: 110 });
    this.load.svg("welfare-prism", "/assets/characters/welfare_prism.svg", { width: 110, height: 110 });
    this.load.svg("welfare-sprout", "/assets/characters/welfare_sprout.svg", { width: 110, height: 110 });
    this.load.svg("welfare-echo", "/assets/characters/welfare_echo.svg", { width: 140, height: 110 });
  }

  create(): void {
    createPixelTitleTexture(this);
    createPixelPlayerTexture(this);
    createPixelPlayerLyingTexture(this);
    this.scene.start("TitleScene");
  }
}
