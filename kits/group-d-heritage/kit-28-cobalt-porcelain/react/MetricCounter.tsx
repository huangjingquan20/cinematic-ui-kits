import { useState, useRef, useEffect } from 'react'
interface MetricCounterProps { label?: string }

export function MetricCounter({ label = '青花瓷 · 动态计数' }: MetricCounterProps) {
  const [v, setV] = useState(96)
  const frame = useRef(0)
  useEffect(() => () => cancelAnimationFrame(frame.current), [])
  function replay() {
    const start = performance.now()
    function tick(now: number) {
      const p = Math.min(1, Math.max(0, (now - start) / 950))
      setV(Math.round(96 * (1 - (1 - p) ** 3)))
      if (p < 1) frame.current = requestAnimationFrame(tick)
    }
    cancelAnimationFrame(frame.current)
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      frame.current = requestAnimationFrame(tick)
    else setV(96)
  }
  return <>
    <style>{`
.ck28 {
 --a:#174996; --s:#fbfcff; --b:#e2edf6; --ink:#122f5a; --r:28px;
 --rule:color-mix(in srgb,var(--ink) 20%,transparent);
 box-sizing:border-box; width:min(100%,420px); padding:22px;
 background:var(--s);
 color:var(--ink); border:1px solid var(--rule); border-radius:var(--r);
 font:15px/1.55 Songti SC,serif; box-shadow:inset 0 0 0 4px white,inset 0 0 0 6px #174996;
}
.ck28 * {box-sizing:border-box}
.ck28 header {display:flex;justify-content:space-between;align-items:center;color:var(--a);font:600 11px/1.5 monospace;letter-spacing:.12em;margin-bottom:18px}
.ck28 strong {font-size:clamp(21px,5vw,30px);display:block;line-height:1.3;margin:10px 0}
.ck28 button {position:relative;overflow:hidden;cursor:pointer;background:var(--b);color:inherit;border:1px solid var(--rule);border-radius:var(--r);padding:11px 6px;font:inherit;transition:transform .22s,background .3s}
.ck28 button:hover {transform:translateY(-2px);border-color:var(--a)}
.ck28 button:active {transform:scale(.95)}
.ck28 button:after {content:'';position:absolute;inset:0;background:linear-gradient(110deg,transparent 30%,#ffffff50,transparent 70%);transform:translateX(-110%);transition:transform .55s}
.ck28 button:hover:after {transform:translateX(110%)}
.ck28 :focus-visible {outline:3px solid var(--a);outline-offset:3px}
.ck28 [aria-pressed=true],.ck28 .primary {background:var(--a);color:var(--b)}
.ck28 .row {display:flex;gap:6px;position:relative}
.ck28 .row button {flex:1}
.ck28 .row i {position:absolute;bottom:-5px;height:2px;width:33.333%;background:var(--a);transition:transform .35s cubic-bezier(.2,.8,.2,1)}
.ck28 .art {height:120px;background:repeating-radial-gradient(circle,#184d99 0 3px,#ecf7ff 4px 8px,#517fb6 9px 11px) 0 0/34px 34px;clip-path:polygon(32% 0,68% 0,62% 20%,65% 32%,83% 52%,80% 79%,69% 100%,31% 100%,20% 79%,17% 52%,35% 32%,38% 20%);transition:transform .35s}
.ck28 .feature {background:radial-gradient(circle at var(--x,50%) var(--y,50%),color-mix(in srgb,var(--a) 18%,transparent),transparent 65%)}
.ck28 .feature:hover .art {transform:scale(.95) rotate(-4deg)}
.ck28 .panel {display:grid;visibility:hidden;grid-template-rows:0fr;opacity:0;transition:visibility .35s,grid-template-rows .35s,opacity .35s,transform .35s;transform:translateY(6px)}
.ck28 .panel>div {overflow:hidden}
.ck28 .open {visibility:visible;grid-template-rows:1fr;opacity:1;transform:none}
.ck28 .rail {overflow:hidden;position:relative}
.ck28 .belt {display:flex;width:max-content;animation:ck28slide 18s linear infinite}
.ck28 .belt span {padding:14px 24px;min-width:400px;border-block:1px solid var(--rule)}
.ck28 .rail:hover .belt,.ck28 .belt.paused {animation-play-state:paused}
@keyframes ck28slide {to{transform:translateX(-50%)}}
.ck28 .rail .art + div {position:absolute;inset:0;filter:grayscale(1);border-right:2px solid var(--a)}
.ck28 input {width:100%;accent-color:var(--a);cursor:ew-resize}
.ck28 .faq {width:100%;text-align:left;margin-top:6px;padding-inline:12px}
.ck28 .faq b {float:right;transition:transform .3s}
.ck28 .faq[aria-expanded=true] b {transform:rotate(45deg)}
@media(prefers-reduced-motion:reduce){.ck28 *,.ck28 *:after{animation:none!important;transition:none!important}}
`}</style>
    <section aria-label={label} className="ck28">
  <header><span>COBALT PORCELAIN</span><span>✦ 28 / 06</span></header>
  <small>已收录 · 器型</small><strong>{v}</strong><div style={{ borderTop: '2px solid var(--a)', marginBottom: '12px' }}></div><button type="button" onClick={replay}>↻ 重播</button>
</section>
  </>
}
