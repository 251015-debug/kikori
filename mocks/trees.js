export const mockTreesByScenario = {
  // 通常時
  normal: [
    {
      id: "tree-kanto-12",
      regionCode: "kanto",
      title: "関東の木 第12週",
      gaugePercent: 42.4,
      status: "active",
      variant: "notched",
      completedAt: null,
      cheerCount: 18,
    },
    {
      id: "tree-hokkaido-12",
      regionCode: "hokkaido",
      title: "北海道の木 第12週",
      gaugePercent: 78.5,
      status: "active",
      variant: "notched",
      completedAt: null,
      cheerCount: 12,
    },
    {
      id: "tree-kinki-12",
      regionCode: "kinki",
      title: "近畿の木 第12週（伐採完了）",
      gaugePercent: 0,
      status: "completed",
      variant: "fallen",
      completedAt: "2026-12-06T18:00:00+09:00",
      cheerCount: 30,
    },
    {
      id: "tree-kyushu-12",
      regionCode: "kyushu",
      title: "九州の木 第12週",
      gaugePercent: 15.2,
      status: "active",
      variant: "notched",
      completedAt: null,
      cheerCount: 22,
    },
    {
      id: "tree-chugoku-12",
      regionCode: "chugoku",
      title: "中国の木 第12週",
      gaugePercent: 100,
      status: "active",
      variant: "notched",
      completedAt: null,
      cheerCount: 0,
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
