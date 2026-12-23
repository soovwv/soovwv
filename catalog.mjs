// Everything a tree can roll. "chance" is a percentage; each list adds up to 100.
// To add something: draw it, give it a chance, and take that much from another entry.
// Original pixel art: "." is transparent, letters are PALETTE colours.
export const PALETTE = {
  K: "#1c1420", O: "#f79a2e", W: "#ffffff", P: "#f27f8a", R: "#e03c36", Y: "#ffd54a", L: "#fff7c2", C: "#a9e4ff",
  B: "#4a90e2", S: "#aab2c0", G: "#d8d8d8", N: "#a5673a", T: "#e8c79a",
};

// Hung on the tree; every slot rolls on its own. "1" takes the tree's bauble colour, "2" its accent, "3" its shade.
export const ITEMS = [
  { name: "Bauble", chance: 20, art: ["...GG...", "..KGGK..", ".K1111K.", "K1W1113K", "K1W1113K", "K222222K", "K111133K", ".K1133K.", "..KKKK.."] },
  { name: "Bell", chance: 17, art: ["...KK...", "..K11K..", ".K1W13K.", ".K1W13K.", ".K1W13K.", "K1W1113K", "K222222K", "KKKKKKKK", "...22..."] },
  { name: "Candy Cane", chance: 15, art: ["..KKKK..", ".KRRWWK.", "KRWKKWRK", "KWRK.KRK", "KRWK.KK.", "KWRK....", "KRWK....", "KWRK....", ".KK....."] },
  { name: "Present", chance: 13, art: [".KK..KK.", "K22KK22K", ".K2222K.", "KKKKKKKK", "K112211K", "K222222K", "K112213K", "K112213K", "KKKKKKKK"] },
  { name: "Heart", chance: 10, art: [".KK..KK.", "K11KK13K", "K1W1113K", "K1W1113K", "K111113K", ".K1113K.", "..K13K..", "...KK..."] },
  { name: "Stocking", chance: 8, art: [".KKKKK..", "KWWWWWK.", "KWWWWWK.", ".KRRRK..", ".KRRRK..", ".KRRRKK.", ".KRRRRRK", ".KWRRRRK", "..KKKKK."] },
  { name: "Gingerbread", chance: 7, art: ["..KKKK..", ".KNNNNK.", ".KWNNWK.", "KKNRRNKK", "KNNNNNNK", "KKNWWNKK", ".KNNNNK.", ".KNKKNK.", ".KK..KK."] },
  { name: "Little Star", chance: 5, art: ["...KK...", "..KYYK..", "KKKYYKKK", "KYYLLYYK", ".KYLLYK.", ".KYYYYK.", "KYYKKYYK", "KKK..KKK"] },
  { name: "Diamond", chance: 2.5, art: [".KKKKKK.", "KCWCCCCK", "KWCCCCBK", "KCCCCCBK", ".KCCCBK.", "..KCBK..", "...KK..."] },
  { name: "Crown", chance: 1.5, art: ["K..KK..K", "KKKYYKKK", "KYKYYKYK", "KYYYYYYK", "KYRYYBYK", "KYYYYYYK", "KKKKKKKK"] },
  { name: "Tiger Charm", chance: 1, art: ["KK....KK", "KOKKKKOK", "KOOKKOOK", "KOKOOKOK", "KOOOOOOK", "KOWPPWOK", ".KWWWWK.", "..KKKK.."] },
];

// Always 9 by 9.
export const TOPPERS = [
  { name: "Star", chance: 30, art: ["....Y....", "....Y....", "...YYY...", "YYYYLYYYY", ".YYLLLYY.", "..YYLYY..", "..YYYYY..", ".YYY.YYY.", ".Y.....Y."] },
  { name: "Bow", chance: 23, art: [".........", "RR.....RR", "RPRR.RRPR", "RPPRRRPPR", "RRRRPRRRR", ".RRRRRRR.", "..RR.RR..", ".RR...RR.", "........."] },
  { name: "Snowflake", chance: 20, art: ["....C....", ".C..C..C.", "..C.C.C..", "...CWC...", "CCCWWWCCC", "...CWC...", "..C.C.C..", ".C..C..C.", "....C...."] },
  { name: "Santa Hat", chance: 12, art: [".........", "...RRR...", "..RRRRRWW", ".RRRRRRWW", ".RRRRRR..", "RRRRRRRR.", "WWWWWWWWW", "WWWWWWWWW", "........."] },
  { name: "Moon", chance: 8, art: ["...YYY...", "..YYY....", ".YYY.....", ".YYY...L.", ".YYY.....", ".YYYY...Y", "..YYYYYY.", "...YYYY..", "........."] },
  { name: "Angel", chance: 4, art: ["..YYYYY..", "...TTT...", "W..TTT..W", "WW.WWW.WW", "WWWWLWWWW", ".WWWWWWW.", "..WWWWW..", ".WWWWWWW.", ".WWWWWWW."] },
  { name: "Royal Crown", chance: 2, art: [".........", "Y...Y...Y", "YY.YYY.YY", "YYYYYYYYY", "YRYYCYYRY", "YYYYYYYYY", "YYYYYYYYY", ".........", "........."] },
  { name: "Tiger King", chance: 1, art: ["KK.....KK", "KOKKKKKOK", "KOOOKOOOK", "KOKOKOKOK", "KOOOOOOOK", "KOWWPWWOK", "KKWWWWWKK", ".KKWWWKK.", "...KKK..."] },
];

