import { useState } from 'react';

export interface WorkspacePricingTier {
  id: string;
  name: string;
  seats: number;
  monthly: number;
  annual: number;
  badge: string;
  recommended?: boolean;
  specs: string[];
}

export interface PricingSkuCardProps {
  tiers?: WorkspacePricingTier[];
  defaultTierId?: string;
  defaultAnnual?: boolean;
  onConfirm?: (selection: { tierId: string; annual: boolean; price: number }) => void;
  className?: string;
}

const DEFAULT_TIERS: WorkspacePricingTier[] = [
  {
    id: 'solo',
    name: '个人版',
    seats: 1,
    monthly: 58,
    annual: 46,
    badge: '个人开发者',
    specs: ['10GB 附件配额', '基础 GitHub 双向同步', '30 天变更历史'],
  },
  {
    id: 'team',
    name: '团队 Pro',
    seats: 5,
    monthly: 298,
    annual: 238,
    badge: '推荐',
    recommended: true,
    specs: ['不限议题与迭代周期', 'SAML SSO + 自动化规则', '99.95% SLA 保障'],
  },
  {
    id: 'ent',
    name: '企业定制',
    seats: 20,
    monthly: 1080,
    annual: 864,
    badge: '专属集群',
    specs: ['专属审计日志与合规导出', '独立边缘同步集群', '99.99% SLA + 专属顾问'],
  },
];

const STYLES = `
.k02-root[data-k02-r-pricing],
.k02-root[data-k02-r-pricing] *,
.k02-root[data-k02-r-pricing] *::before,
.k02-root[data-k02-r-pricing] *::after {
  box-sizing: border-box;
}
.k02-root[data-k02-r-pricing] {
  --k02-bg: #09090b;
  --k02-surface: #121217;
  --k02-surface-2: #18181f;
  --k02-accent: #818cf8;
  --k02-accent-soft: #c7d2fe;
  --k02-text: #f4f4f5;
  --k02-text-2: #a1a1aa;
  --k02-text-3: #71717a;
  --k02-hairline: rgba(255, 255, 255, 0.08);
  --k02-hairline-strong: rgba(255, 255, 255, 0.15);
  --k02-font-sans: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
  --k02-font-mono: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace;
  font-family: var(--k02-font-sans);
  color: var(--k02-text);
  width: 100%;
  padding: 10px 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
}
.k02-plan-frame {
  width: 100%;
  max-width: 454px;
  border-radius: 10px;
  background: var(--k02-surface);
  border: 1px solid var(--k02-hairline-strong);
  box-shadow: 0 18px 38px rgba(0, 0, 0, 0.54), inset 0 1px 0 rgba(255, 255, 255, 0.14);
  overflow: hidden;
}
.k02-plan-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 12px 14px 10px; border-bottom: 1px solid var(--k02-hairline); }
.k02-plan-title-wrap { display: inline-flex; align-items: center; gap: 7px; }
.k02-plan-title { margin: 0; font-size: 14.5px; font-weight: 600; color: var(--k02-text); }
.k02-plan-rec {
  padding: 2px 7px;
  border-radius: 6px;
  font-size: 10.5px;
  font-weight: 600;
  color: var(--k02-accent-soft);
  background: rgba(129, 140, 248, 0.14);
  border: 1px solid rgba(129, 140, 248, 0.42);
}
.k02-plan-rec[data-k02-rec="0"] { color: var(--k02-text-3); background: rgba(255, 255, 255, 0.04); border-color: var(--k02-hairline); }
.k02-plan-billing { display: inline-flex; padding: 2px; border-radius: 6px; background: var(--k02-bg); border: 1px solid var(--k02-hairline); gap: 2px; }
.k02-bill-btn { appearance: none; border: 0; padding: 3px 8px; border-radius: 4px; background: transparent; color: var(--k02-text-3); font-family: inherit; font-size: 11px; cursor: pointer; }
.k02-bill-btn[aria-pressed="true"] { background: var(--k02-surface-2); color: var(--k02-text); }
.k02-plan-tiers { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1px; background: var(--k02-hairline); border-bottom: 1px solid var(--k02-hairline); }
.k02-plan-tier {
  appearance: none;
  border: 0;
  padding: 9px 8px;
  background: var(--k02-bg);
  color: var(--k02-text-2);
  font-family: inherit;
  text-align: left;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.k02-plan-tier[aria-checked="true"] { background: #171722; color: var(--k02-text); box-shadow: inset 0 -1.5px 0 var(--k02-accent); }
.k02-tier-name { font-size: 12px; font-weight: 600; }
.k02-tier-seat { font-family: var(--k02-font-mono); font-size: 10px; color: var(--k02-text-3); }
.k02-plan-price-box { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; padding: 12px 14px; border-bottom: 1px solid var(--k02-hairline); }
.k02-plan-amount { font-family: var(--k02-font-mono); font-variant-numeric: tabular-nums; font-size: 26px; font-weight: 700; color: var(--k02-text); }
.k02-plan-unit { font-size: 12px; color: var(--k02-text-3); margin-left: 3px; }
.k02-plan-math { font-family: var(--k02-font-mono); font-size: 11px; color: var(--k02-accent-soft); }
.k02-plan-specs { display: flex; flex-direction: column; background: var(--k02-hairline); gap: 1px; border-bottom: 1px solid var(--k02-hairline); }
.k02-plan-spec { padding: 7px 14px; background: var(--k02-surface); font-size: 11.5px; color: var(--k02-text-2); display: flex; align-items: center; gap: 7px; }
.k02-plan-foot { padding: 11px 14px; background: var(--k02-bg); display: flex; align-items: center; gap: 8px; }
.k02-plan-cta {
  appearance: none;
  flex: 1;
  height: 36px;
  border-radius: 6px;
  border: 1px solid rgba(199, 210, 254, 0.24);
  background: linear-gradient(180deg, #5e6ad2 0%, #4b55be 100%);
  color: #ffffff;
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
}
.k02-plan-cta[data-k02-confirmed="1"] { background: rgba(52, 211, 153, 0.14); border-color: rgba(52, 211, 153, 0.45); color: #a7f3d0; }
.k02-plan-reset {
  appearance: none;
  height: 36px;
  padding: 0 10px;
  border-radius: 6px;
  border: 1px solid var(--k02-hairline-strong);
  background: var(--k02-surface);
  color: var(--k02-text-2);
  font-family: inherit;
  font-size: 11.5px;
  cursor: pointer;
}
.k02-root[data-k02-r-pricing] :focus-visible { outline: 2px solid var(--k02-accent); outline-offset: -2px; }
@media (prefers-reduced-motion: reduce) { .k02-plan-tier, .k02-plan-cta { transition: none; } }
`;

