import Phaser from "phaser";
import { GameInput } from "../input/GameInput";
import { GameSession } from "../state/GameSession";

type TargetId = "solo" | "pair" | "power" | "reflect" | "resonance" | "note" | "paper" | "snack" | "return" | "reactiveProp" | "largePatrol" | "tilePath" | "secretDoor" | "oldWingExit";
type Target = {id:TargetId;label:string;x:number;y:number;radius:number};
type Dialogue = {speaker:string;lines:readonly string[];page:number;choices?:readonly string[];choiceIndex:number;onChoice?:(index:number)=>void};
const TECH = [
  {id:"power" as const, target:"power" as const, label:"전원 표식", x:250, station:"power", response:"표시등이 차례로 켜졌다."},
  {id:"reflect" as const, target:"reflect" as const, label:"반사 표식", x:480, station:"reflect", response:"거울판에 빛이 정확히 되돌아왔다."},
  {id:"resonance" as const, target:"resonance" as const, label:"공명 표식", x:710, station:"resonance", response:"바닥의 가느다란 선이 낮은 진동에 맞춰 빛났다."},
] as const;

export class ClassroomWingScene extends Phaser.Scene {
  private x=480; private y=460; private controls!:GameInput; private player!:Phaser.GameObjects.Image;
  private prompt!:Phaser.GameObjects.Text; private status!:Phaser.GameObjects.Text;
  private targets:Target[]=[]; private nearest?:Target; private dialogue?:Dialogue;
  private dialogueObjects:Phaser.GameObjects.GameObject[]=[];
  private miniActive=false; private miniObjects:Phaser.GameObjects.GameObject[]=[];
  private tileMode=false; private tileObjects:Phaser.GameObjects.GameObject[]=[];
  private tileCursorX=0; private tileCursorY=2; private tileCursor?:Phaser.GameObjects.Rectangle;
  private propBody?:Phaser.GameObjects.Arc;
  private marker?:Phaser.GameObjects.Rectangle; private miniInfo?:Phaser.GameObjects.Text;
  private position=0; private direction=1; private round=0; private score=0;

  constructor(){super("ClassroomWingScene");}

  create():void{
    this.add.image(480,270,"classroom-wing-room").setDisplaySize(960,540).setDepth(0);
    this.drawForeground();
    this.player=this.add.image(this.x,this.y,"character-player").setDisplaySize(42,63).setDepth(24);
    this.prompt=this.add.text(480,493,"",{fontFamily:"'Noto Sans KR', sans-serif",fontSize:"12px",color:"#ead5a7",backgroundColor:"#101c21",padding:{x:10,y:6}}).setOrigin(0.5).setDepth(42);
    this.status=this.add.text(480,72,"",{fontFamily:"monospace",fontSize:"10px",color:"#e4d4b1",backgroundColor:"#223831",padding:{x:8,y:5}}).setOrigin(0.5).setDepth(35);
    this.targets=[
      {id:"solo",label:"혼자 순찰하는 학생",x:310,y:370,radius:90},
      {id:"pair",label:"짝을 이룬 순찰 학생들",x:650,y:370,radius:90},
      {id:"power",label:"전원 표식",x:250,y:214,radius:75},
      {id:"reflect",label:"반사 표식",x:480,y:214,radius:75},
      {id:"resonance",label:"공명 표식",x:710,y:214,radius:75},
      {id:"note",label:"SANZ의 기술 메모",x:110,y:214,radius:80},
      {id:"paper",label:"종이 공 굴리기",x:820,y:454,radius:85},
      {id:"snack",label:"간이 간식 판매대",x:842,y:170,radius:82},
      {id:"return",label:"가정실로 돌아가기",x:72,y:454,radius:78},
      {id:"reactiveProp",label:"과하게 반응하는 교구",x:470,y:370,radius:82},
      {id:"largePatrol",label:"큰 순찰자",x:760,y:370,radius:86},
      {id:"tilePath",label:"색이 바뀌는 타일 경로",x:480,y:275,radius:76},
      {id:"secretDoor",label:"벽 가장자리의 작은 문",x:900,y:282,radius:70},
      {id:"oldWingExit",label:"물이 흐르는 구관으로",x:900,y:454,radius:84},
    ];
    this.controls=new GameInput(this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN,()=>{this.clearDialogue();this.clearMini();});
    this.refreshStatus();this.updateNearest();
    if(!GameSession.inspect("classroom-wing-arrival"))this.open("내레이션",[
      "가정실을 지나 연결 복도로 들어왔다. 사물함과 작은 순찰 표식이 길게 이어진다.",
      "복도 안쪽에는 SANZ가 점검하던 연결 장치가 있고, 창가에는 종이 공 굴리기 놀이가 마련되어 있다.",
      "순찰 학생, 장치, 놀이와 간식 판매대를 살펴볼 수 있다."
    ]);
    this.cameras.main.fadeIn(250,0,0,0);
  }

