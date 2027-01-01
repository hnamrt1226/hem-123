import { CFG } from './config';
/** Đồng hồ mô phỏng: tích luỹ delta theo tốc độ, bắn đúng thứ tự từng nhịp 10 phút. */
export class Clock {
  speed: 0 | 1 | 2 | 3 = 0;
  last: 1 | 2 | 3 = 1;
  acc = 0;
  private holds = new Map<string, number>();
  constructor(private onTick: () => void, private stop: () => boolean = () => false) {}
  get held() { return this.holds.size > 0; }
  get running() { return this.speed > 0 && !this.held; }
  /** phần lẻ của nhịp hiện tại, chỉ để vẽ mượt */
  get frac() { return Math.min(1, this.acc / this.need()); }
  private need() { return (CFG.secondsPerDay[this.speed || this.last] / CFG.ticksPerDay) * 1000; }
  set(s: 0 | 1 | 2 | 3) {
    const f = this.acc / this.need();
    this.speed = s; if (s) this.last = s;
    this.acc = f * this.need();
  }
  /** So với ×1 thì đang nhanh gấp mấy lần, đang dừng là 0 */
  get toc() { return this.running ? CFG.secondsPerDay[1] / CFG.secondsPerDay[this.speed as 1] : 0; }
  toggle() { this.set(this.speed ? 0 : this.last); }
  /** Bảng lồng nhau: mỗi bảng giữ một khoá, chỉ chạy lại khi mọi khoá đã nhả. */
  hold(k: string) { this.holds.set(k, (this.holds.get(k) ?? 0) + 1); }
  release(k: string) { const n = (this.holds.get(k) ?? 0) - 1; if (n > 0) this.holds.set(k, n); else this.holds.delete(k); }
  /** Ẩn tab, khoá máy thì tạm giữ, mở lại là chạy tiếp đúng tốc độ cũ. */
  an(hidden: boolean) { if (hidden) this.holds.set('an', 1); else this.holds.delete('an'); }
  /** Ngừng hẳn: rời ván hoặc ván đang mở ở tab khác. */
  background() { this.speed = 0; }
  advance(ms: number): number {
    if (!this.running) return 0;
    this.acc += Math.min(Math.max(ms, 0), 1500); // máy ngủ rồi thức cũng không bù quá 1,5 giây
    let n = 0;
    while (this.running && this.acc >= this.need()) {
      this.acc -= this.need(); this.onTick(); n++;
      if (this.stop()) { this.acc = 0; break; }
    }
    return n;
  }
}
