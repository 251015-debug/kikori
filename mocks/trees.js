export const mockTreesByScenario = {
  // 通常時
  normal: [
    {
      id: "tree-kanto-12",
      regionCode: "kanto",
      title: "関東の木 第12週",
      gaugePercent: 42.4,
      status: "active",
      completedAt: null,
      cheerCount: 18,
    },
  ],
  // 日曜深夜（削り終了〜月曜0時の待機）
  weekend: [
    {
      id: "tree-kanto-12",
      regionCode: "kanto",
      title: "関東の木 第12週",
      gaugePercent: 3.1,
      status: "active",
      completedAt: null,
      cheerCount: 18,
    },
  ],
  // 倒れた木が記念板に載っている状態
  completed: [
    {
      id: "tree-kanto-11",
      regionCode: "kanto",
      title: "関東の木 第11週",
      gaugePercent: 0,
      status: "completed",
      completedAt: "2026-11-22T14:20:00+09:00",
      cheerCount: 25,
    },
  ],
};