  update(_time:number,delta:number):void{
    if(this.dialogue){this.handleDialogue();return;}
    if(this.tileMode){this.updateTilePuzzle();return;}
    if(this.miniActive){this.updateMini(delta);return;}
    const speed=184*Math.min(delta,40)/1000;let dx=0;let dy=0;
    if(this.controls.isDown("LEFT"))dx-=1;if(this.controls.isDown("RIGHT"))dx+=1;
    if(this.controls.isDown("UP"))dy-=1;if(this.controls.isDown("DOWN"))dy+=1;
    if(dx||dy){const len=Math.hypot(dx,dy)||1;this.x=Phaser.Math.Clamp(this.x+dx/len*speed,42,918);this.y=Phaser.Math.Clamp(this.y+dy/len*speed,166,478);if(dx)this.player.setFlipX(dx<0);this.player.setPosition(this.x,this.y);}
    this.updateNearest();
    if(this.controls.justPressed("INTERACT")||this.controls.justPressed("CONFIRM"))this.interact();
  }

  private drawForeground():void{
    const g=this.add.graphics().setDepth(8);
    for(let i=0;i<5;i++){const x=42+i*176;g.fillStyle(0x1d2d32,0.95).fillRoundedRect(x,72,146,174,6);g.lineStyle(2,0xa89570,0.7).strokeRoundedRect(x,72,146,174,6);g.fillStyle(0x536c65,0.55).fillRoundedRect(x+12,84,122,150,3);}
    g.fillStyle(0x18282c,0.96).fillRoundedRect(42,104,148,148,7);g.lineStyle(2,0xbba77f,0.85).strokeRoundedRect(42,104,148,148,7);
    this.add.text(116,126,"SANZ LINK",{fontFamily:"monospace",fontSize:"10px",color:"#ead5a7"}).setOrigin(0.5).setDepth(9);
    g.fillStyle(0x172629,0.96).fillRoundedRect(750,98,170,116,7);g.lineStyle(2,0xbba77f,0.8).strokeRoundedRect(750,98,170,116,7);
    this.add.text(835,116,"간이 판매대",{fontFamily:"'Noto Serif KR', serif",fontSize:"13px",color:"#f1ead7"}).setOrigin(0.5).setDepth(9);
    this.add.image(812,170,"welfare-sprout").setDisplaySize(38,38).setDepth(10);
    this.add.text(860,170,"간식",{fontFamily:"'Noto Sans KR', sans-serif",fontSize:"12px",color:"#e5d6b5"}).setOrigin(0.5).setDepth(10);
    this.add.image(310,330,"welfare-prism").setDisplaySize(62,62).setAlpha(0.86).setDepth(13);
    this.add.image(650,330,"welfare-echo").setDisplaySize(78,62).setAlpha(0.86).setDepth(13);
    this.propBody=this.add.circle(470,356,22,0xb5a078,0.96).setStrokeStyle(3,0xe3d2aa,0.9).setDepth(15);
    this.add.circle(463,351,3,0x263b35,1).setDepth(16);
    this.add.circle(477,351,3,0x263b35,1).setDepth(16);
    this.add.text(470,394,"반응형 교구",{fontFamily:"'Noto Sans KR', sans-serif",fontSize:"10px",color:"#f1ead7"}).setOrigin(0.5).setDepth(17);
    this.add.rectangle(900,280,28,94,0x182629,0.98).setStrokeStyle(2,0xbba77f,0.86).setDepth(11);
    this.add.text(900,230,"?",{fontFamily:"serif",fontSize:"20px",color:"#d9c28e"}).setOrigin(0.5).setDepth(12);
    this.add.text(480,30,"일반 교실 · 연결 복도",{fontFamily:"'Noto Serif KR', serif",fontSize:"20px",color:"#f1ead7",stroke:"#14252a",strokeThickness:4}).setOrigin(0.5).setDepth(32);
    this.add.text(480,522,"이동: 방향키 / WASD · 조사: E / Z / ENTER",{fontFamily:"monospace",fontSize:"10px",color:"#b8c1b2"}).setOrigin(0.5).setDepth(40);
  }

