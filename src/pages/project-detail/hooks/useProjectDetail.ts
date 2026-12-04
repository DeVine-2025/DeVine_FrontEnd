import { applyProject, getMyApplyStatus, updateMyApply } from '@apis/apply';
import { useBookmarks, useChangeBookmark } from '@hooks/useBookmarks';
import { getMemberProfileByNickname } from '@apis/members';
import { cancelMyApply, getProjectDetail, type ProjectStatus, updateProjectStatus } from '@apis/project-detail';
import { useAuth, useUser } from '@clerk/clerk-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  type ProjectDetailInfo,
  toProjectDetailInfoFromApi,
} from '../project-detail-types';
import { useAuthMe } from '@hooks/useAuthMe';
import { useMockData } from '../../../shared/config/data-mode';
import { getSampleProjectDetail } from '../sample-project-detail';
export type ApplyStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'CANCELLED';

export function useProjectDetail() {
  const { projectId } = useParams();
  const sampleProject = useMockData ? getSampleProjectDetail(projectId) : null;
  const navigate = useNavigate();
  const { isLoaded, isSignedIn } = useUser();
  const { getToken } = useAuth();

  // ── State ──
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [isRoleMenuOpen, setIsRoleMenuOpen] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);
  const [appliedPart, setAppliedPart] = useState<string | undefined>(undefined);
  const [appliedStatus, setAppliedStatus] = useState<ApplyStatus | null>(null);
  const [isApplying, setIsApplying] = useState(false);
  const [apiProject, setApiProject] = useState<ProjectDetailInfo | null>(null);
  const [creatorProfileImage, setCreatorProfileImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [imageLightboxIndex, setImageLightboxIndex] = useState<number | null>(null);
  const [sampleBookmarked, setSampleBookmarked] = useState(false);
  const bookmarks = useBookmarks({ enabled: !sampleProject });
  const saveBookmark = useChangeBookmark();
  const savedBookmark = bookmarks.data?.find(item => item.targetType === 'PROJECT' && item.targetId === Number(projectId));
  const bookmarkState = {
    bookmarked: sampleProject ? sampleBookmarked : Boolean(savedBookmark),
    bookmarkId: savedBookmark?.bookmarkId,
  };
  const [projectStatus, setProjectStatus] = useState<ProjectStatus | null>(null);
  const [isStatusMenuOpen, setIsStatusMenuOpen] = useState(false);
  const [isStatusUpdating, setIsStatusUpdating] = useState(false);
  const statusMenuRef = useRef<HTMLDivElement>(null);

  const handleBookmarkChange = async (next: boolean) => {
    if (!projectId) return;
    if (sampleProject) {
      setSampleBookmarked(next);
      return;
    }
    const token = await getToken();
    if (!token) {
      setIsLoginModalOpen(true);
      return;
    }
    const targetId = Number(projectId);
    if (!Number.isFinite(targetId)) return;
    await saveBookmark({ targetType: 'PROJECT', targetId }, next, savedBookmark?.bookmarkId, token);
  };

  // ── Fetch project ──
  useEffect(() => {
    if (!projectId) return;
    if (sampleProject) { setIsLoading(false); return; }
    let isActive = true;

    const fetchProject = async () => {
      setIsLoading(true);
      try {
        const numericId = Number(projectId);
        if (Number.isNaN(numericId)) {
          if (isActive) setApiProject(null);
          return;
        }
        const token = await getToken();
        const result = await getProjectDetail(numericId, token);
        if (!isActive) return;
        const mapped = result ? toProjectDetailInfoFromApi(result) : null;

        if (token) {
          try {
            const applyStatus = await getMyApplyStatus(numericId, token); // 지원 상태 조회
            if (isActive) {
              setHasApplied(applyStatus.exists);
              setAppliedPart(applyStatus.part);
              setAppliedStatus((applyStatus.status as ApplyStatus) ?? null);
            }
          } catch (e) {
            console.error('[지원 상태] 조회 실패', e);
            if (isActive) {
              setHasApplied(false);
              setAppliedPart(undefined);
            }
          }
        } else if (isActive) {
          setHasApplied(false);
          setAppliedPart(undefined);
        }

        if (!isActive) return;
        setApiProject(mapped);
        if (mapped?.status) {
          setProjectStatus(mapped.status);
        }
      } catch {
        if (isActive) {
          setApiProject(null);
        }
      } finally {
        if (isActive) setIsLoading(false);
      }
    };

    void fetchProject();
    return () => {
      isActive = false;
    };
  }, [projectId]);

  const sessionProject = useMemo(() => {
    if (!projectId) return undefined;
    try {
      const raw = sessionStorage.getItem(`project_detail_${projectId}`);
      if (!raw) return undefined;
      return JSON.parse(raw) as ProjectDetailInfo;
    } catch {
      return undefined;
    }
  }, [projectId]);

  const project = sampleProject ?? apiProject ?? sessionProject;

  // ── Owner check ──
  const creatorId = project?.creatorId == null ? null : Number(project.creatorId);

  const { data: me } = useAuthMe();
  const myMemberId = me?.memberId ?? null;

  const isOwner =
    creatorId != null &&
    myMemberId != null &&
    creatorId === myMemberId;

  const creatorImage = project?.creatorImage ?? creatorProfileImage;

  // ── Creator profile image fallback ──
  useEffect(() => {
    if (!project || project.creatorImage) {
      setCreatorProfileImage(null);
      return;
    }
    if (!project.creatorName) return;
    const controller = new AbortController();
    getMemberProfileByNickname(project.creatorName, controller.signal)
      .then((profile) => {
        setCreatorProfileImage(profile?.image ?? null);
      })
      .catch(() => {
        setCreatorProfileImage(null);
      });
    return () => controller.abort();
  }, [project, project?.creatorImage, project?.creatorName]);

  // ── Status menu outside click ──
  useEffect(() => {
    if (!isStatusMenuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (statusMenuRef.current && !statusMenuRef.current.contains(e.target as Node)) {
        setIsStatusMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isStatusMenuOpen]);

  // ── Role options ──
  const roleOptions = useMemo(() => {
    if (project?.roles && project.roles.length > 0) {
      return project.roles.map((role) => ({ key: role.key, label: role.label }));
    }
    return [
      { key: 'frontend', label: '프론트엔드' },
      { key: 'backend', label: '백엔드' },
      { key: 'infra', label: '인프라' },
    ];
  }, [project?.roles]);

  const selectedRoleLabel =
    roleOptions.find((option) => option.key === selectedRole)?.label ?? '포지션';

  // ── Apply handler ──
  const handleApply = async (message: string) => {
    const content = message.trim();
    if (!hasApplied && (!content || content.length > 500)) return;
    if (!projectId || !selectedRole) return;
    if (sampleProject) { alert('예시 프로젝트로 실제 지원은 전송되지 않습니다.'); setIsApplyModalOpen(false); return; }
    if (isLoaded && !isSignedIn) {
      setIsLoginModalOpen(true);
      return;
    }
    try {
      setIsApplying(true);
      const token = await getToken();
      if (!token) {
        setIsLoginModalOpen(true);
        return;
      }

      if (hasApplied) {
        await updateMyApply(Number(projectId), selectedRole, token);
        setAppliedPart(selectedRole);
        setAppliedStatus((prev) => prev ?? 'PENDING');
      } else {
        await applyProject(Number(projectId), selectedRole, content, token);
        setHasApplied(true);
        setAppliedPart(selectedRole);
        setAppliedStatus('PENDING');
      }

      setIsApplyModalOpen(false);
    } catch (error) {
      console.error(error);
      alert(
        hasApplied
          ? '지원 역할 수정에 실패했어요. 잠시 후 다시 시도해 주세요.'
          : '프로젝트 지원에 실패했어요. 잠시 후 다시 시도해 주세요.',
      );
    } finally {
      setIsApplying(false);
    }
  };

  // ── Status change ──
  const STATUS_OPTIONS: { key: ProjectStatus; label: string }[] = [
    { key: 'RECRUITING', label: '프로젝트 모집 중' },
    { key: 'IN_PROGRESS', label: '프로젝트 진행 중' },
    { key: 'COMPLETED', label: '프로젝트 완료' },
  ];

  const currentStatusLabel =
    STATUS_OPTIONS.find((o) => o.key === projectStatus)?.label ?? '상태 변경';

  const handleStatusChange = async (status: ProjectStatus) => {
    if (!projectId || isStatusUpdating) return;
    try {
      setIsStatusUpdating(true);
      const token = await getToken();
      if (!token) {
        setIsLoginModalOpen(true);
        return;
      }
      await updateProjectStatus(Number(projectId), status, token);
      setProjectStatus(status);
      setIsStatusMenuOpen(false);
    } catch (error) {
      console.error('[상태 변경]', error);
      alert(error instanceof Error ? error.message : '프로젝트 상태 변경에 실패했습니다.');
    } finally {
      setIsStatusUpdating(false);
    }
  };

  const handleCancelApply = async () => {
  if (!projectId) return;

  try {
    const token = await getToken();
    if (!token) {
      setIsLoginModalOpen(true);
      return;
    }

    await cancelMyApply(Number(projectId), token);

    setHasApplied(false);
    setAppliedPart(undefined);
    setAppliedStatus(null);
  } catch (error) {
    console.error(error);
  }
};


  const openApplyModal = () => {
    if (!sampleProject && isLoaded && !isSignedIn) {
      setIsLoginModalOpen(true);
      return;
    }
    setIsApplyModalOpen(true);
    setIsRoleMenuOpen(false);
  };

  return {
    isSampleProject: !!sampleProject,
    projectId,
    navigate,
    project,
    isLoading,
    isOwner,
    creatorImage,
    bookmarkState,
    bookmarkPending: !sampleProject && Boolean(isSignedIn) && bookmarks.isPending,
    handleBookmarkChange,
    handleCancelApply,
    openApplyModal,
    // Apply modal
    appliedStatus,
    isApplyModalOpen,
    setIsApplyModalOpen,
    isLoginModalOpen,
    setIsLoginModalOpen,
    selectedRole,
    setSelectedRole,
    isRoleMenuOpen,
    setIsRoleMenuOpen,
    hasApplied,
    appliedPart,
    isApplying,
    handleApply,
    roleOptions,
    selectedRoleLabel,
    // Image lightbox
    imageLightboxIndex,
    setImageLightboxIndex,
    // Status
    projectStatus,
    isStatusMenuOpen,
    setIsStatusMenuOpen,
    isStatusUpdating,
    statusMenuRef,
    STATUS_OPTIONS,
    currentStatusLabel,
    handleStatusChange,
  };
}
