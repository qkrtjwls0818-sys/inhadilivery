import { useEffect, useState } from 'react';
import {
  Bike,
  CheckCircle2,
  Flame,
  Lock,
  ShieldCheck,
  Ticket,
} from 'lucide-react';
import { PICKUP_ZONES, StudentProfile } from '../types/delivery';

interface OnboardingScreenProps {
  onVerified: (profile: StudentProfile) => void;
}

export function OnboardingScreen({ onVerified }: OnboardingScreenProps) {
  const [authMethod, setAuthMethod] = useState<'webmail' | 'mobile_id'>('webmail');
  const [studentId, setStudentId] = useState('202445012');
  const [code, setCode] = useState('849201');
  const [secondsLeft, setSecondsLeft] = useState(178); // 02:58
  const [codeSent, setCodeSent] = useState(true);
  const [studentName, setStudentName] = useState('김민수');
  const [department, setDepartment] = useState('컴퓨터정보과');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!codeSent || secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [codeSent, secondsLeft]);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleRequestCode = () => {
    setErrorMsg(null);
    const cleanId = studentId.trim();
    if (!cleanId) {
      setErrorMsg('학번(웹메일 아이디)을 입력해 주세요.');
      return;
    }
    const generated = String(Math.floor(100000 + Math.random() * 900000));
    setCode(generated);
    setSecondsLeft(178);
    setCodeSent(true);
  };

  const handleVerify = () => {
    setErrorMsg(null);
    const cleanId = studentId.trim();
    if (!cleanId) {
      setErrorMsg('인하공전 학번 또는 웹메일 아이디를 입력해 주세요.');
      return;
    }

    if (authMethod === 'webmail') {
      if (code.trim().length !== 6) {
        setErrorMsg('6자리 인증번호를 모두 입력해 주세요.');
        return;
      }
    } else if (!studentName.trim()) {
      setErrorMsg('모바일 학생증 이름을 입력해 주세요.');
      return;
    }

    onVerified({
      studentId: cleanId,
      email: `${cleanId}@itc.ac.kr`,
      displayName: `${department.trim() || '인하공전'} ${studentName.trim() || '학우'}`,
      department: department.trim() || '컴퓨터정보과',
      verifiedAt: new Date().toISOString(),
      welcomeCouponAvailable: true,
      defaultPickupZone: PICKUP_ZONES[0],
    });
  };

  return (
    <div className="min-h-screen bg-[#F6F7F9] flex flex-col justify-between px-4 py-6 sm:py-10">
      <div className="w-full max-w-5xl mx-auto flex-1 flex flex-col lg:grid lg:grid-cols-12 lg:gap-10 lg:items-center">
        {/* Left Hero / Branding */}
        <div className="lg:col-span-6 space-y-4">
          <div className="inline-flex items-center gap-1.5 bg-[#FF5733] text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-sm">
            <Bike size={14} strokeWidth={2.4} />
            <span>인하배달</span>
          </div>

          <h1 className="text-[30px] sm:text-4xl lg:text-[42px] font-extrabold text-slate-900 leading-[1.22] tracking-tight text-balance">
            인하공전 재학생끼리
            <br />
            배달비 0원 도전
          </h1>

          <p className="text-[15px] sm:text-base text-slate-500 font-medium">
            인하대 후문 맛집, 공강 시간 30분 컷!
          </p>

          <div className="inline-flex items-center gap-2 bg-[#1C2536] text-white px-4 py-2.5 rounded-full text-xs sm:text-[13px] font-semibold shadow-sm max-w-full">
            <Flame size={15} className="text-[#FF5733] shrink-0" fill="#FF5733" />
            <span className="truncate">
              오늘 1,420명의 인하공전 학우가 평균 3,200원 아꼈어요
            </span>
          </div>

          {/* Desktop supplementary campus proof strip */}
          <div className="hidden lg:grid grid-cols-3 gap-3 pt-4">
            <div className="bg-white border border-slate-200/80 rounded-2xl p-4">
              <p className="text-xs text-slate-500 font-medium">교내 수령 구역</p>
              <p className="text-base font-bold text-slate-900 mt-1">7호관·도서관·정문·후문</p>
            </div>
            <div className="bg-white border border-slate-200/80 rounded-2xl p-4">
              <p className="text-xs text-slate-500 font-medium">평균 N빵 배달비</p>
              <p className="text-base font-bold text-[#FF5733] mt-1 tabular-nums">1,000원 ~ 1,200원</p>
            </div>
            <div className="bg-white border border-slate-200/80 rounded-2xl p-4">
              <p className="text-xs text-slate-500 font-medium">재학생 인증</p>
              <p className="text-base font-bold text-emerald-600 mt-1">@itc.ac.kr 10초 완료</p>
            </div>
          </div>
        </div>

        {/* Right Auth Card + Primary CTA */}
        <div className="lg:col-span-6 mt-5 lg:mt-0 flex flex-col gap-4">
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-[0_8px_30px_rgba(15,23,42,0.05)] p-5 sm:p-6">
            {/* Segmented Control */}
            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-2xl mb-5">
              <button
                type="button"
                onClick={() => {
                  setAuthMethod('webmail');
                  setErrorMsg(null);
                }}
                className={`min-h-[42px] px-2 rounded-xl text-xs sm:text-[13px] font-bold transition-all whitespace-nowrap ${
                  authMethod === 'webmail'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                @itc.ac.kr 웹메일 10초 인증
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMethod('mobile_id');
                  setErrorMsg(null);
                }}
                className={`min-h-[42px] px-2 rounded-xl text-xs sm:text-[13px] font-bold transition-all whitespace-nowrap ${
                  authMethod === 'mobile_id'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                모바일 학생증 즉시 인증
              </button>
            </div>

            {authMethod === 'webmail' ? (
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="student-webmail-id"
                    className="block text-xs font-bold text-slate-700 mb-2"
                  >
                    학교 웹메일 아이디
                  </label>
                  <div className="flex items-stretch gap-2">
                    <div className="flex-1 flex items-center bg-slate-50 border border-slate-200 rounded-2xl px-3.5 h-12 focus-within:border-[#FF5733] focus-within:bg-white transition-colors">
                      <input
                        id="student-webmail-id"
                        type="text"
                        value={studentId}
                        onChange={(e) => setStudentId(e.target.value)}
                        placeholder="학번 입력"
                        className="w-full bg-transparent text-sm font-semibold text-slate-900 outline-none tabular-nums"
                      />
                      <span className="text-xs sm:text-sm font-medium text-slate-400 shrink-0 ml-1">
                        @itc.ac.kr
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleRequestCode}
                      className="px-4 h-12 rounded-2xl bg-[#1C2536] hover:bg-slate-800 text-white text-xs sm:text-sm font-bold shrink-0 transition-colors active:scale-[0.98]"
                    >
                      인증번호 받기
                    </button>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label
                      htmlFor="otp-code-input"
                      className="text-xs font-bold text-slate-700"
                    >
                      인증번호 6자리
                    </label>
                    <span className="text-xs font-bold text-[#B93815] tabular-nums">
                      {formatTimer(secondsLeft)}
                    </span>
                  </div>
                  <input
                    id="otp-code-input"
                    type="text"
                    maxLength={6}
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/[^0-9]/g, ''))}
                    placeholder="6자리 숫자 입력"
                    className="w-full h-12 px-4 rounded-2xl bg-slate-50 border border-slate-200 text-base font-bold tracking-[0.22em] text-slate-900 outline-none focus:border-[#FF5733] focus:bg-white transition-colors tabular-nums"
                  />
                </div>

                {code.length === 6 ? (
                  <div className="flex items-center gap-1.5 text-emerald-600 text-xs font-semibold pt-1">
                    <CheckCircle2 size={15} className="shrink-0" />
                    <span>인하공전 재학생 메일 확인이 준비되었습니다.</span>
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 pt-1">
                    웹메일로 발송된 6자리 숫자를 입력해 주세요.
                  </p>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3.5 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#1C2536] text-white flex items-center justify-center shrink-0">
                    <ShieldCheck size={20} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900">
                      인하공전 모바일 학생증 연동
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      재학 상태 확인 후 즉시 웰컴 쿠폰이 발급됩니다.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      학번
                    </label>
                    <input
                      type="text"
                      value={studentId}
                      onChange={(e) => setStudentId(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-900 outline-none focus:border-[#FF5733] tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      이름
                    </label>
                    <input
                      type="text"
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-900 outline-none focus:border-[#FF5733]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    소속 학과
                  </label>
                  <input
                    type="text"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-900 outline-none focus:border-[#FF5733]"
                  />
                </div>
              </div>
            )}

            {errorMsg && (
              <p className="mt-3 text-xs font-semibold text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                {errorMsg}
              </p>
            )}
          </div>

          <div className="flex items-center justify-center gap-1.5 text-xs text-slate-400 py-1">
            <Lock size={13} className="shrink-0" />
            <span>학번·개인정보는 재학 여부 확인 직후 암호화 파기됩니다</span>
          </div>

          <button
            type="button"
            onClick={handleVerify}
            className="w-full h-14 rounded-2xl bg-[#FF5733] hover:bg-[#E84722] active:scale-[0.99] transition-all text-white font-bold text-[15px] shadow-[0_8px_20px_rgba(255,87,51,0.28)] flex items-center justify-center gap-2"
          >
            <Ticket size={18} strokeWidth={2.2} />
            <span>인증하고 웰컴 배달비 3,000원 쿠폰 받기</span>
          </button>
        </div>
      </div>
    </div>
  );
}