  private refreshStatus():void{
    const s=GameSession.get();const encounters=s.welfareEncounterResults;
    this.status.setText(`SANZ 장치 ${s.classroomTechPuzzleStep}/3 · 순찰 ${Number(Boolean(encounters.watchfulPrism))+Number(Boolean(encounters.echoPair))+Number(Boolean(encounters.largePatrol))}/3 · 타일 ${s.classroomTilePuzzleStep}/5 · 종이 공 ${s.classroomPaperBallBestScore}/3`);
  }
  private updateNearest():void{
    let best=Infinity;let nearest:Target|undefined;
    for(const t of this.targets){const d=Phaser.Math.Distance.Between(this.x,this.y,t.x,t.y);if(d<=t.radius&&d<best){best=d;nearest=t;}}
    this.nearest=nearest;this.prompt.setText(nearest?`E / Z / ENTER  ${nearest.label} 조사하기`:"");
  }

  private interact():void{
    const t=this.nearest;if(!t)return;
    if(t.id==="return"){this.open("가정실 방향",["가정실로 돌아갈 수 있다. 복도에서 해결한 일은 이번 실행 동안 유지된다."],["돌아간다","조금 더 둘러본다"],c=>{if(c===0)this.scene.start("HomeEconomicsScene");});return;}
    if(t.id==="oldWingExit"){
      if(!GameSession.get().welfareEncounterResults.paprika){
        this.open("오래된 연결문",["가정실의 마지막 실습 평가가 아직 끝나지 않았다.","파프리카와의 대화를 마친 뒤 이 길을 살펴보자."]);
      }else{
        this.scene.start("WaterfallEntryScene");
      }
      return;
    }
    if(t.id==="reactiveProp"){this.interactReactiveProp();return;}
    if(t.id==="largePatrol"){
      const previous=GameSession.get().welfareEncounterResults.largePatrol;
      if(previous){this.open("큰 순찰자",previous==="peaceful"?["큰 순찰자는 길을 비켜 둔 채 고개를 끄덕인다."]:["큰 순찰자는 아직 혼자 생각할 시간이 필요한 듯하다."]);return;}
      this.scene.start("RegularEncounterScene",{enemyId:"largePatrol",returnScene:"ClassroomWingScene",backgroundKey:"classroom-wing-room"});return;
    }
    if(t.id==="tilePath"){this.startTilePuzzle();return;}
    if(t.id==="secretDoor"){
      const outcome=GameSession.get().welfareEncounterResults.secretMote;
      if(outcome){this.open("숨겨진 문",outcome==="peaceful"?["메아리는 오래된 학교의 짧은 안내 방송을 들려주었다."]:["메아리는 더 안쪽에서 조용히 빛나고 있다."]);return;}
      this.open("숨겨진 문",["벽 가장자리의 얇은 선이 문처럼 벌어진다.","안쪽에서 작은 목소리가 들린다. [PROTOTYPE]"],["조용히 안으로 들어간다","문을 닫는다"],choice=>{
        if(choice===0){
          GameSession.markClassroomSecretRoomVisited();
          this.scene.start("RegularEncounterScene",{enemyId:"secretMote",returnScene:"ClassroomWingScene",backgroundKey:"classroom-wing-room"});
        }
      });return;
    }
    if(t.id==="solo"||t.id==="pair"){
      const enemyId=t.id==="solo"?"watchfulPrism":"echoPair";const previous=GameSession.get().welfareEncounterResults[enemyId];
      if(previous){this.open("복도 순찰",previous==="peaceful"?["이전 대화 이후 순찰 학생은 한결 느긋해졌다.","당신이 지나갈 수 있도록 옆으로 비켜선다."]:["순찰 학생은 아직 거리를 둔다.","지금은 더 가까이 다가가려 하지 않는다."]);return;}
      this.scene.start("RegularEncounterScene",{enemyId,withCompanion:t.id==="pair",returnScene:"ClassroomWingScene",backgroundKey:"classroom-wing-room"});return;
    }
    if(t.id==="note"){const first=GameSession.inspect("classroom-tech-hint");this.open("SANZ의 기술 메모",first?["메모에는 세 개의 간단한 표시가 그려져 있다.","전원을 먼저 켜고, 반사판을 표식에 맞춘 다음, 마지막에 공명을 확인한다.","장치의 세 표식을 그 순서대로 조사하면 된다. [PROTOTYPE]"]:["전원 → 반사 → 공명.","SANZ의 메모는 짧지만 순서가 분명하다."]);return;}
    if(t.id==="power"||t.id==="reflect"||t.id==="resonance"){this.useTech(t.id);return;}
    if(t.id==="paper"){this.open("종이 공 굴리기",["작은 종이 공을 굴려 표시된 구역 안에 멈추게 하는 놀이인 듯하다.","움직이는 표식이 금색 구역에 들어왔을 때 확정하면 점수를 얻는다.","세 번 시도하고, 두 번 이상 성공하면 작은 보상이 있다. [PROTOTYPE]"],["참여한다","규칙을 다시 듣는다","그만둔다"],c=>{if(c===0)this.startMini();else if(c===1)this.open("종이 공 굴리기",["표식이 움직이는 동안 확정한다.","세 번의 시도가 끝나면 결과가 기록된다."],["시작한다","그만둔다"],v=>{if(v===0)this.startMini();});});return;}
    if(t.id==="snack"){const s=GameSession.get();this.open("간이 간식 판매대",[`임시 교환권: ${s.prototypeCredits}개 · 작은 간식: ${s.inventory.classroomSnack??0}개`,"작은 간식 한 개는 임시 교환권 2개다. [PROTOTYPE]"],["작은 간식 구매","돌아가기"],c=>{if(c!==0)return;const result=GameSession.purchasePrototypeItem("classroomSnack",2);this.open("간이 간식 판매대",[result==="purchased"?"작은 간식 한 개를 받았다.":result==="insufficient-funds"?"임시 교환권이 부족하다. 소지품과 잔액은 그대로다.":"지금은 구매할 수 없다."]);});}
  }

