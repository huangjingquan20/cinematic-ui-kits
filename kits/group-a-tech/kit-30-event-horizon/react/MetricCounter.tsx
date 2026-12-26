import { useState, useRef, useEffect } from 'react'
interface MetricCounterProps { label?: string }

export function MetricCounter({ label = '事件视界 · 动态计数' }: MetricCounterProps) {
  const [v, setV] = useState(4096)
  const frame = useRef(0)
  useEffect(() => () => cancelAnimationFrame(frame.current), [])
  function replay() {
    const start = performance.now()
    function tick(now: number) {
      const p = Math.min(1, Math.max(0, (now - start) / 950))
      setV(Math.round(4096 * (1 - (1 - p) ** 3)))
      if (p < 1) frame.current = requestAnimationFrame(tick)
    }
    cancelAnimationFrame(frame.current)
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      frame.current = requestAnimationFrame(tick)
    else setV(4096)
  }
  return <>
    <style>{`
.ck30 {
 --a:#ffb578; --s:#151110; --b:#090809; --ink:#fff1e0; --r:16px;
 --rule:color-mix(in srgb,var(--ink) 20%,transparent);
 box-sizing:border-box; width:min(100%,420px); padding:22px;
 background:radial-gradient(at top left,#653115,transparent 65%),var(--s);
 color:var(--ink); border:1px solid var(--rule); border-radius:var(--r);
 font:15px/1.55 system-ui; box-shadow:0 12px 36px #ff7b2226;
}
.ck30 * {box-sizing:border-box}
.ck30 header {display:flex;justify-content:space-between;align-items:center;color:var(--a);font:600 11px/1.5 monospace;letter-spacing:.12em;margin-bottom:18px}
.ck30 strong {font-size:clamp(21px,5vw,30px);display:block;line-height:1.3;margin:10px 0}
.ck30 button {position:relative;overflow:hidden;cursor:pointer;background:var(--b);color:inherit;border:1px solid var(--rule);border-radius:var(--r);padding:11px 6px;font:inherit;transition:transform .22s,background .3s}
.ck30 button:hover {transform:translateY(-2px);border-color:var(--a)}
.ck30 button:active {transform:scale(.95)}
.ck30 button:after {content:'';position:absolute;inset:0;background:linear-gradient(110deg,transparent 30%,#ffffff50,transparent 70%);transform:translateX(-110%);transition:transform .55s}
.ck30 button:hover:after {transform:translateX(110%)}
.ck30 :focus-visible {outline:3px solid var(--a);outline-offset:3px}
.ck30 [aria-pressed=true],.ck30 .primary {background:var(--a);color:var(--b)}
.ck30 .row {display:flex;gap:6px;position:relative}
.ck30 .row button {flex:1}
.ck30 .row i {position:absolute;bottom:-5px;height:2px;width:33.333%;background:var(--a);transition:transform .35s cubic-bezier(.2,.8,.2,1)}
.ck30 .art {height:120px;background:radial-gradient(circle,black 0 20%,#fff2cb 21%,#ff7f26 22%,transparent 30%),repeating-radial-gradient(ellipse at center,#160b08 0 4px,#b34719 5px 6px);clip-path:ellipse(48% 48%);transition:transform .35s}
.ck30 .feature {background:radial-gradient(circle at var(--x,50%) var(--y,50%),color-mix(in srgb,var(--a) 18%,transparent),transparent 65%)}
.ck30 .feature:hover .art {transform:scale(.95) rotate(-4deg)}
.ck30 .panel {display:grid;visibility:hidden;grid-template-rows:0fr;opacity:0;transition:visibility .35s,grid-template-rows .35s,opacity .35s,transform .35s;transform:translateY(6px)}
.ck30 .panel>div {overflow:hidden}
.ck30 .open {visibility:visible;grid-template-rows:1fr;opacity:1;transform:none}
.ck30 .rail {overflow:hidden;position:relative}
.ck30 .belt {display:flex;width:max-content;animation:ck30slide 18s linear infinite}
.ck30 .belt span {padding:14px 24px;min-width:400px;border-block:1px solid var(--rule)}
.ck30 .rail:hover .belt,.ck30 .belt.paused {animation-play-state:paused}
@keyframes ck30slide {to{transform:translateX(-50%)}}
.ck30 .rail .art + div {position:absolute;inset:0;filter:grayscale(1);border-right:2px solid var(--a)}
.ck30 input {width:100%;accent-color:var(--a);cursor:ew-resize}
.ck30 .faq {width:100%;text-align:left;margin-top:6px;padding-inline:12px}
.ck30 .faq b {float:right;transition:transform .3s}
.ck30 .faq[aria-expanded=true] b {transform:rotate(45deg)}
.ck30 {position:relative;isolation:isolate;overflow:hidden;background:radial-gradient(ellipse at 92% 0%,#562311,transparent 58%),#0c0a0b; border-color:#6c4832;font-variant-numeric:tabular-nums}
.ck30:before {content:'';position:absolute;z-index:-1;right:-80px;top:-145px;width:240px;height:240px;border-radius:50%;border:1px solid #ffcb9055;box-shadow:0 0 22px #ff791b44,inset 0 0 13px #ff992e44,0 0 0 9px #db741413,0 0 0 18px #db741411;animation:ck30orbit 7s ease-in-out infinite alternate}
.ck30 .row i {background:linear-gradient(90deg,transparent,#ff9741,#fff4bd,#ff9741,transparent);filter:drop-shadow(0 0 4px #ff6900)}
.ck30 .row i:before {content:'';position:absolute;left:48%;top:-2px;background:white;width:6px;height:6px;box-shadow:0 0 10px 3px #ff8700;border-radius:50%}
.ck30 button {font-size:14px}
.ck30 button:hover {box-shadow:0 0 18px #ff9b4330}
.ck30 [role=status] {font-size:13px;color:#ffc48b;margin-top:12px}
.ck30 .track {height:2px;background:#ffe5bc30;margin-bottom:14px}
.ck30 .track div {height:100%;background:linear-gradient(to right,#d04100,#fff4bc);box-shadow:0 0 12px #ff6f00;transform-origin:left}
.ck30 .belt {margin-bottom:14px;color:#ffcf97}
.ck30 .art {background:radial-gradient(circle at center,#040305 0 33px,#fff0bb 34px,#ff7e29 35px,transparent 44px),repeating-radial-gradient(ellipse at 50% 50%,transparent 0 6px,#ff9c3c99 7px,transparent 8px 11px);transform:rotate(-12deg);clip-path:none}
.ck30 .cut {position:absolute;top:0;bottom:0;width:1px;background:#fff4c9;box-shadow:0 0 8px 1px #ff8a11}
.ck30 .panel.open strong {animation:ck30rise .44s ease-out}
@keyframes ck30rise {from{transform:translateY(8px);opacity:.1;filter:blur(3px)}}
@keyframes ck30orbit {to{transform:translate(-18px,8px) scale(1.12)}}
@media(prefers-reduced-motion:reduce){.ck30:before{animation:none}}
@media(prefers-reduced-motion:reduce){.ck30 *,.ck30 *:after{animation:none!important;transition:none!important}}
`}</style>
    <section aria-label={label} className="ck30">
  <header><span>EVENT HORIZON</span><span>✦ 30 / 06</span></header>
  <small>已收录 · 星体</small><strong>{v}</strong><div className="track"><div style={{ transform: 'scaleX(' + (v/4096) + ')' }}></div></div><button type="button" onClick={replay}>↻ 重播</button>
</section>
  </>
}
