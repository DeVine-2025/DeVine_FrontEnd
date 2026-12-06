import { myInfoQueries } from '@apis/myInfo/my-info.queries';
import { isTechnologySkill } from '@apis/techstacks';
import TalkBalloonIcon from '@assets/icons/detail-page/talkBalloon.svg?react';
import { getTechDisplayName } from '@components/cards/TechStackBadges';
import { matchingSamples } from '@components/myProject/matching-samples';
import { useAuth } from '@clerk/clerk-react';
import { CHAT_ROOMS_QUERY_KEY } from '@hooks/useChatRooms';
import { useChatWidgetStore } from '@store/chatWidget';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { ChatRoomsListData } from '@t/chat';
import type { TechstackDto } from '@t/profileCard.types';
import { useCallback, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useMockData } from '../../shared/config/data-mode';
import { recommendedDevelopers } from '../home/home-mock-data';
import MyInfoProfile from '../my-info/my-info-profile';
import ProfileSidebar from '../my-info/profile-sidebar';
import '../my-info/my-info-workspace.css';
import './developer-detail-page.css';
import { getSampleTeamDevelopers, sampleTeamProjects } from '../recommend/recommendation-team-samples';

export default function DeveloperDetailPage() {
  const { memberNick = '' } = useParams<{ memberNick: string }>();
  const [searchParams] = useSearchParams();
  const [previewAction, setPreviewAction] = useState<{ nickname: string; message: string } | null>(null);
  const sampleDeveloper = useMemo(() => {
    if (!useMockData || searchParams.get('preview') !== 'sample') return null;
    const team = sampleTeamProjects.flatMap(project => getSampleTeamDevelopers(project.projectId)).find(item => item.nickname === memberNick);
    const home = recommendedDevelopers.find(item => item.name === memberNick);
    const applicant = matchingSamples.find(item => item.name === memberNick);
    if (!team && !home && !applicant) return null;
    return { nickname: memberNick!, introduction: team?.introduction ?? home?.introduction ?? '', skills: team?.techStack.map(item => item.name) ?? home?.skills ?? [] };
  }, [memberNick, searchParams]);
  const { isSignedIn } = useAuth();
  const queryClient = useQueryClient();
  const { data: myInfo } = useQuery(myInfoQueries.profile());
  const enabled = Boolean(memberNick) && !sampleDeveloper;
  const profileQuery = useQuery({ ...myInfoQueries.memberProfile(memberNick), enabled });
  const skillQuery = useQuery({ ...myInfoQueries.getMemberTechStacks(memberNick), enabled });
  const profileRes = profileQuery.data;
  const profile = profileRes?.result;
  const member = sampleDeveloper
    ? { nickname: sampleDeveloper.nickname, body: sampleDeveloper.introduction }
    : profile?.member;
  const nickname = member?.nickname || memberNick;
  const isMine = myInfo?.result?.member?.nickname === nickname;
  const profileLoading = enabled && profileQuery.isPending;
  const github = profile?.contacts?.find((contact: { type: string }) => contact.type.toUpperCase() === 'GITHUB');
  const githubUrl = [github?.link, github?.value].find(url => url && /^https?:\/\/\S+$/i.test(url));
  const stacks: TechstackDto[] = skillQuery.data?.result?.techstacks ?? [];
  const techStacks = [...new Set(sampleDeveloper?.skills ?? stacks.filter(isTechnologySkill).map(stack => getTechDisplayName(stack.name)))];

  const handleContactClick = useCallback(() => {
    if (!isSignedIn) {
      window.alert('로그인 후 이용해 주세요.');
      return;
    }
    const clerkId = profile?.clerkId?.trim();
    if (!clerkId) {
      window.alert('채팅을 시작할 수 없어요. 회원 정보가 아직 연결되지 않았습니다.');
      return;
    }
    const rooms = queryClient.getQueryData<ChatRoomsListData>(CHAT_ROOMS_QUERY_KEY)?.rooms ?? [];
    const existing = rooms.find((room) => room.otherMember.clerkId === clerkId);
    if (existing) {
      useChatWidgetStore.getState().requestOpenRoom(existing.roomId);
      return;
    }
    useChatWidgetStore.getState().requestOpenDraft({
      targetClerkId: clerkId,
      nickname: profile?.member?.nickname || profile?.member?.name || undefined,
      image: profile?.member?.imageUrl ?? null,
    });
  }, [isSignedIn, profile?.clerkId, profile?.member?.imageUrl, profile?.member?.name, profile?.member?.nickname, queryClient]);

  if (!sampleDeveloper && (profileQuery.isError || (!profileLoading && !member))) {
    return <section className="my-info-workspace desktop-content" aria-label="프로필">
      <div className="my-info-panel">
        <h1>프로필을 불러오지 못했어요.</h1>
        <button type="button" className="my-info-control" onClick={() => void profileQuery.refetch()}>다시 시도</button>
      </div>
    </section>;
  }

  const showActions = Boolean(member && (sampleDeveloper || !isMine));
  const actionClass = 'flex min-h-[46px] w-full items-center justify-center gap-[9px] rounded-[8px] border border-[var(--project-control-border)] px-[10px] text-[14px] font-semibold hover:bg-[var(--surface-card)]';
  const primaryActionClass = 'flex min-h-[46px] w-full items-center justify-center rounded-[8px] bg-[var(--project-accent)] px-[10px] text-[14px] font-semibold text-[#111319] hover:brightness-110';

  return (
    <section className={`my-info-workspace desktop-content ${showActions ? 'developer-detail-with-actions' : ''}`} aria-label={nickname + ' 프로필'}>
      <ProfileSidebar
        member={member}
        domains={profile?.domains ?? []}
        techStacks={techStacks}
        githubUrl={githubUrl}
        profileLoading={profileLoading}
        skillsLoading={enabled && skillQuery.isPending}
        fallbackName={nickname}
      />
      {showActions && (
        <aside aria-labelledby="developer-contact-title" className="developer-detail-actions min-w-0 self-start rounded-xl border border-[var(--project-divider)] bg-[color-mix(in_srgb,var(--surface-filter)_40%,transparent)] p-[18px] sm:p-[20px]">
          <h2 id="developer-contact-title" className="mb-4 text-[18px] font-semibold">개발자에게 연락하기</h2>
          <div className="grid gap-[10px]">
            <button type="button" className={actionClass} onClick={sampleDeveloper
              ? () => setPreviewAction({ nickname, message: '예시 프로필에서는 메시지를 보낼 수 없어요.' })
              : handleContactClick}>
              <TalkBalloonIcon aria-hidden="true" className="h-[16px] w-[16px]" /> 연락하기
            </button>
            {sampleDeveloper ? (
              <button type="button" className={primaryActionClass} onClick={() => setPreviewAction({ nickname, message: '예시 프로필에서는 프로젝트를 제안할 수 없어요.' })}>
                제안하기
              </button>
            ) : (
              <Link className={primaryActionClass} to={'/developer-detail/' + encodeURIComponent(memberNick) + '/suggest'} state={{ profileData: profileRes }}>
                제안하기
              </Link>
            )}
          </div>
          {sampleDeveloper && previewAction && previewAction.nickname === nickname && (
            <p className="my-info-muted mt-3 text-[15px]" role="status">{previewAction.message}</p>
          )}
        </aside>
      )}
      <div className="my-info-main">
        <div className="my-info-page-content">
          <MyInfoProfile key={memberNick} developer={{ nickname: memberNick, body: member?.body, loading: profileLoading, sample: !!sampleDeveloper }} />
        </div>
      </div>
    </section>
  );
}
