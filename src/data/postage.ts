export const postage = [
  { id: "light", title: "抵达", description: "灯塔" },
  { id: "sail", title: "启程", description: "帆船" },
  { id: "rest", title: "歇一会儿", description: "月亮" },
] as const;

export type StampId = (typeof postage)[number]["id"];
export const printAsset = (name: string) => import.meta.env.BASE_URL + "press/" + name + ".webp";
