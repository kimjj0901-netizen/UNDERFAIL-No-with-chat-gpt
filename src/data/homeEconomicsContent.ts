/**
 * Home-economics story slice content.
 * All new names, dialogue, room staging, and the puzzle order are [PROTOTYPE].
 * The puzzle uses abstract sorting markers, not real cooking instructions.
 */
export const HOME_ECONOMICS_STATIONS = [
  {
    id: "sort",
    label: "분류 표식",
    x: 258,
    y: 350,
    instruction: "흩어진 표식을 종류별로 나눈다.",
    success: "흩어진 표식이 세 묶음으로 정리되었다.",
  },
  {
    id: "balance",
    label: "균형 표식",
    x: 480,
    y: 350,
    instruction: "세 칸의 표시가 고르게 놓였는지 살핀다.",
    success: "세 칸의 빛이 같은 높이에서 나란히 멈췄다.",
  },
  {
    id: "present",
    label: "제출 표식",
    x: 702,
    y: 350,
    instruction: "마지막으로 정리된 결과를 준비대에 올린다.",
    success: "준비대의 표시등이 켜지고, 실습 구역의 잠금 표식이 풀렸다.",
  },
] as const;

export type HomeEconomicsStationId = (typeof HOME_ECONOMICS_STATIONS)[number]["id"];

export const HOME_ECONOMICS_HINT =
  "흩어진 것을 먼저 나누고, 그다음 세 칸의 균형을 맞춘 뒤, 마지막에 결과를 올려놓는다.";
