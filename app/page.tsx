"use client";

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

// 활동 경험 하나의 데이터 형태입니다.
// Supabase의 experiences 테이블과 연결됩니다.
type Experience = {
  id: number;
  title: string;
  category: string;
  period: string;
  description: string;
  learning: string;
};

// 현직자 한 명의 데이터 형태입니다.
// 이번 단계에서는 아직 Supabase에 저장하지 않고 코드 안에 임시로 둡니다.
type Mentor = {
  id: number;
  name: string;
  company: string;
  role: string;
  years: string;
  helpAreas: string[];
  intro: string;
};

// 현직자에게 보낸 요청 로그의 데이터 형태입니다.
// Supabase의 mentor_requests 테이블과 연결됩니다.
type MentorRequest = {
  id: number;
  mentorName: string;
  mentorRole: string;
  title: string;
  message: string;
  status: "요청됨";
  createdAt: string;
};

// 사용자가 직접 기록하는 피드백 메모의 데이터 형태입니다.
// Supabase의 feedback_memos 테이블과 연결됩니다.
type FeedbackMemo = {
  id: number;
  title: string;
  content: string;
  createdAt: string;
};

const mentors: Mentor[] = [
  {
    id: 1,
    name: "김현직",
    company: "B2C 스타트업",
    role: "서비스 기획자",
    years: "5년차",
    helpAreas: ["포트폴리오 피드백", "서비스 기획 직무 이해", "면접 준비"],
    intro:
      "초기 스타트업에서 사용자 문제 정의, 기능 기획, 실험 설계를 담당하고 있습니다.",
  },
  {
    id: 2,
    name: "이마케터",
    company: "콘텐츠 플랫폼",
    role: "퍼포먼스 마케터",
    years: "4년차",
    helpAreas: ["마케팅 직무 준비", "경험 정리", "자기소개서 피드백"],
    intro:
      "콘텐츠 플랫폼에서 광고 운영과 데이터 기반 캠페인 개선 업무를 하고 있습니다.",
  },
  {
    id: 3,
    name: "박디자인",
    company: "IT 서비스 기업",
    role: "UX/UI 디자이너",
    years: "6년차",
    helpAreas: ["포트폴리오 구성", "UX 리서치 경험 정리", "커리어 방향"],
    intro:
      "사용자 리서치와 프로덕트 디자인을 중심으로 여러 서비스 개선 프로젝트를 진행했습니다.",
  },
];

export default function Home() {
  const [hasStarted, setHasStarted] = useState(false);
  const [activeTab, setActiveTab] = useState<"profile" | "mentors" | "feedback">(
    "profile"
  );

  const [mentorRequests, setMentorRequests] = useState<MentorRequest[]>([]);

  // 앱이 처음 열릴 때 Supabase에서 현직자 요청 로그를 불러옵니다.
  useEffect(() => {
    loadMentorRequests();
  }, []);

  async function loadMentorRequests() {
    const { data, error } = await supabase
      .from("mentor_requests")
      .select("id, mentor_name, mentor_role, title, message, status, created_at")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("요청 로그 불러오기 오류:", error);
      alert("요청 로그를 불러오는 중 오류가 발생했습니다.");
      return;
    }

    if (data) {
      // Supabase 컬럼 이름은 mentor_name처럼 snake_case이고,
      // 화면에서 쓰는 이름은 mentorName처럼 camelCase라서 여기서 변환합니다.
      const formattedRequests: MentorRequest[] = data.map((request) => ({
        id: request.id,
        mentorName: request.mentor_name,
        mentorRole: request.mentor_role,
        title: request.title,
        message: request.message,
        status: "요청됨",
        createdAt: new Date(request.created_at).toLocaleDateString("ko-KR"),
      }));

      setMentorRequests(formattedRequests);
    }
  }

  async function handleAddMentorRequest(newRequest: MentorRequest) {
    // 현직자 요청을 Supabase mentor_requests 테이블에 저장합니다.
    const { error } = await supabase.from("mentor_requests").insert({
      mentor_name: newRequest.mentorName,
      mentor_role: newRequest.mentorRole,
      title: newRequest.title,
      message: newRequest.message,
      status: newRequest.status,
    });

    if (error) {
      console.error("요청 저장 오류:", error);
      alert("요청 저장 중 오류가 발생했습니다.");
      return;
    }

    // 저장이 끝나면 Supabase에서 다시 목록을 불러옵니다.
    // 이렇게 해야 피드백 탭과 실제 DB 상태가 정확히 맞습니다.
    await loadMentorRequests();
  }

  return (
    <main className="min-h-screen bg-neutral-50 text-neutral-950">
      {!hasStarted ? (
        <LandingPage onStart={() => setHasStarted(true)} />
      ) : (
        <ServicePage
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          mentorRequests={mentorRequests}
          onAddMentorRequest={handleAddMentorRequest}
        />
      )}
    </main>
  );
}