  private interactReactiveProp():void{
    const state=GameSession.get();
    if(state.reactivePropCalmed){this.open("반응형 교구",["교구는 이제 조용히 제자리에 앉아 있다."]);return;}
    this.open("반응형 교구",[
      state.reactivePropTouchCount===0?"작은 교구는 손길을 기다리는 듯 몸을 살짝 기울인다.":state.reactivePropTouchCount>=3?"교구는 너무 신이 나서 제자리에서 통통 튄다. 잠깐 쉬게 해 주자.":"교구는 조금 더 크게 흔들리며 반응한다.",
      "어떻게 할까?"
    ],["살짝 쓰다듬는다","멈추고 기다린다","거리를 둔다"],choice=>{
      const action=choice===0?"touch":choice===1?"pause":"distance";
      const result=GameSession.recordReactivePropAction(action);
      if(this.propBody)this.tweens.add({targets:this.propBody,scaleX:result==="overexcited"?1.7:1.2,scaleY:result==="overexcited"?0.7:0.9,yoyo:true,repeat:result==="overexcited"?3:1,duration:130,ease:"Sine.InOut"});
      this.refreshStatus();
      this.open("반응형 교구",result==="overexcited"
        ?["교구가 신나게 흔들리다가 잠깐 멈춘다.","이제 그만 쓰다듬고 진정할 시간을 주자."]
        :result==="settled"
          ?["당신이 거리를 두자 교구는 천천히 움직임을 멈춘다.","작은 표시등이 한 번 반짝이고 조용해졌다."]
          :["교구는 손길에 기분 좋게 반응한다.","너무 오래 계속하면 더 크게 반응할지도 모른다."]);
    });
  }

