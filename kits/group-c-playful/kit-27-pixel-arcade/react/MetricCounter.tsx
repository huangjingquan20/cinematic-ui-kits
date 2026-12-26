import { useState, useRef, useEffect } from 'react'
interface MetricCounterProps { label?: string }

export function MetricCounter({ label = '像素街机 · 动态计数' }: MetricCounterProps) {
  const [v, setV] = useState(256)
  const frame = useRef(0)
  useEffect(() => () => cancelAnimationFrame(frame.current), [])
  function replay() {
    const start = performance.now()
    function tick(now: number) {
      const p = Math.min(1, Math.max(0, (now - start) / 950))
      setV(Math.round(256 * (1 - (1 - p) ** 3)))
      if (p < 1) frame.current = requestAnimationFrame(tick)
    }
    cancelAnimationFrame(frame.current)
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      frame.current = requestAnimationFrame(tick)
    else setV(256)
  }
  return <>
    <style>{`
.ck27 {
 --a:#ffe057; --s:#401d60; --b:#241236; --ink:#fff6fa; --r:0px;
 --rule:color-mix(in srgb,var(--ink) 20%,transparent);
 box-sizing:border-box; width:min(100%,420px); padding:22px;
 background:var(--s);
 color:var(--ink); border:1px solid var(--rule); border-radius:var(--r);
 font:15px/1.55 monospace; box-shadow:6px 6px #ff669d;
}
.ck27 * {box-sizing:border-box}
.ck27 header {display:flex;justify-content:space-between;align-items:center;color:var(--a);font:600 11px/1.5 monospace;letter-spacing:.12em;margin-bottom:18px}
.ck27 strong {font-size:clamp(21px,5vw,30px);display:block;line-height:1.3;margin:10px 0}
.ck27 button {position:relative;overflow:hidden;cursor:pointer;background:var(--b);color:inherit;border:1px solid var(--rule);border-radius:var(--r);padding:11px 6px;font:inherit;transition:transform .22s,background .3s}
.ck27 button:hover {transform:translateY(-2px);border-color:var(--a)}
.ck27 button:active {transform:scale(.95)}
.ck27 button:after {content:'';position:absolute;inset:0;background:linear-gradient(110deg,transparent 30%,#ffffff50,transparent 70%);transform:translateX(-110%);transition:transform .55s}
.ck27 button:hover:after {transform:translateX(110%)}
.ck27 :focus-visible {outline:3px solid var(--a);outline-offset:3px}
.ck27 [aria-pressed=true],.ck27 .primary {background:var(--a);color:var(--b)}
.ck27 .row {display:flex;gap:6px;position:relative}
.ck27 .row button {flex:1}
.ck27 .row i {position:absolute;bottom:-5px;height:2px;width:33.333%;background:var(--a);transition:transform .35s cubic-bezier(.2,.8,.2,1)}
.ck27 .art {height:120px;background:repeating-conic-gradient(#ff669d 0 25%,#803ec8 0 50%) 0 0/24px 24px;clip-path:polygon(0 70%,15% 70%,15% 45%,30% 45%,30% 20%,45% 20%,45% 0,60% 0,60% 25%,75% 25%,75% 50%,90% 50%,90% 75%,100% 75%,100% 100%,0 100%);transition:transform .35s}
.ck27 .feature {background:radial-gradient(circle at var(--x,50%) var(--y,50%),color-mix(in srgb,var(--a) 18%,transparent),transparent 65%)}
.ck27 .feature:hover .art {transform:scale(.95) rotate(-4deg)}
.ck27 .panel {display:grid;visibility:hidden;grid-template-rows:0fr;opacity:0;transition:visibility .35s,grid-template-rows .35s,opacity .35s,transform .35s;transform:translateY(6px)}
.ck27 .panel>div {overflow:hidden}
.ck27 .open {visibility:visible;grid-template-rows:1fr;opacity:1;transform:none}
.ck27 .rail {overflow:hidden;position:relative}
.ck27 .belt {display:flex;width:max-content;animation:ck27slide 18s linear infinite}
.ck27 .belt span {padding:14px 24px;min-width:400px;border-block:1px solid var(--rule)}
.ck27 .rail:hover .belt,.ck27 .belt.paused {animation-play-state:paused}
@keyframes ck27slide {to{transform:translateX(-50%)}}
.ck27 .rail .art + div {position:absolute;inset:0;filter:grayscale(1);border-right:2px solid var(--a)}
.ck27 input {width:100%;accent-color:var(--a);cursor:ew-resize}
.ck27 .faq {width:100%;text-align:left;margin-top:6px;padding-inline:12px}
.ck27 .faq b {float:right;transition:transform .3s}
.ck27 .faq[aria-expanded=true] b {transform:rotate(45deg)}
@media(prefers-reduced-motion:reduce){.ck27 *,.ck27 *:after{animation:none!important;transition:none!important}}
`}</style>
    <section aria-label={label} className="ck27">
  <header><span>PIXEL ARCADE</span><span>✦ 27 / 06</span></header>
  <small>已收录 · 关卡</small><strong>{v}</strong><div style={{ borderTop: '2px solid var(--a)', marginBottom: '12px' }}></div><button type="button" onClick={replay}>↻ 重播</button>
</section>
  </>
}