const TIGER = {
  art: [
    "................W...", "..............RRR...", ".............RRRRR..", ".KK..........WWWWW..", "KOOK........KOKKKOK.",
    ".KOK........KOOKOOK.", ".KOK.KKKKKKKKOOOOOK.", ".KOKKOOKOOKOKOKOKOK.", "..KOOOOKOOKOKOOOOWPK", "...KOOOKOOKOOKOOWWWK",
    "...KOOOOOOOOOOKKKKK.", "...KOWWWWWWOOOK.....",
  ],
  legs: [
    ["...KOK.KOKKOKKOK....", "...KWK.KWKKWKKWK....", "...KKK.KKKKKKKKK...."],
    ["....KOKOK..KOKOK....", "....KWKWK..KWKWK....", "....KKKKK..KKKKK...."],
  ],
};

// Walk in front of the tree, facing right. "legs" holds the two walking frames.
export const PETS = [
  {
    name: "Penguin", chance: 20,
    art: [
      "....W.....", "...RRR....", "..RRRRR...", "..WWWWW...", "..KKKKKK..", ".KKKWWKKK.", ".KKWWKWKYY", ".KKWWWWK..", "KKKRRRRRK.",
      "KKWWWWWRKK", "KKWWWWWWKK", ".KWWWWWWK.", ".KWWWWWWK.", "..KKKKKK..",
    ],
    legs: [["..YYY.YY.."], ["...YY.YYY."]],
  },
  {
    name: "Cat", chance: 20,
    art: [
      ".............W....", "...........RRR....", "..........RRRRR...", "KK........WWWWW...", "KSK......KSKKKSK..", ".KSK.....KSSSSSK..",
      ".KSKKKKKKKSKSKSK..", "..KSSSSSSSSSPSSK..", "..KSSSSSSSKKKKK...", "..KSWWWWWSSK......",
    ],
    legs: [["..KSK.KK.KSK......", "..KKK.KK.KKK......"], ["...KSKK.KSK.......", "...KKKK.KKK......."]],
  },
  {
    name: "Rabbit", chance: 17,
    art: [
      "........KK.KK..", "........KWKWK..", "........KPKPK..", "........KWKWK..", ".......KWWWWWK.", ".KKKKKKKWWKWKWK", "KWWWWWWWWWWWPK.",
      "KWWWWWWWWWWWK..", ".KWWWWWWWWKK...",
    ],
    legs: [["..KWK...KWK....", "..KKK...KKK...."], ["...KWK.KWK.....", "...KKK.KKK....."]],
  },
  {
    name: "Snowman", chance: 14,
    art: [
      "...KKKK...", "...KKKK...", "..KKKKKK..", "..KWWWWK..", ".KWWKWKWK.", ".KWWWWOOO.", "..KRRRRK..", ".KWWRWWWK.", "KWWWWKWWWK",
      "KWWWWWWWWK", "KWWWWKWWWK", ".KWWWWWWK.", "..KKKKKK..",
    ],
    legs: [[""], [""]],
  },
  {
    name: "Chick", chance: 12,
    art: [
      "....W......", "...RRR.....", "..WWWWW....", "..KYYYYK...", ".KYYYKYYK..", ".KYYYYYOO..", "KKYYYYYK...", "KYYYYYYYK..", "KYYYYYYYK..",
      ".KYYYYYK...", "..KKKKK....",
    ],
    legs: [["..O...O....", "..OO..OO..."], ["...O.O.....", "...OOOO...."]],
  },
  { name: "Tiger", chance: 9, ...TIGER },
  {
    name: "Reindeer", chance: 5,
    art: [
      "............N.N.N.", "............NNNNN.", ".............N.N..", "............KKKKK.", "...........KNNNNNK", "...........KNNKNNK",
      ".KK........KNNNNRR", "KTTKKKKKKKKKNNNNRR", ".KNNNNNNNNNNNKKKK.", ".KNNNNNNNNNNNK....", ".KNTTTTTTNNNK.....",
    ],
    legs: [
      ["..KNK.KK..KNK.....", "..KNK.KK..KNK.....", "..KKK.KK..KKK....."],
      ["...KNKK..KNK......", "...KNKK..KNK......", "...KKKK..KKK......"],
    ],
  },
  {
    name: "Ghost", chance: 2,
    art: [
      "...KKKKK...", "..KWWWWWK..", ".KWWWWWWWK.", ".KWWKWWKWK.", ".KWWKWWKWK.", ".KWPWWWWPK.", ".KWWWKKWWK.", ".KWWWWWWWK.", ".KWWWWWWWK.",
      ".KWWWWWWWK.",
    ],
    legs: [[".KWWKWWKWK.", "..KK.KK.K.."], [".KWKWWKWWK.", "..K.KK.KK.."]],
  },
  { name: "Golden Tiger", chance: 1, ...TIGER, colors: { O: "#ffd93b", W: "#fffbe0", K: "#7a4d00" } },
];