  private startTilePuzzle():void{
    if(GameSession.get().classroomTilePuzzleSolved){this.open("타일 경로",["타일은 이미 안전한 순서로 정렬되어 있다."]);return;}
    const route=[[0,2],[1,2],[1,1],[2,1],[2,0]] as const;
    const step=GameSession.get().classroomTilePuzzleStep;
    const pos=route[Math.max(0,step-1)]??route[0];
    this.tileCursorX=pos[0];this.tileCursorY=pos[1];this.tileMode=true;this.player.setVisible(false);
    this.drawTilePuzzle();
  }

  private drawTilePuzzle():void{
    this.clearTileObjects();
    const panel=this.add.rectangle(480,292,520,370,0x0a171b,0.98).setStrokeStyle(2,0xc5b184,0.98).setDepth(70);
    const title=this.add.text(480,128,"타일 경로 퍼즐 · [PROTOTYPE]",{fontFamily:"'Noto Serif KR', serif",fontSize:"16px",color:"#f1ead7"}).setOrigin(0.5).setDepth(71);
    const detail=GameSession.get().classroomTilePuzzleMistakes>=2
      ?"힌트: 왼쪽 아래에서 시작해 오른쪽으로, 위로, 오른쪽으로, 다시 위로 이동한다."
      :"방향키로 타일을 옮기고 Z / ENTER로 발판을 확인하자.";
    const help=this.add.text(480,162,detail,{fontFamily:"'Noto Sans KR', sans-serif",fontSize:"12px",color:"#c9d1c3",wordWrap:{width:440},align:"center"}).setOrigin(0.5).setDepth(71);
    this.tileObjects.push(panel,title,help);
    for(let y=0;y<3;y++)for(let x=0;x<3;x++){
      const tile=this.add.rectangle(370+x*110,220+y*90,78,62,(x+y)%2===0?0x455c55:0x344b48,1).setStrokeStyle(2,0x95a493,0.8).setDepth(72);
      this.tileObjects.push(tile);
      this.tileObjects.push(this.add.text(tile.x,tile.y,["◇","○","△"][(x+y)%3],{fontFamily:"serif",fontSize:"20px",color:"#d9c89e"}).setOrigin(0.5).setDepth(73));
    }
    this.tileCursor=this.add.rectangle(370+this.tileCursorX*110,220+this.tileCursorY*90,86,70,0x000000,0).setStrokeStyle(3,0xf0d28f,1).setDepth(74);
    this.tileObjects.push(this.tileCursor);
    this.tileObjects.push(this.add.text(480,368,`확인한 발판: ${GameSession.get().classroomTilePuzzleStep}/5 · 실패: ${GameSession.get().classroomTilePuzzleMistakes}`,{fontFamily:"monospace",fontSize:"11px",color:"#e4d4b1"}).setOrigin(0.5).setDepth(73));
    this.tileObjects.push(this.add.text(480,410,"X / SHIFT 취소",{fontFamily:"monospace",fontSize:"10px",color:"#aeb9aa"}).setOrigin(0.5).setDepth(73));
  }

  private updateTilePuzzle():void{
    let moved=false;
    if(this.controls.justPressed("LEFT")){this.tileCursorX=Math.max(0,this.tileCursorX-1);moved=true;}
    else if(this.controls.justPressed("RIGHT")){this.tileCursorX=Math.min(2,this.tileCursorX+1);moved=true;}
    else if(this.controls.justPressed("UP")){this.tileCursorY=Math.max(0,this.tileCursorY-1);moved=true;}
    else if(this.controls.justPressed("DOWN")){this.tileCursorY=Math.min(2,this.tileCursorY+1);moved=true;}
    if(moved){this.tileCursor?.setPosition(370+this.tileCursorX*110,220+this.tileCursorY*90);return;}
    if(this.controls.justPressed("CANCEL")){this.tileMode=false;this.clearTileObjects();this.player.setVisible(true);return;}
    if(!this.controls.justPressed("CONFIRM"))return;
    const result=GameSession.advanceClassroomTile(this.tileCursorX,this.tileCursorY);this.refreshStatus();
    if(result==="advanced"){
      this.drawTilePuzzle();
    }else if(result==="incorrect"){this.tileCursorX=0;this.tileCursorY=2;this.drawTilePuzzle();}
    else if(result==="solved"){this.tileMode=false;this.clearTileObjects();this.player.setVisible(true);this.open("타일 경로",["발판의 빛이 길을 따라 이어진다.","통로 가장자리의 잠금 장치가 해제되었다. [PROTOTYPE]"]);}
  }
  private clearTileObjects():void{for(const o of this.tileObjects)o.destroy();this.tileObjects=[];this.tileCursor=undefined;}

