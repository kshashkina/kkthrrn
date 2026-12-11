/** "It's 13:05 in Kyiv — 06:05 in New York. I'm 7 hours ahead of you." */
export function initTimeTip() {
  const tip = document.querySelector<HTMLElement>('[data-tz-tip]');
  if (!tip) return;
  const fmt = (tz?: string) => new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: tz }).format(new Date());
  const offset = (tz?: string) => {
    const d = new Date();
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(d);
    const g = (t: string) => Number(parts.find((p) => p.type === t)!.value);
    return (Date.UTC(g('year'), g('month') - 1, g('day'), g('hour'), g('minute')) - Math.floor(d.getTime() / 60000) * 60000) / 60000;
  };
  const update = () => {
    const here = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const city = (here?.split('/').pop() ?? 'your city').replace(/_/g, ' ');
    const diff = (offset('Europe/Kyiv') - offset(here)) / 60;
    const h = Math.abs(diff);
    const hrs = `${Number.isInteger(h) ? h : h.toFixed(1)} hour${h === 1 ? '' : 's'}`;
    const kyivH = Number(fmt('Europe/Kyiv').slice(0, 2));
    const night = kyivH < 8;
    const rel = diff === 0 ? 'We’re in the same time zone — hi, neighbour!'
      : diff > 0 ? `I’m ${hrs} ahead of you.` : `I’m ${hrs} behind you.`;
    tip.innerHTML = `It’s <b>${fmt('Europe/Kyiv')}</b> in Kyiv and <b>${fmt()}</b> in ${city}. ${rel}`
      + (night ? ' I’m asleep right now — you’ll have a reply after my morning.' : ' I usually reply within a day.');
  };
  update();
  setInterval(update, 30_000);
}