export function PricingSkuCard({
  tiers = DEFAULT_TIERS,
  defaultTierId = 'team',
  defaultAnnual = true,
  onConfirm,
  className = '',
}: PricingSkuCardProps) {
  const safeTiers = tiers.length > 0 ? tiers : DEFAULT_TIERS;
  const [tierId, setTierId] = useState(defaultTierId);
  const [annual, setAnnual] = useState(defaultAnnual);
  const [confirmed, setConfirmed] = useState(false);

  const plan = safeTiers.find((t) => t.id === tierId) ?? safeTiers[0];
  const price = annual ? plan.annual : plan.monthly;
  const perSeat = (price / plan.seats).toFixed(1);
  const yearlySave = Math.max(0, (plan.monthly - plan.annual) * 12);
  const fmt = (n: number) => `¥${n.toLocaleString('en-US')}`;

  return (
    <div className={`k02-root k02-stage ${className}`.trim()} data-k02-r-pricing="">
      <style>{STYLES}</style>
      <section className="k02-plan-frame" aria-label="棱线工作区席位方案切价卡">
        <div className="k02-plan-head">
          <div className="k02-plan-title-wrap">
            <h3 className="k02-plan-title">{plan.name}</h3>
            <span className="k02-plan-rec" data-k02-rec={plan.recommended ? '1' : '0'}>
              {plan.badge}
            </span>
          </div>
          <div className="k02-plan-billing" role="group" aria-label="计费周期切换">
            <button
              type="button"
              className="k02-bill-btn"
              aria-pressed={!annual}
              onClick={() => {
                setAnnual(false);
                setConfirmed(false);
              }}
            >
              按月付
            </button>
            <button
              type="button"
              className="k02-bill-btn"
              aria-pressed={annual}
              onClick={() => {
                setAnnual(true);
                setConfirmed(false);
              }}
            >
              按年 -20%
            </button>
          </div>
        </div>

        <div className="k02-plan-tiers" role="radiogroup" aria-label="选择工作区席位档位">
          {safeTiers.map((item) => (
            <button
              key={item.id}
              type="button"
              className="k02-plan-tier"
              role="radio"
              aria-checked={item.id === plan.id}
              onClick={() => {
                setTierId(item.id);
                setConfirmed(false);
              }}
            >
              <span className="k02-tier-name">{item.name}</span>
              <span className="k02-tier-seat">
                {item.seats} 席位{item.recommended ? ' · 推荐' : ''}
              </span>
            </button>
          ))}
        </div>

        <div className="k02-plan-price-box" aria-live="polite">
          <div>
            <span className="k02-plan-amount">{fmt(price)}</span>
            <span className="k02-plan-unit">/ 月</span>
          </div>
          <div className="k02-plan-math">
            {annual ? `折合 ¥${perSeat}/席位 · 年省 ${fmt(yearlySave)}` : `折合 ¥${perSeat}/席位 · 按月灵活续订`}
          </div>
        </div>

        <div className="k02-plan-specs">
          {plan.specs.map((spec) => (
            <div key={spec} className="k02-plan-spec">
              <span>✓</span>
              {spec}
            </div>
          ))}
        </div>

        <div className="k02-plan-foot">
          <button
            type="button"
            className="k02-plan-cta"
            data-k02-confirmed={confirmed ? '1' : '0'}
            onClick={() => {
              setConfirmed(true);
              onConfirm?.({ tierId: plan.id, annual, price });
            }}
          >
            {confirmed ? `✓ 方案已确认 · 工作区 ${plan.seats} 席位已预留` : `开通「${plan.name}」· ${fmt(price)}/月`}
          </button>
          {confirmed && (
            <button type="button" className="k02-plan-reset" onClick={() => setConfirmed(false)}>
              重新选择
            </button>
          )}
        </div>
      </section>
    </div>
  );
}

export default PricingSkuCard;