  private useTech(id:"power"|"reflect"|"resonance"):void{
    const station=TECH.find(t=>t.station===id);if(!station)return;
    const result=GameSession.useClassroomTechStation(id);this.refreshStatus();
    if(result==="already-solved"){this.open("연결 장치",["장치는 이미 안정적으로 작동하고 있다."]);return;}
    if(result==="incorrect"){const mistakes=GameSession.get().classroomTechPuzzleMistakes;this.open("연결 장치",mistakes>=2?["표식이 잠깐 꺼졌다.","[힌트] 전원 → 반사 → 공명 순서를 따라가 보자."]:["장치가 짧게 울리고 원래 상태로 돌아왔다.","SANZ의 메모를 확인해 보자."]);return;}
    if(result==="advanced"){this.open("연결 장치",[station.response,"다음 표식이 낮게 반응한다."]);return;}
    if(result==="solved"){this.open("연결 장치",[station.response,"복도의 바닥 표식이 하나로 이어졌다. [PROTOTYPE]"]);return;}
  }

  private startMini():void{this.miniActive=true;this.round=0;this.score=0;this.position=0;this.direction=1;this.player.setVisible(false);this.prompt.setText("Z / ENTER 확정 · X 취소");this.drawMini();}
  private drawMini():void{
    this.clearMiniObjects();
    const panel=this.add.rectangle(480,292,620,238,0x0b171b,0.98).setStrokeStyle(2,0xc5b184,0.98).setDepth(60);
    const title=this.add.text(480,204,"종이 공 굴리기 · [PROTOTYPE]",{fontFamily:"'Noto Serif KR', serif",fontSize:"17px",color:"#f1ead7"}).setOrigin(0.5).setDepth(61);
    const track=this.add.rectangle(480,302,490,22,0x344b48,1).setStrokeStyle(1,0x9aaa98,0.9).setDepth(61);
    const goal=this.add.rectangle(235+490*0.72,302,52,32,0xc5b184,0.32).setStrokeStyle(2,0xd9c28e,0.96).setDepth(62);
    this.marker=this.add.rectangle(235,302,7,44,0xf1ead7,1).setDepth(63);
    this.miniInfo=this.add.text(480,358,"",{fontFamily:"monospace",fontSize:"12px",color:"#e4d4b1"}).setOrigin(0.5).setDepth(62);
    const hint=this.add.text(480,405,"표식이 금색 구역에 들어왔을 때 Z / ENTER",{fontFamily:"'Noto Sans KR', sans-serif",fontSize:"13px",color:"#c3cbbd"}).setOrigin(0.5).setDepth(62);
    this.miniObjects.push(panel,title,track,goal,this.marker,this.miniInfo,hint);this.refreshMiniInfo();
  }
  private updateMini(delta:number):void{
    if(!this.marker)return;
    this.position+=Math.min(Math.max(delta,0),40)*0.00105*this.direction;
    if(this.position>=1){this.position=1;this.direction=-1;}else if(this.position<=0){this.position=0;this.direction=1;}
    this.marker.x=235+this.position*490;
    if(this.controls.justPressed("CANCEL")){this.endMini(true);return;}
    if(this.controls.justPressed("CONFIRM")){if(Math.abs(this.position-0.72)<=0.11)this.score++;this.round++;this.refreshMiniInfo();if(this.round>=3)this.endMini(false);}
  }
  private refreshMiniInfo():void{this.miniInfo?.setText(`시도 ${Math.min(3,this.round+1)}/3 · 성공 ${this.score}`);}
  private endMini(cancelled:boolean):void{
    this.clearMini();this.player.setVisible(true);
    if(cancelled){this.open("종이 공 굴리기",["놀이를 중단했다. 다시 참여할 수 있다."]);return;}
    GameSession.recordClassroomPaperBallResult(this.score);const reward=GameSession.claimClassroomPaperBallReward();this.refreshStatus();
    this.open("종이 공 굴리기 결과",[`세 번의 시도 중 ${this.score}번 성공했다.`,reward?"두 번 이상 성공해 임시 교환권 2개를 받았다.":this.score>=2?"최고 기록을 갱신했지만 보상은 이미 받았다.":"조금 아쉽지만 다음에 다시 도전할 수 있다.",`최고 기록: ${GameSession.get().classroomPaperBallBestScore}/3`]);
  }

