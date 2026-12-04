import ArrowLeftAdminIcon from '@assets/icons/arrow-left-admin.svg?react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useId, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ADMIN_NOTICES_QUERY_KEY, createAdminNotice } from '../../apis/notice';
import { AdminPageTitle } from '../../components/common/admin-page-title';

const FIELD_LABEL_CLASS = 'Headline1 font-semibold text-[var(--ui-1000)]';
const INPUT_CLASS =
  'Body1 w-full rounded-[5px] border border-[var(--ui-200)] bg-[var(--ui-bg)] px-[16px] font-medium text-[var(--ui-1000)] outline-none placeholder:text-[var(--ui-300)] focus:border-[#4e49ff]';

export default function NoticeCreatePage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const titleId = useId();
  const contentId = useId();
  const displayStartAtId = useId();
  const displayEndAtId = useId();
  const isExposedId = useId();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [displayStartAt, setDisplayStartAt] = useState('');
  const [displayEndAt, setDisplayEndAt] = useState('');
  const [isExposed, setIsExposed] = useState(true);
  const [validationMessage, setValidationMessage] = useState('');
  const {
    error,
    isPending,
    mutate: createNotice,
  } = useMutation({
    mutationFn: createAdminNotice,
    onSuccess: (notice) => {
      queryClient.invalidateQueries({ queryKey: ADMIN_NOTICES_QUERY_KEY });
      navigate(`/admin/notices/${notice.noticeId}`);
    },
  });

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedTitle = title.trim();
    const trimmedContent = content.trim();
    const hasDisplayPeriod = Boolean(displayStartAt || displayEndAt);

    if (!trimmedTitle || !trimmedContent) {
      setValidationMessage('제목과 내용을 입력해주세요.');
      return;
    }
    if (hasDisplayPeriod && (!displayStartAt || !displayEndAt)) {
      setValidationMessage('게시 기간을 설정하려면 시작일과 종료일을 모두 입력해주세요.');
      return;
    }
    if (displayStartAt && displayEndAt && displayStartAt > displayEndAt) {
      setValidationMessage('게시 종료일은 시작일 이후로 설정해주세요.');
      return;
    }

    setValidationMessage('');
    createNotice({
      title: trimmedTitle,
      content: trimmedContent,
      ...(displayStartAt ? { displayStartAt } : {}),
      ...(displayEndAt ? { displayEndAt } : {}),
      isExposed,
    });
  };

  return (
    <section>
      <Link
        className="Body1 inline-flex cursor-pointer items-center gap-[6px] font-medium text-[1.5rem] text-[var(--ui-700)] no-underline hover:text-[var(--ui-1000)]"
        to="/admin/notices"
      >
        <ArrowLeftAdminIcon
          aria-hidden="true"
          className="[&_path]:!fill-current h-[18px] w-[18px] shrink-0"
        />
        공지사항 목록으로
      </Link>

      <AdminPageTitle className="mt-[8px]" title="공지사항 등록" />

      <form
        className="mt-[28px] rounded-[10px] border border-[var(--ui-200)] bg-[var(--ui-bg)] p-[35px]"
        onSubmit={handleSubmit}
      >
        <div className="grid grid-cols-1 gap-x-[40px] gap-y-[28px] lg:grid-cols-2">
          <label className="flex flex-col gap-[12px] lg:col-span-2" htmlFor={titleId}>
            <span className={FIELD_LABEL_CLASS}>제목</span>
            <input
              className={`${INPUT_CLASS} h-[50px]`}
              id={titleId}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="공지사항 제목을 입력해주세요"
              required
              value={title}
            />
          </label>

          <label className="flex flex-col gap-[12px] lg:col-span-2" htmlFor={contentId}>
            <span className={FIELD_LABEL_CLASS}>내용</span>
            <textarea
              className={`${INPUT_CLASS} min-h-[240px] resize-y py-[16px]`}
              id={contentId}
              onChange={(event) => setContent(event.target.value)}
              placeholder="공지사항 내용을 입력해주세요"
              required
              value={content}
            />
          </label>

          <label className="flex flex-col gap-[12px]" htmlFor={displayStartAtId}>
            <span className={FIELD_LABEL_CLASS}>게시 시작일 (선택)</span>
            <input
              className={`${INPUT_CLASS} h-[50px]`}
              id={displayStartAtId}
              onChange={(event) => setDisplayStartAt(event.target.value)}
              type="datetime-local"
              value={displayStartAt}
            />
          </label>

          <label className="flex flex-col gap-[12px]" htmlFor={displayEndAtId}>
            <span className={FIELD_LABEL_CLASS}>게시 종료일 (선택)</span>
            <input
              className={`${INPUT_CLASS} h-[50px]`}
              id={displayEndAtId}
              min={displayStartAt || undefined}
              onChange={(event) => setDisplayEndAt(event.target.value)}
              type="datetime-local"
              value={displayEndAt}
            />
          </label>

          <div className="flex flex-col gap-[12px] lg:col-span-2">
            <span className={FIELD_LABEL_CLASS}>노출 여부</span>
            <label
              className="flex w-fit cursor-pointer items-center gap-[10px]"
              htmlFor={isExposedId}
            >
              <input
                checked={isExposed}
                className="size-[18px] accent-[#4e49ff]"
                id={isExposedId}
                onChange={(event) => setIsExposed(event.target.checked)}
                type="checkbox"
              />
              <span className="Body1 font-medium text-[var(--ui-1000)]">즉시 노출</span>
            </label>
            <p className="Body2 text-[var(--ui-500)]">게시 기간을 비워두면 상시 노출됩니다.</p>
          </div>
        </div>

        {(validationMessage || error) && (
          <p className="Body1 mt-[20px] text-[var(--negative-text)]">
            {validationMessage || '공지사항 등록에 실패했습니다. 입력 내용을 확인해주세요.'}
          </p>
        )}

        <button
          className="Heading2 mt-[36px] h-[56px] w-full cursor-pointer rounded-[12px] bg-[#4e49ff] font-medium text-white transition-colors hover:bg-[#3e39e8] disabled:cursor-wait disabled:opacity-60"
          disabled={isPending}
          type="submit"
        >
          {isPending ? '등록 중...' : '공지사항 등록'}
        </button>
      </form>
    </section>
  );
}
