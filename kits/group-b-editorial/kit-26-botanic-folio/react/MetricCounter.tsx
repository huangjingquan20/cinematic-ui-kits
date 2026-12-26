import { useState, useRef, useEffect } from 'react'
interface MetricCounterProps { label?: string }

export function MetricCounter({ label = '植物图鉴 · 动态计数' }: MetricCounterProps) {
  const [v, setV] = useState(368)
  const frame = useRef(0)
  useEffect(() => () => cancelAnimationFrame(frame.current), [])
  function replay() {
    const start = performance.now()
    function tick(now: number) {
      const p = Math.min(1, Math.max(0, (now - start) / 950))
      setV(Math.round(368 * (1 - (1 - p) ** 3)))
      if (p < 1) frame.current = requestAnimationFrame(tick)
    }
    cancelAnimationFrame(frame.current)
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      frame.current = requestAnimationFrame(tick)
    else setV(368)
  }
  return <>
    <style>{`
.ck26 {
 --a:#315641; --s:#fffdf1; --b:#ebeadd; --ink:#213b2d; --r:2px;
 --rule:color-mix(in srgb,var(--ink) 20%,transparent);
 box-sizing:border-box; width:min(100%,420px); padding:22px;
 background:var(--s);
 color:var(--ink); border:1px solid var(--rule); border-radius:var(--r);
 font:15px/1.55 Georgia,serif; box-shadow:inset 0 0 0 5px var(--s),inset 0 0 0 6px var(--rule);
}
.ck26 * {box-sizing:border-box}
.ck26 header {display:flex;justify-content:space-between;align-items:center;color:var(--a);font:600 11px/1.5 monospace;letter-spacing:.12em;margin-bottom:18px}
.ck26 strong {font-size:clamp(21px,5vw,30px);display:block;line-height:1.3;margin:10px 0}
.ck26 button {position:relative;overflow:hidden;cursor:pointer;background:var(--b);color:inherit;border:1px solid var(--rule);border-radius:var(--r);padding:11px 6px;font:inherit;transition:transform .22s,background .3s}
.ck26 button:hover {transform:translateY(-2px);border-color:var(--a)}
.ck26 button:active {transform:scale(.95)}
.ck26 button:after {content:'';position:absolute;inset:0;background:linear-gradient(110deg,transparent 30%,#ffffff50,transparent 70%);transform:translateX(-110%);transition:transform .55s}
.ck26 button:hover:after {transform:translateX(110%)}
.ck26 :focus-visible {outline:3px solid var(--a);outline-offset:3px}
.ck26 [aria-pressed=true],.ck26 .primary {background:var(--a);color:var(--b)}
.ck26 .row {display:flex;gap:6px;position:relative}
.ck26 .row button {flex:1}
.ck26 .row i {position:absolute;bottom:-5px;height:2px;width:33.333%;background:var(--a);transition:transform .35s cubic-bezier(.2,.8,.2,1)}
.ck26 .art {height:120px;background:repeating-linear-gradient(35deg,transparent 0 8px,#ffffff70 9px 10px),linear-gradient(115deg,#859855 49%,#f9f8dc 50%,#264d38 51%);clip-path:ellipse(36% 48% at 50% 50%);transition:transform .35s}
.ck26 .feature {background:radial-gradient(circle at var(--x,50%) var(--y,50%),color-mix(in srgb,var(--a) 18%,transparent),transparent 65%)}
.ck26 .feature:hover .art {transform:scale(.95) rotate(-4deg)}
.ck26 .panel {display:grid;visibility:hidden;grid-template-rows:0fr;opacity:0;transition:visibility .35s,grid-template-rows .35s,opacity .35s,transform .35s;transform:translateY(6px)}
.ck26 .panel>div {overflow:hidden}
.ck26 .open {visibility:visible;grid-template-rows:1fr;opacity:1;transform:none}
.ck26 .rail {overflow:hidden;position:relative}
.ck26 .belt {display:flex;width:max-content;animation:ck26slide 18s linear infinite}
.ck26 .belt span {padding:14px 24px;min-width:400px;border-block:1px solid var(--rule)}
.ck26 .rail:hover .belt,.ck26 .belt.paused {animation-play-state:paused}
@keyframes ck26slide {to{transform:translateX(-50%)}}
.ck26 .rail .art + div {position:absolute;inset:0;filter:grayscale(1);border-right:2px solid var(--a)}
.ck26 input {width:100%;accent-color:var(--a);cursor:ew-resize}
.ck26 .faq {width:100%;text-align:left;margin-top:6px;padding-inline:12px}
.ck26 .faq b {float:right;transition:transform .3s}
.ck26 .faq[aria-expanded=true] b {transform:rotate(45deg)}
@media(prefers-reduced-motion:reduce){.ck26 *,.ck26 *:after{animation:none!important;transition:none!important}}
`}</style>
    <section aria-label={label} className="ck26">
  <header><span>BOTANIC FOLIO</span><span>✦ 26 / 06</span></header>
  <small>已收录 · 标本</small><strong>{v}</strong><div style={{ borderTop: '2px solid var(--a)', marginBottom: '12px' }}></div><button type="button" onClick={replay}>↻ 重播</button>
</section>
  </>
}
