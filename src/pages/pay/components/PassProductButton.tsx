type PassProductButtonProps = {
  unitCount: 1 | 3;
  /** 상품을 불러오기 전이거나 상품이 없으면 undefined */
  unitPrice?: number;
  /** 1회권 가격. 3회권 절약 금액 계산에 사용 */
  singleUnitPrice?: number;
  selected: boolean;
  disabled?: boolean;
  onClick: (unitCount: 1 | 3) => void;
};

const formatWon = (value: number) => `${value.toLocaleString('ko-KR')}원`;

const PassProductButton = ({ unitCount, unitPrice, singleUnitPrice, selected, disabled, onClick }: PassProductButtonProps) => {
  const unitPriceForOne = unitPrice === undefined ? undefined : Math.round(unitPrice / unitCount);
  const savings =
    unitPrice !== undefined && singleUnitPrice !== undefined ? singleUnitPrice * unitCount - unitPrice : 0;

  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      disabled={disabled}
      onClick={() => onClick(unitCount)}
      className={`flex w-full items-center gap-[1.4rem] rounded-[1.2rem] border px-[1.6rem] py-[1.5rem] lg:max-2xl:py-[12px] lg:max-2xl:px-[14px] text-left transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
        selected
          ? 'border-[#B49AFF] bg-[rgba(112,85,245,0.08)]'
          : 'border-card-border bg-transparent hover:bg-[rgba(255,255,255,0.025)]'
      }`}
    >
      <span
        aria-hidden="true"
        className={`flex size-[2.4rem] shrink-0 items-center justify-center rounded-full border ${
          selected ? 'border-[#A88AFF]' : 'border-[var(--ui-500)]'
        }`}
      >
        {selected ? <span className="size-[1.2rem] rounded-full bg-[#A88AFF]" /> : null}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="flex items-center justify-between gap-[1rem]">
          <span className="text-[1.6rem] font-semibold text-card-title">
            {unitCount}회 이용권
          </span>
          <span className={`shrink-0 text-[1.7rem] font-bold ${selected ? 'text-[#B49AFF]' : 'text-card-title'}`}>
            {unitPrice === undefined ? '-' : formatWon(unitPrice)}
          </span>
        </span>
        <span className="mt-[0.4rem] text-[1.2rem] text-[var(--ui-500)]">
          {unitCount === 1 || unitPriceForOne === undefined
            ? '필요할 때 한 번 이용할 수 있어요.'
            : `1회당 ${formatWon(unitPriceForOne)}${savings > 0 ? ` · ${formatWon(savings)} 절약` : ''}`}
        </span>
      </span>
    </button>
  );
};

export default PassProductButton;
