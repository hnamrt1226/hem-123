/** Mọi thông số nhịp độ và cân bằng để ở đây. Tiền là số giả lập, không phải giá thị trường. */
export const CFG = {
  saveVersion: 4,
  secondsPerDay: { 1: 24, 2: 12 } as Record<1 | 2, number>,
  ticksPerDay: 144, // 1 nhịp = 10 phút trong game
  start: { y: 2026, m: 1, d: 1, h: 6, min: 30 },
  cash: 38_000_000,
  baseCost: 1_400_000,
  dueDay: 5,
  bikeSpots: 4,
  replyDays: 3,
  elecRate: 3700, elecCost: 3000, waterRate: 18000, waterCost: 15000,
  loan: { amount: 10_000_000, monthly: 1_000_000 },
  /** Vay ngân hàng: lãi mỗi tháng trên số còn nợ, phí hồ sơ, phí trễ, khoản trả tối đa so với lời trung bình */
  bank: { rate: .012, fee: .01, late: .05, share: .4, min: 10_000_000, step: 5_000_000, max: 1_000_000_000, terms: [12, 24, 36] as number[], days: 90, homes: 3, rep: 50, profit: 4_000_000 },
  /** Thuế doanh thu theo bậc: phần thu trong tháng vượt mức nào thì nộp bấy nhiêu phần trăm của phần vượt */
  tax: [[50e6, .15], [120e6, .3], [250e6, .45], [500e6, .6]] as [number, number][],
  storyGap: 6, eventCooldown: 180, maxMajor: 2, maxPersonal: 3,
};