function LandingPage({ onStart }: { onStart: () => void }) {
  const features = [
    {
      title: "경험을 한 곳에 정리",
      description:
        "활동, 프로젝트, 인턴 경험을 직무 관점으로 모아두고 나만의 커리어 흐름을 선명하게 만듭니다.",
    },
    {
      title: "현직자에게 요청",
      description:
        "정리한 경험을 바탕으로 현직자에게 구체적인 피드백을 요청하고 다음 액션을 찾습니다.",
    },
    {
      title: "피드백을 기록",
      description:
        "받은 조언과 스스로의 개선점을 남겨두며 취업 준비 과정을 지속적으로 업데이트합니다.",
    },
  ];

  return (
    <div className="bg-neutral-50 text-neutral-950">
      <section className="mx-auto flex min-h-screen max-w-6xl flex-col px-5 py-5 sm:px-6 lg:px-8">
        <header className="flex items-center justify-between border-b border-neutral-200 py-4">
          <p className="text-lg font-black tracking-tight">ING</p>
          <a
            href="#contact"
            className="rounded-full border border-neutral-950 px-4 py-2 text-sm font-semibold text-neutral-950 transition hover:bg-neutral-950 hover:text-white"
          >
            문의하기
          </a>
        </header>

        <div className="grid flex-1 items-center gap-12 py-14 lg:grid-cols-[1.05fr_0.95fr] lg:py-20">
          <div>
            <p className="mb-5 w-fit rounded-full border border-neutral-300 bg-white px-4 py-2 text-sm font-semibold text-neutral-600">
              취업 준비 아카이빙 & 현직자 피드백 서비스
            </p>

            <h1 className="max-w-3xl text-6xl font-black leading-[0.95] tracking-tight text-neutral-950 sm:text-7xl lg:text-8xl">
              ING
            </h1>

            <p className="mt-6 max-w-2xl text-2xl font-semibold leading-tight text-neutral-900 sm:text-3xl">
              준비 중인 나를 기록하고, 피드백으로 다음을 만듭니다.
            </p>

            <p className="mt-6 max-w-2xl text-base leading-8 text-neutral-600 sm:text-lg">
              ING는 취준생이 프로필과 활동 경험을 정리하고 현직자 피드백을
              통해 취업 준비의 방향을 구체화할 수 있도록 돕는 서비스입니다.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <button
                onClick={onStart}
                className="rounded-full bg-neutral-950 px-6 py-3 text-base font-bold text-white transition hover:bg-neutral-800"
              >
                시작하기
              </button>
              <a
                href="#features"
                className="rounded-full border border-neutral-300 bg-white px-6 py-3 text-center text-base font-bold text-neutral-950 transition hover:border-neutral-950"
              >
                서비스 소개
              </a>
            </div>
          </div>

          <div className="border border-neutral-950 bg-white p-4 shadow-[12px_12px_0_#171717] sm:p-6">
            <div className="border-b border-neutral-200 pb-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-bold text-neutral-500">CAREER LOG</p>
                <span className="rounded-full bg-neutral-950 px-3 py-1 text-xs font-bold text-white">
                  LIVE
                </span>
              </div>
              <p className="mt-4 text-3xl font-black tracking-tight">
                경험 정리부터 피드백까지
              </p>
            </div>

            <div className="grid gap-3 py-5">
              {["프로필 작성", "경험 아카이빙", "현직자 요청"].map(
                (item, index) => (
                  <div
                    key={item}
                    className="flex items-center justify-between border border-neutral-200 px-4 py-4"
                  >
                    <div>
                      <p className="text-xs font-bold text-neutral-400">
                        STEP 0{index + 1}
                      </p>
                      <p className="mt-1 font-bold text-neutral-950">{item}</p>
                    </div>
                    <div className="h-3 w-20 bg-neutral-950 sm:w-28" />
                  </div>
                )
              )}
            </div>

            <div className="bg-neutral-950 p-5 text-white">
              <p className="text-sm font-semibold text-neutral-300">
                이번 주 준비 상태
              </p>
              <p className="mt-2 text-4xl font-black">72%</p>
              <p className="mt-3 text-sm leading-6 text-neutral-300">
                기록된 경험과 피드백 로그를 기준으로 다음 보완점을 확인합니다.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section
        id="features"
        className="border-y border-neutral-200 bg-white px-5 py-20 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-6xl">
          <div className="max-w-2xl">
            <p className="text-sm font-black uppercase tracking-[0.24em] text-neutral-500">
              Service
            </p>
            <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-5xl">
              취업 준비를 흐름으로 관리합니다.
            </h2>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {features.map((feature, index) => (
              <FeatureCard
                key={feature.title}
                number={`0${index + 1}`}
                title={feature.title}
                description={feature.description}
              />
            ))}
          </div>
        </div>
      </section>

      <section id="contact" className="px-5 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-6xl gap-8 border-t border-neutral-950 pt-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.24em] text-neutral-500">
              Contact
            </p>
            <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-5xl">
              서비스 문의
            </h2>
          </div>

          <div className="bg-neutral-950 p-6 text-white sm:p-8">
            <p className="text-xl font-bold leading-8">
              도입, 제휴, 개선 제안이 있다면 이메일로 문의해주세요.
            </p>
            <a
              href="mailto:hello@ing.career"
              className="mt-6 inline-flex rounded-full bg-white px-6 py-3 text-base font-black text-neutral-950 transition hover:bg-neutral-200"
            >
              hello@ing.career
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

function FeatureCard({
  number,
  title,
  description,
}: {
  number: string;
  title: string;
  description: string;
}) {
  return (
    <div className="border border-neutral-200 bg-neutral-50 p-6 text-left">
      <p className="text-sm font-black text-neutral-400">{number}</p>
      <h3 className="mt-8 text-xl font-black text-neutral-950">{title}</h3>
      <p className="mt-4 text-sm leading-7 text-neutral-600">{description}</p>
    </div>
  );
}

function ServicePage({
  activeTab,
  setActiveTab,
  mentorRequests,
  onAddMentorRequest,
}: {
  activeTab: "profile" | "mentors" | "feedback";
  setActiveTab: (tab: "profile" | "mentors" | "feedback") => void;
  mentorRequests: MentorRequest[];
  onAddMentorRequest: (request: MentorRequest) => Promise<void>;
}) {
  return (
    <section className="mx-auto min-h-screen max-w-5xl px-6 py-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-slate-950">ING</h1>
        <p className="mt-2 text-sm text-slate-600">
          내 취업 준비 과정을 정리하고 현직자 피드백으로 보완해보세요.
        </p>
      </header>

      <nav className="mb-6 grid grid-cols-3 gap-2 rounded-2xl bg-white p-2 shadow-sm">
        <TabButton
          label="내 프로필"
          isActive={activeTab === "profile"}
          onClick={() => setActiveTab("profile")}
        />
        <TabButton
          label="현직자 매칭"
          isActive={activeTab === "mentors"}
          onClick={() => setActiveTab("mentors")}
        />
        <TabButton
          label="피드백"
          isActive={activeTab === "feedback"}
          onClick={() => setActiveTab("feedback")}
        />
      </nav>

      <div className="rounded-3xl bg-white p-6 shadow-sm">
        {activeTab === "profile" && <ProfileTab />}
        {activeTab === "mentors" && (
          <MentorsTab onAddMentorRequest={onAddMentorRequest} />
        )}
        {activeTab === "feedback" && (
          <FeedbackTab mentorRequests={mentorRequests} />
        )}
      </div>
    </section>
  );
}

function TabButton({
  label,
  isActive,
  onClick,
}: {
  label: string;
  isActive: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-xl px-4 py-3 text-sm font-semibold ${
        isActive
          ? "bg-slate-950 text-white"
          : "bg-transparent text-slate-500 hover:bg-slate-100"
      }`}
    >
      {label}
    </button>
  );
}

function ProfileTab() {
  const [introInput, setIntroInput] = useState("");
  const [savedIntro, setSavedIntro] = useState("");

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [period, setPeriod] = useState("");
  const [description, setDescription] = useState("");
  const [learning, setLearning] = useState("");

  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);

  // Supabase에서 데이터를 불러오는 중인지 표시합니다.
  const [isLoading, setIsLoading] = useState(true);

  // 저장, 수정, 삭제 중인지 표시합니다.
  // 버튼을 여러 번 누르는 실수를 줄이기 위한 상태입니다.
  const [isSaving, setIsSaving] = useState(false);

  // 내 프로필 탭이 처음 열릴 때 Supabase에서 소개글과 활동 경험을 불러옵니다.
  useEffect(() => {
    loadProfileData();
  }, []);

  async function loadProfileData() {
    setIsLoading(true);

    const { data: profileData, error: profileError } = await supabase
      .from("profiles")
      .select("id, intro")
      .eq("id", 1)
      .maybeSingle();

    if (profileError) {
      console.error("프로필 불러오기 오류:", profileError);
      alert("프로필을 불러오는 중 오류가 발생했습니다.");
    }

    if (profileData) {
      setIntroInput(profileData.intro || "");
      setSavedIntro(profileData.intro || "");
    }

    const { data: experienceData, error: experienceError } = await supabase
      .from("experiences")
      .select("id, title, category, period, description, learning")
      .order("created_at", { ascending: false });

    if (experienceError) {
      console.error("활동 경험 불러오기 오류:", experienceError);
      alert("활동 경험을 불러오는 중 오류가 발생했습니다.");
    }

    if (experienceData) {
      setExperiences(experienceData);
    }

    setIsLoading(false);
  }

  async function handleSaveIntro() {
    setIsSaving(true);

    const { error } = await supabase
      .from("profiles")
      .update({
        intro: introInput,
        updated_at: new Date().toISOString(),
      })
      .eq("id", 1);

    if (error) {
      console.error("소개글 저장 오류:", error);
      alert("소개글 저장 중 오류가 발생했습니다.");
      setIsSaving(false);
      return;
    }

    setSavedIntro(introInput);
    setIsSaving(false);
    alert("소개글이 저장되었습니다.");
  }

  function resetExperienceForm() {
    setTitle("");
    setCategory("");
    setPeriod("");
    setDescription("");
    setLearning("");
    setEditingId(null);
  }

  async function handleSaveExperience() {
    if (!title.trim()) {
      alert("활동 경험 제목을 입력해주세요.");
      return;
    }

    setIsSaving(true);

    if (editingId !== null) {
      const { error } = await supabase
        .from("experiences")
        .update({
          title,
          category,
          period,
          description,
          learning,
          updated_at: new Date().toISOString(),
        })
        .eq("id", editingId);

      if (error) {
        console.error("활동 경험 수정 오류:", error);
        alert("활동 경험 수정 중 오류가 발생했습니다.");
        setIsSaving(false);
        return;
      }
    } else {
      const { error } = await supabase.from("experiences").insert({
        title,
        category,
        period,
        description,
        learning,
      });

      if (error) {
        console.error("활동 경험 추가 오류:", error);
        alert("활동 경험 추가 중 오류가 발생했습니다.");
        setIsSaving(false);
        return;
      }
    }

    resetExperienceForm();
    await loadProfileData();

    setIsSaving(false);
  }

  function handleEditExperience(experience: Experience) {
    setEditingId(experience.id);
    setTitle(experience.title);
    setCategory(experience.category);
    setPeriod(experience.period);
    setDescription(experience.description);
    setLearning(experience.learning);
  }

  async function handleDeleteExperience(id: number) {
    const shouldDelete = confirm("이 활동 경험을 삭제할까요?");
    if (!shouldDelete) return;

    setIsSaving(true);

    const { error } = await supabase.from("experiences").delete().eq("id", id);

    if (error) {
      console.error("활동 경험 삭제 오류:", error);
      alert("활동 경험 삭제 중 오류가 발생했습니다.");
      setIsSaving(false);
      return;
    }

    if (editingId === id) {
      resetExperienceForm();
    }

    await loadProfileData();

    setIsSaving(false);
  }

  return (
    <section>
      <h2 className="text-2xl font-bold text-slate-950">내 프로필</h2>
      <p className="mt-2 text-sm text-slate-600">
        간단 소개글과 활동 경험을 정리하는 공간입니다.
      </p>

      {isLoading ? (
        <div className="mt-6 rounded-2xl bg-slate-50 p-5 text-sm text-slate-500">
          Supabase에서 프로필 데이터를 불러오는 중입니다...
        </div>
      ) : (
        <div className="mt-6 space-y-6">
          <div className="rounded-2xl border border-slate-200 p-5">
            <h3 className="font-semibold text-slate-900">간단 소개글</h3>
            <p className="mt-2 text-sm text-slate-500">
              현직자가 나를 빠르게 이해할 수 있도록 짧게 소개해보세요.
            </p>

            <textarea
              value={introInput}
              onChange={(event) => setIntroInput(event.target.value)}
              placeholder="예: 서비스 기획 직무를 준비하고 있으며, 사용자 문제를 구조화하는 데 관심이 있습니다."
              className="mt-4 min-h-28 w-full rounded-2xl border border-slate-200 p-4 text-sm outline-none focus:border-slate-400"
            />

            <button
              onClick={handleSaveIntro}
              disabled={isSaving}
              className="mt-3 rounded-xl bg-slate-950 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {isSaving ? "저장 중..." : "소개글 저장"}
            </button>

            <div className="mt-5 rounded-2xl bg-slate-50 p-4">
              <p className="text-sm font-semibold text-slate-700">
                저장된 소개글
              </p>
              <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-600">
                {savedIntro || "아직 저장된 소개글이 없습니다."}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 p-5">
            <h3 className="font-semibold text-slate-900">활동 경험 추가</h3>
            <p className="mt-2 text-sm text-slate-500">
              프로젝트, 인턴, 대외활동, 공모전 등의 경험을 하나씩 추가해보세요.
            </p>

            <div className="mt-4 grid gap-3">
              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="경험 제목 예: 대학생 마케팅 서포터즈"
                className="rounded-2xl border border-slate-200 p-3 text-sm outline-none focus:border-slate-400"
              />

              <input
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                placeholder="경험 유형 예: 대외활동, 프로젝트, 인턴"
                className="rounded-2xl border border-slate-200 p-3 text-sm outline-none focus:border-slate-400"
              />

              <input
                value={period}
                onChange={(event) => setPeriod(event.target.value)}
                placeholder="기간 예: 2024.03 ~ 2024.08"
                className="rounded-2xl border border-slate-200 p-3 text-sm outline-none focus:border-slate-400"
              />

              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="경험 설명 예: 브랜드 SNS 콘텐츠를 기획하고 카드뉴스를 제작했습니다."
                className="min-h-24 rounded-2xl border border-slate-200 p-3 text-sm outline-none focus:border-slate-400"
              />

              <textarea
                value={learning}
                onChange={(event) => setLearning(event.target.value)}
                placeholder="배운 점 또는 성과 예: 타깃 사용자에 맞는 메시지 설계의 중요성을 배웠습니다."
                className="min-h-24 rounded-2xl border border-slate-200 p-3 text-sm outline-none focus:border-slate-400"
              />
            </div>

            <div className="mt-4 flex gap-2">
              <button
                onClick={handleSaveExperience}
                disabled={isSaving}
                className="rounded-xl bg-slate-950 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                {isSaving
                  ? "저장 중..."
                  : editingId !== null
                    ? "경험 수정 완료"
                    : "경험 추가"}
              </button>

              {editingId !== null && (
                <button
                  onClick={resetExperienceForm}
                  disabled={isSaving}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:text-slate-300"
                >
                  수정 취소
                </button>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 p-5">
            <h3 className="font-semibold text-slate-900">활동 경험 목록</h3>

            {experiences.length === 0 ? (
              <p className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">
                아직 등록한 활동 경험이 없습니다.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {experiences.map((experience) => (
                  <div
                    key={experience.id}
                    className="rounded-2xl border border-slate-200 p-4"
                  >
                    <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                      <div>
                        <h4 className="font-semibold text-slate-950">
                          {experience.title}
                        </h4>
                        <p className="mt-1 text-sm text-slate-500">
                          {experience.category || "유형 미입력"} ·{" "}
                          {experience.period || "기간 미입력"}
                        </p>
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEditExperience(experience)}
                          disabled={isSaving}
                          className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:text-slate-300"
                        >
                          수정
                        </button>
                        <button
                          onClick={() => handleDeleteExperience(experience.id)}
                          disabled={isSaving}
                          className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:text-red-300"
                        >
                          삭제
                        </button>
                      </div>
                    </div>

                    <div className="mt-4 space-y-3 text-sm leading-6 text-slate-600">
                      <div>
                        <p className="font-semibold text-slate-700">설명</p>
                        <p className="whitespace-pre-line">
                          {experience.description || "설명이 없습니다."}
                        </p>
                      </div>
                      <div>
                        <p className="font-semibold text-slate-700">
                          배운 점 / 성과
                        </p>
                        <p className="whitespace-pre-line">
                          {experience.learning ||
                            "배운 점 또는 성과가 없습니다."}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

function MentorsTab({
  onAddMentorRequest,
}: {
  onAddMentorRequest: (request: MentorRequest) => Promise<void>;
}) {
  const [selectedMentor, setSelectedMentor] = useState<Mentor | null>(null);
  const [requestTitle, setRequestTitle] = useState("");
  const [requestMessage, setRequestMessage] = useState("");
  const [isRequestSent, setIsRequestSent] = useState(false);
  const [isSendingRequest, setIsSendingRequest] = useState(false);

  function handleSelectMentor(mentor: Mentor) {
    setSelectedMentor(mentor);
    setRequestTitle("");
    setRequestMessage("");
    setIsRequestSent(false);
  }

  async function handleSendRequest() {
    if (!selectedMentor) {
      alert("요청할 현직자를 먼저 선택해주세요.");
      return;
    }

    if (!requestTitle.trim()) {
      alert("요청 제목을 입력해주세요.");
      return;
    }

    if (!requestMessage.trim()) {
      alert("요청 내용을 입력해주세요.");
      return;
    }

    setIsSendingRequest(true);

    const newRequest: MentorRequest = {
      id: Date.now(),
      mentorName: selectedMentor.name,
      mentorRole: selectedMentor.role,
      title: requestTitle,
      message: requestMessage,
      status: "요청됨",
      createdAt: new Date().toLocaleDateString("ko-KR"),
    };

    // 부모 컴포넌트의 저장 함수를 실행합니다.
    // 이 함수 안에서 Supabase mentor_requests 테이블에 저장됩니다.
    await onAddMentorRequest(newRequest);

    setIsRequestSent(true);
    setRequestTitle("");
    setRequestMessage("");
    setIsSendingRequest(false);
  }

  return (
    <section>
      <h2 className="text-2xl font-bold text-slate-950">현직자 매칭</h2>
      <p className="mt-2 text-sm text-slate-600">
        등록된 현직자를 확인하고 피드백 요청을 보낼 수 있는 공간입니다.
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1fr]">
        <div>
          <h3 className="font-semibold text-slate-900">현직자 목록</h3>
          <div className="mt-4 space-y-3">
            {mentors.map((mentor) => (
              <button
                key={mentor.id}
                onClick={() => handleSelectMentor(mentor)}
                className={`w-full rounded-2xl border p-4 text-left transition ${
                  selectedMentor?.id === mentor.id
                    ? "border-slate-950 bg-slate-50"
                    : "border-slate-200 bg-white hover:bg-slate-50"
                }`}
              >
                <h4 className="font-semibold text-slate-950">{mentor.name}</h4>
                <p className="mt-1 text-sm text-slate-500">
                  {mentor.company} · {mentor.role} · {mentor.years}
                </p>
                <p className="mt-3 text-sm leading-6 text-slate-600">
                  {mentor.intro}
                </p>

                <div className="mt-3 flex flex-wrap gap-2">
                  {mentor.helpAreas.map((area) => (
                    <span
                      key={area}
                      className="rounded-full bg-white px-3 py-1 text-xs text-slate-500 ring-1 ring-slate-200"
                    >
                      {area}
                    </span>
                  ))}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 p-5">
          <h3 className="font-semibold text-slate-900">요청 작성</h3>

          {!selectedMentor ? (
            <p className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">
              왼쪽에서 현직자를 선택하면 요청 메시지를 작성할 수 있습니다.
            </p>
          ) : (
            <div className="mt-4">
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="text-sm font-semibold text-slate-700">
                  선택한 현직자
                </p>
                <p className="mt-2 text-sm text-slate-600">
                  {selectedMentor.name} · {selectedMentor.role}
                </p>
              </div>

              <div className="mt-4 grid gap-3">
                <input
                  value={requestTitle}
                  onChange={(event) => setRequestTitle(event.target.value)}
                  placeholder="요청 제목 예: 서비스 기획 포트폴리오 피드백 요청"
                  className="rounded-2xl border border-slate-200 p-3 text-sm outline-none focus:border-slate-400"
                />

                <textarea
                  value={requestMessage}
                  onChange={(event) => setRequestMessage(event.target.value)}
                  placeholder="요청 내용 예: 제 활동 경험이 직무와 잘 연결되는지 피드백 받고 싶습니다."
                  className="min-h-36 rounded-2xl border border-slate-200 p-3 text-sm outline-none focus:border-slate-400"
                />
              </div>

              <button
                onClick={handleSendRequest}
                disabled={isSendingRequest}
                className="mt-4 rounded-xl bg-slate-950 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                {isSendingRequest ? "요청 저장 중..." : "요청 보내기"}
              </button>

              {isRequestSent && (
                <div className="mt-4 rounded-2xl bg-green-50 p-4 text-sm text-green-700">
                  요청이 Supabase에 저장되었습니다. 피드백 탭에서 요청 로그를
                  확인할 수 있습니다.
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function FeedbackTab({ mentorRequests }: { mentorRequests: MentorRequest[] }) {
  const [memoTitle, setMemoTitle] = useState("");
  const [memoContent, setMemoContent] = useState("");
  const [feedbackMemos, setFeedbackMemos] = useState<FeedbackMemo[]>([]);
  const [editingMemoId, setEditingMemoId] = useState<number | null>(null);

  // Supabase에서 피드백 메모를 불러오는 중인지 표시합니다.
  const [isLoadingMemos, setIsLoadingMemos] = useState(true);

  // 저장, 수정, 삭제 중인지 표시합니다.
  // 버튼을 여러 번 누르는 실수를 줄이기 위해 사용합니다.
  const [isSavingMemo, setIsSavingMemo] = useState(false);

  // 피드백 탭이 처음 열릴 때 Supabase에서 피드백 메모 목록을 불러옵니다.
  useEffect(() => {
    loadFeedbackMemos();
  }, []);

  async function loadFeedbackMemos() {
    setIsLoadingMemos(true);

    const { data, error } = await supabase
      .from("feedback_memos")
      .select("id, title, content, created_at")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("피드백 메모 불러오기 오류:", error);
      alert("피드백 메모를 불러오는 중 오류가 발생했습니다.");
      setIsLoadingMemos(false);
      return;
    }

    if (data) {
      // Supabase의 created_at 값을 화면에서 보기 쉬운 날짜 형태로 바꿉니다.
      const formattedMemos: FeedbackMemo[] = data.map((memo) => ({
        id: memo.id,
        title: memo.title,
        content: memo.content,
        createdAt: new Date(memo.created_at).toLocaleDateString("ko-KR"),
      }));

      setFeedbackMemos(formattedMemos);
    }

    setIsLoadingMemos(false);
  }

  function resetMemoForm() {
    setMemoTitle("");
    setMemoContent("");
    setEditingMemoId(null);
  }

  async function handleSaveMemo() {
    if (!memoTitle.trim()) {
      alert("피드백 제목을 입력해주세요.");
      return;
    }

    if (!memoContent.trim()) {
      alert("피드백 내용을 입력해주세요.");
      return;
    }

    setIsSavingMemo(true);

    if (editingMemoId !== null) {
      // editingMemoId가 있으면 기존 피드백 메모를 수정합니다.
      const { error } = await supabase
        .from("feedback_memos")
        .update({
          title: memoTitle,
          content: memoContent,
          updated_at: new Date().toISOString(),
        })
        .eq("id", editingMemoId);

      if (error) {
        console.error("피드백 메모 수정 오류:", error);
        alert("피드백 메모 수정 중 오류가 발생했습니다.");
        setIsSavingMemo(false);
        return;
      }
    } else {
      // editingMemoId가 없으면 새 피드백 메모를 추가합니다.
      const { error } = await supabase.from("feedback_memos").insert({
        title: memoTitle,
        content: memoContent,
      });

      if (error) {
        console.error("피드백 메모 저장 오류:", error);
        alert("피드백 메모 저장 중 오류가 발생했습니다.");
        setIsSavingMemo(false);
        return;
      }
    }

    resetMemoForm();

    // 저장 후 Supabase에서 다시 목록을 불러옵니다.
    // 이렇게 해야 화면과 실제 DB 상태가 정확히 맞습니다.
    await loadFeedbackMemos();

    setIsSavingMemo(false);
  }

  function handleEditMemo(memo: FeedbackMemo) {
    setEditingMemoId(memo.id);
    setMemoTitle(memo.title);
    setMemoContent(memo.content);
  }

  async function handleDeleteMemo(id: number) {
    const shouldDelete = confirm("이 피드백 메모를 삭제할까요?");
    if (!shouldDelete) return;

    setIsSavingMemo(true);

    const { error } = await supabase.from("feedback_memos").delete().eq("id", id);

    if (error) {
      console.error("피드백 메모 삭제 오류:", error);
      alert("피드백 메모 삭제 중 오류가 발생했습니다.");
      setIsSavingMemo(false);
      return;
    }

    if (editingMemoId === id) {
      resetMemoForm();
    }

    await loadFeedbackMemos();

    setIsSavingMemo(false);
  }

  return (
    <section>
      <h2 className="text-2xl font-bold text-slate-950">피드백</h2>
      <p className="mt-2 text-sm text-slate-600">
        보낸 요청과 받은 피드백을 확인하는 공간입니다.
      </p>

      <div className="mt-6 space-y-6">
        <div className="rounded-2xl border border-slate-200 p-5">
          <h3 className="font-semibold text-slate-900">요청 로그</h3>

          {mentorRequests.length === 0 ? (
            <p className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">
              아직 보낸 요청이 없습니다. 현직자 매칭 탭에서 요청을 보내보세요.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {mentorRequests.map((request) => (
                <div
                  key={request.id}
                  className="rounded-2xl border border-slate-200 p-4"
                >
                  <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
                    <div>
                      <h4 className="font-semibold text-slate-950">
                        {request.title}
                      </h4>
                      <p className="mt-1 text-sm text-slate-500">
                        {request.mentorName} · {request.mentorRole} ·{" "}
                        {request.createdAt}
                      </p>
                    </div>

                    <span className="w-fit rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                      {request.status}
                    </span>
                  </div>

                  <p className="mt-3 whitespace-pre-line text-sm leading-6 text-slate-600">
                    {request.message}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 p-5">
          <h3 className="font-semibold text-slate-900">피드백 메모 작성</h3>
          <p className="mt-2 text-sm text-slate-500">
            현직자에게 받은 피드백이나 스스로 정리한 개선점을 기록하세요.
          </p>

          <div className="mt-4 grid gap-3">
            <input
              value={memoTitle}
              onChange={(event) => setMemoTitle(event.target.value)}
              placeholder="피드백 제목 예: 포트폴리오 구성 피드백"
              className="rounded-2xl border border-slate-200 p-3 text-sm outline-none focus:border-slate-400"
            />

            <textarea
              value={memoContent}
              onChange={(event) => setMemoContent(event.target.value)}
              placeholder="피드백 내용 예: 경험을 단순 나열하기보다 문제 상황, 내가 한 행동, 결과 중심으로 정리하면 좋다는 피드백을 받았습니다."
              className="min-h-32 rounded-2xl border border-slate-200 p-3 text-sm outline-none focus:border-slate-400"
            />
          </div>

          <div className="mt-4 flex gap-2">
            <button
              onClick={handleSaveMemo}
              disabled={isSavingMemo}
              className="rounded-xl bg-slate-950 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {isSavingMemo
                ? "저장 중..."
                : editingMemoId !== null
                  ? "피드백 수정 완료"
                  : "피드백 저장"}
            </button>

            {editingMemoId !== null && (
              <button
                onClick={resetMemoForm}
                disabled={isSavingMemo}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:text-slate-300"
              >
                수정 취소
              </button>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 p-5">
          <h3 className="font-semibold text-slate-900">피드백 메모 목록</h3>

          {isLoadingMemos ? (
            <p className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">
              Supabase에서 피드백 메모를 불러오는 중입니다...
            </p>
          ) : feedbackMemos.length === 0 ? (
            <p className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">
              아직 기록한 피드백 메모가 없습니다.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {feedbackMemos.map((memo) => (
                <div
                  key={memo.id}
                  className="rounded-2xl border border-slate-200 p-4"
                >
                  <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                    <div>
                      <h4 className="font-semibold text-slate-950">
                        {memo.title}
                      </h4>
                      <p className="mt-1 text-sm text-slate-500">
                        {memo.createdAt}
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEditMemo(memo)}
                        disabled={isSavingMemo}
                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:text-slate-300"
                      >
                        수정
                      </button>
                      <button
                        onClick={() => handleDeleteMemo(memo.id)}
                        disabled={isSavingMemo}
                        className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:text-red-300"
                      >
                        삭제
                      </button>
                    </div>
                  </div>

                  <p className="mt-3 whitespace-pre-line text-sm leading-6 text-slate-600">
                    {memo.content}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
