import { useState, useRef, useEffect } from 'react'
interface MetricCounterProps { label?: string }

export function MetricCounter({ label = '极光频谱 · 动态计数' }: MetricCounterProps) {
  const [v, setV] = useState(128)
  const frame = useRef(0)
  useEffect(() => () => cancelAnimationFrame(frame.current), [])
  function replay() {
    const start = performance.now()
    function tick(now: number) {
      const p = Math.min(1, Math.max(0, (now - start) / 950))
      setV(Math.round(128 * (1 - (1 - p) ** 3)))
      if (p < 1) frame.current = requestAnimationFrame(tick)
    }
    cancelAnimationFrame(frame.current)
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      frame.current = requestAnimationFrame(tick)
    else setV(128)
  }
  return <>
    <style>{`
.ck25 {
 --a:#b5ffcb; --s:#211c3d; --b:#0e0c21; --ink:#f6f3ff; --r:20px;
 --rule:color-mix(in srgb,var(--ink) 20%,transparent);
 box-sizing:border-box; width:min(100%,420px); padding:22px;
 background:radial-gradient(at top left,#514484,transparent 65%),var(--s);
 color:var(--ink); border:1px solid var(--rule); border-radius:var(--r);
 font:15px/1.55 system-ui; box-shadow:0 12px 36px #7657ff26;
}
.ck25 * {box-sizing:border-box}
.ck25 header {display:flex;justify-content:space-between;align-items:center;color:var(--a);font:600 11px/1.5 monospace;letter-spacing:.12em;margin-bottom:18px}
.ck25 strong {font-size:clamp(21px,5vw,30px);display:block;line-height:1.3;margin:10px 0}
.ck25 button {position:relative;overflow:hidden;cursor:pointer;background:var(--b);color:inherit;border:1px solid var(--rule);border-radius:var(--r);padding:11px 6px;font:inherit;transition:transform .22s,background .3s}
.ck25 button:hover {transform:translateY(-2px);border-color:var(--a)}
.ck25 button:active {transform:scale(.95)}
.ck25 button:after {content:'';position:absolute;inset:0;background:linear-gradient(110deg,transparent 30%,#ffffff50,transparent 70%);transform:translateX(-110%);transition:transform .55s}
.ck25 button:hover:after {transform:translateX(110%)}
.ck25 :focus-visible {outline:3px solid var(--a);outline-offset:3px}
.ck25 [aria-pressed=true],.ck25 .primary {background:var(--a);color:var(--b)}
.ck25 .row {display:flex;gap:6px;position:relative}
.ck25 .row button {flex:1}
.ck25 .row i {position:absolute;bottom:-5px;height:2px;width:33.333%;background:var(--a);transition:transform .35s cubic-bezier(.2,.8,.2,1)}
.ck25 .art {height:120px;background:repeating-linear-gradient(90deg,transparent 0 5px,var(--s) 5px 8px),linear-gradient(120deg,#7153ff,#c6ffea,#fb83dd);clip-path:polygon(0 44%,10% 25%,18% 59%,28% 10%,40% 65%,54% 0,64% 50%,77% 20%,92% 54%,100% 40%,100% 65%,80% 80%,70% 60%,55% 100%,38% 78%,26% 99%,12% 67%,0 72%);transition:transform .35s}
.ck25 .feature {background:radial-gradient(circle at var(--x,50%) var(--y,50%),color-mix(in srgb,var(--a) 18%,transparent),transparent 65%)}
.ck25 .feature:hover .art {transform:scale(.95) rotate(-4deg)}
.ck25 .panel {display:grid;visibility:hidden;grid-template-rows:0fr;opacity:0;transition:visibility .35s,grid-template-rows .35s,opacity .35s,transform .35s;transform:translateY(6px)}
.ck25 .panel>div {overflow:hidden}
.ck25 .open {visibility:visible;grid-template-rows:1fr;opacity:1;transform:none}
.ck25 .rail {overflow:hidden;position:relative}
.ck25 .belt {display:flex;width:max-content;animation:ck25slide 18s linear infinite}
.ck25 .belt span {padding:14px 24px;min-width:400px;border-block:1px solid var(--rule)}
.ck25 .rail:hover .belt,.ck25 .belt.paused {animation-play-state:paused}
@keyframes ck25slide {to{transform:translateX(-50%)}}
.ck25 .rail .art + div {position:absolute;inset:0;filter:grayscale(1);border-right:2px solid var(--a)}
.ck25 input {width:100%;accent-color:var(--a);cursor:ew-resize}
.ck25 .faq {width:100%;text-align:left;margin-top:6px;padding-inline:12px}
.ck25 .faq b {float:right;transition:transform .3s}
.ck25 .faq[aria-expanded=true] b {transform:rotate(45deg)}
@media(prefers-reduced-motion:reduce){.ck25 *,.ck25 *:after{animation:none!important;transition:none!important}}
`}</style>
    <section aria-label={label} className="ck25">
  <header><span>AURORA AUDIO</span><span>✦ 25 / 06</span></header>
  <small>已收录 · 声轨</small><strong>{v}</strong><div style={{ borderTop: '2px solid var(--a)', marginBottom: '12px' }}></div><button type="button" onClick={replay}>↻ 重播</button>
</section>
  </>
}
