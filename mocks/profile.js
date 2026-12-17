export const mockProfile = {
  displayName: "きこり見習い",
  regionName: "関東",
  itemCount: 1,
  nextItemText: "明日使えるようになります",
  canChangeRegion: true,
  selectedCharacterId: "lumberjack",
  selectedItemId: "onigiri",
};

export const mockCharacters = [
  {
    id: "lumberjack",
    name: "木こり",
    imagePath: "/images/characters/lumberjack.png",
  },
  {
    id: "chainsaw",
    name: "チェンソー",
    imagePath: "/images/characters/chainsaw.png",
  },
  {
    id: "puncher",
    name: "パンチ",
    imagePath: "/images/characters/punch.png",
  },
];

export const mockItems = [
  {
    id: "onigiri",
    name: "おにぎり",
    imagePath: "/images/items/onigiri.png",
  },
  {
    id: "bread",
    name: "パン",
    imagePath: "/images/items/bread.png",
  },
  {
    id: "chocolate",
    name: "チョコ",
    imagePath: "/images/items/choco.png",
  },
];

export const mockJoinedTrees = [
  {
    id: "tree-kanto-12",
    regionCode: "kanto",
    title: "関東の木 第12週",
    throwCount: 3,
    joinedAt: "2026/12/01",
  },
];