import { useState } from 'react';
import type { AdminCouponCode } from '../apis/coupon';

type CouponCodeListProps = {
  codes: AdminCouponCode[] | null;
};

const COPY_BUTTON_CLASS =
  'Body1 cursor-pointer rounded-[8px] border border-[#6654F5] px-[12px] py-[7px] text-[#6654F5]';

export function CouponCodeList({ codes }: CouponCodeListProps) {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const list = codes ?? [];

  const copy = async (text: string, key: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedCode(key);
  };

  return (
    <div className="mt-[28px] rounded-[10px] border border-[var(--ui-200)] bg-[var(--ui-bg)] p-[35px]">
      <div className="flex items-center justify-between gap-[12px]">
        <h2 className="Headline1 font-semibold text-[var(--ui-1000)]">
          발급된 코드 {list.length}개
        </h2>
        {list.length > 1 && (
          <button
            className={COPY_BUTTON_CLASS}
            onClick={() => void copy(list.map((item) => item.code).join('\n'), '__all__')}
            type="button"
          >
            {copiedCode === '__all__' ? '복사 완료' : '전체 복사'}
          </button>
        )}
      </div>

      {list.length === 0 ? (
        <p className="Body1 mt-[12px] text-[var(--ui-500)]">
          아직 발급된 코드가 없습니다. 쿠폰 발급에서 '쿠폰 코드 생성'으로 코드를 만들 수 있습니다.
        </p>
      ) : (
        <ul className="mt-[12px] max-h-[320px] overflow-y-auto rounded-[8px] border border-[var(--ui-200)]">
          {list.map((item) => (
            <li
              className="flex items-center justify-between gap-[12px] border-[var(--ui-200)] border-b px-[14px] py-[10px] last:border-b-0"
              key={item.code}
            >
              <span className="Body1 font-semibold text-[var(--ui-1000)]">{item.code}</span>
              <span className="flex items-center gap-[12px]">
                <span className="Body1 text-[var(--ui-600)]">
                  사용 {item.usedCount.toLocaleString('ko-KR')} /{' '}
                  {item.maxUses.toLocaleString('ko-KR')}회
                </span>
                <button
                  className={COPY_BUTTON_CLASS}
                  onClick={() => void copy(item.code, item.code)}
                  type="button"
                >
                  {copiedCode === item.code ? '복사 완료' : '복사'}
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