  private open(speaker:string,lines:readonly string[],choices?:readonly string[],onChoice?:(index:number)=>void):void{this.clearDialogue();this.dialogue={speaker,lines,page:0,choices,choiceIndex:0,onChoice};this.renderDialogue();}
  private handleDialogue():void{
    const d=this.dialogue;if(!d)return;if(this.controls.justPressed("CANCEL")){this.clearDialogue();return;}
    if(d.page<d.lines.length-1){if(this.controls.justPressed("CONFIRM")){d.page++;this.renderDialogue();}return;}
    if(d.choices?.length){if(this.controls.justPressed("UP")){d.choiceIndex=(d.choiceIndex+d.choices.length-1)%d.choices.length;this.renderDialogue();}else if(this.controls.justPressed("DOWN")){d.choiceIndex=(d.choiceIndex+1)%d.choices.length;this.renderDialogue();}else if(this.controls.justPressed("CONFIRM")){const n=d.choiceIndex;const cb=d.onChoice;this.clearDialogue();cb?.(n);}return;}
    if(this.controls.justPressed("CONFIRM"))this.clearDialogue();
  }
  private renderDialogue():void{
    this.clearDialogueObjects();const d=this.dialogue;if(!d)return;
    const panel=this.add.graphics().setDepth(50);panel.fillStyle(0x091316,0.98).fillRoundedRect(40,326,880,174,12);panel.lineStyle(2,0xbca477,0.96).strokeRoundedRect(40,326,880,174,12);panel.lineStyle(1,0x6d8176,0.66).strokeRoundedRect(50,336,860,154,8);this.dialogueObjects.push(panel);
    this.dialogueObjects.push(this.add.text(70,346,d.speaker,{fontFamily:"'Noto Serif KR', serif",fontSize:"15px",color:"#e4c98d",fontStyle:"bold"}).setDepth(51));
    this.dialogueObjects.push(this.add.text(70,377,d.lines[d.page]??"",{fontFamily:"'Noto Sans KR', sans-serif",fontSize:"13px",color:"#f0eadb",wordWrap:{width:810},lineSpacing:5}).setDepth(51));
    if(d.choices?.length){d.choices.forEach((choice,i)=>this.dialogueObjects.push(this.add.text(82,430+i*22,(i===d.choiceIndex?"▶ ":"  ")+choice,{fontFamily:"'Noto Sans KR', sans-serif",fontSize:"12px",color:i===d.choiceIndex?"#eed394":"#bac4b8"}).setDepth(51)));this.dialogueObjects.push(this.add.text(886,479,"↑↓ 선택 · Z / ENTER 확정 · X 취소",{fontFamily:"monospace",fontSize:"9px",color:"#b1bdaf"}).setOrigin(1,0.5).setDepth(51));}
    else this.dialogueObjects.push(this.add.text(886,479,"Z / ENTER 다음 · X 닫기",{fontFamily:"monospace",fontSize:"9px",color:"#b1bdaf"}).setOrigin(1,0.5).setDepth(51));
  }
  private clearDialogue():void{this.dialogue=undefined;this.clearDialogueObjects();}
  private clearDialogueObjects():void{for(const o of this.dialogueObjects)o.destroy();this.dialogueObjects=[];}
  private clearMini():void{this.clearMiniObjects();this.marker=undefined;this.miniInfo=undefined;this.miniActive=false;}
  private clearMiniObjects():void{for(const o of this.miniObjects)o.destroy();this.miniObjects=[];}
}
