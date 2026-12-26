import { useState, useRef, useEffect } from 'react'
interface MetricCounterProps { label?: string }

export function MetricCounter({ label = '深海等高线 · 动态计数' }: MetricCounterProps) {
  const [v, setV] = useState(2048)
  const frame = useRef(0)
  useEffect(() => () => cancelAnimationFrame(frame.current), [])
  function replay() {
    const start = performance.now()
    function tick(now: number) {
      const p = Math.min(1, Math.max(0, (now - start) / 950))
      setV(Math.round(2048 * (1 - (1 - p) ** 3)))
      if (p < 1) frame.current = requestAnimationFrame(tick)
    }
    cancelAnimationFrame(frame.current)
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      frame.current = requestAnimationFrame(tick)
    else setV(2048)
  }
  return <>
    <style>{`
.ck29 {
 --a:#60e0f7; --s:#0a2935; --b:#041821; --ink:#e8ffff; --r:9px;
 --rule:color-mix(in srgb,var(--ink) 20%,transparent);
 box-sizing:border-box; width:min(100%,420px); padding:22px;
 background:linear-gradient(90deg,#60e0f709 1px,transparent 1px) 0 0/18px 100%,var(--s);
 color:var(--ink); border:1px solid var(--rule); border-radius:var(--r);
 font:15px/1.55 monospace; box-shadow:0 14px 30px #00121b44;
}
.ck29 * {box-sizing:border-box}
.ck29 header {display:flex;justify-content:space-between;align-items:center;color:var(--a);font:600 11px/1.5 monospace;letter-spacing:.12em;margin-bottom:18px}
.ck29 strong {font-size:clamp(21px,5vw,30px);display:block;line-height:1.3;margin:10px 0}
.ck29 button {position:relative;overflow:hidden;cursor:pointer;background:var(--b);color:inherit;border:1px solid var(--rule);border-radius:var(--r);padding:11px 6px;font:inherit;transition:transform .22s,background .3s}
.ck29 button:hover {transform:translateY(-2px);border-color:var(--a)}
.ck29 button:active {transform:scale(.95)}
.ck29 button:after {content:'';position:absolute;inset:0;background:linear-gradient(110deg,transparent 30%,#ffffff50,transparent 70%);transform:translateX(-110%);transition:transform .55s}
.ck29 button:hover:after {transform:translateX(110%)}
.ck29 :focus-visible {outline:3px solid var(--a);outline-offset:3px}
.ck29 [aria-pressed=true],.ck29 .primary {background:var(--a);color:var(--b)}
.ck29 .row {display:flex;gap:6px;position:relative}
.ck29 .row button {flex:1}
.ck29 .row i {position:absolute;bottom:-5px;height:2px;width:33.333%;background:var(--a);transition:transform .35s cubic-bezier(.2,.8,.2,1)}
.ck29 .art {height:120px;background:repeating-radial-gradient(ellipse at 65% 30%,#0d4858 0 6px,#58dbdd 7px 8px,#0d4858 9px 12px);clip-path:inset(0 round 50% 28% 48% 32%);transition:transform .35s}
.ck29 .feature {background:radial-gradient(circle at var(--x,50%) var(--y,50%),color-mix(in srgb,var(--a) 18%,transparent),transparent 65%)}
.ck29 .feature:hover .art {transform:scale(.95) rotate(-4deg)}
.ck29 .panel {display:grid;visibility:hidden;grid-template-rows:0fr;opacity:0;transition:visibility .35s,grid-template-rows .35s,opacity .35s,transform .35s;transform:translateY(6px)}
.ck29 .panel>div {overflow:hidden}
.ck29 .open {visibility:visible;grid-template-rows:1fr;opacity:1;transform:none}
.ck29 .rail {overflow:hidden;position:relative}
.ck29 .belt {display:flex;width:max-content;animation:ck29slide 18s linear infinite}
.ck29 .belt span {padding:14px 24px;min-width:400px;border-block:1px solid var(--rule)}
.ck29 .rail:hover .belt,.ck29 .belt.paused {animation-play-state:paused}
@keyframes ck29slide {to{transform:translateX(-50%)}}
.ck29 .rail .art + div {position:absolute;inset:0;filter:grayscale(1);border-right:2px solid var(--a)}
.ck29 input {width:100%;accent-color:var(--a);cursor:ew-resize}
.ck29 .faq {width:100%;text-align:left;margin-top:6px;padding-inline:12px}
.ck29 .faq b {float:right;transition:transform .3s}
.ck29 .faq[aria-expanded=true] b {transform:rotate(45deg)}
@media(prefers-reduced-motion:reduce){.ck29 *,.ck29 *:after{animation:none!important;transition:none!important}}
`}</style>
    <section aria-label={label} className="ck29">
  <header><span>ABYSS ATLAS</span><span>✦ 29 / 06</span></header>
  <small>已收录 · 测点</small><strong>{v}</strong><div style={{ borderTop: '2px solid var(--a)', marginBottom: '12px' }}></div><button type="button" onClick={replay}>↻ 重播</button>
</section>
  </>
}
