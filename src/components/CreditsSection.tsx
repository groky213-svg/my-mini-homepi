import React from 'react';
import { MyArtworkItem } from '../types';

interface CreditsSectionProps {
  artworks: MyArtworkItem[];
}

export const CreditsSection: React.FC<CreditsSectionProps> = ({ artworks }) => {
  return (
    <div className="w-full flex flex-col gap-3 font-pixel text-xs text-gray-700">
      {/* Unofficial Fan-Made Notice */}
      <div className="bg-[#fff5f7] border-2 border-[#f497b8] p-3.5 rounded-xs flex flex-col gap-1.5">
        <div className="text-sm font-bold text-[#be185d]">
          팬 메이드 프로젝트 안내 (공식 서비스 아님)
        </div>
        <p className="text-xs text-gray-700 leading-relaxed">
          이 웹사이트는 1990년대 후반~2000년대 초반 미니홈피 감성을 오마주하여 제작한 <b>팬 메이드(Fan-Made) 학습·포트폴리오 페이지</b>입니다.
          실제 서비스인 <b>싸이월드(Cyworld) 공식 페이지가 아니며</b>, 관련 상표·서비스와 어떠한 공식 제휴나 승인 관계도 없습니다.
        </p>
      </div>

      {/* 3-Column Credits Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {/* Column 1: AI Usage */}
        <div className="bg-white border border-[#cbd5e1] p-3 rounded-xs flex flex-col gap-2">
          <h4 className="text-xs font-bold text-[#1a365d] pb-1.5 border-b border-dotted border-gray-300">
            AI 사용 내역 (AI Usage)
          </h4>
          <ul className="flex flex-col gap-1.5 text-xs text-gray-600 leading-relaxed list-disc pl-4">
            <li>
              <b>UI·프론트엔드 구현</b>: React, TypeScript, Tailwind CSS 및 Three.js 3D 뷰어 코드 작성 보조에 생성형 AI 코딩 도구를 활용했습니다.
            </li>
            <li>
              <b>비주얼 보조 생성</b>: 내 작품 전시 슬롯 중 AI 보조 제작 표기 이미지(작품 02·03)는 생성형 이미지 모델(Gemini)로 제작되었습니다.
            </li>
            <li>
              <b>샘플 문구 구성</b>: 일부 방명록·일촌평 예시 텍스트 작성에 AI 보조가 사용되었습니다.
            </li>
          </ul>
        </div>

        {/* Column 2: Images & 3D Sources */}
        <div className="bg-white border border-[#cbd5e1] p-3 rounded-xs flex flex-col gap-2">
          <h4 className="text-xs font-bold text-[#1a365d] pb-1.5 border-b border-dotted border-gray-300">
            이미지 · 3D 모델 출처
          </h4>
          <ul className="flex flex-col gap-1.5 text-xs text-gray-600 leading-relaxed list-disc pl-4">
            {artworks.map((art) => (
              <li key={art.id}>
                <b>작품 {art.indexLabel} ({art.title})</b>: {art.sourceNote}
              </li>
            ))}
            <li>
              <b>3D 의상 모델 4점</b>: 사용자 제공 GLB 모델 파일(Y2K 의상 세트 · 오션 퍼시픽 파스텔 체크 셔츠 · 핫핑크 도트 오프숄더 · NYN 그레이 폴로)
            </li>
            <li>
              <b>참고 사진첩 이미지</b>: 사용자 업로드 Y2K 의류 사진 5점(플랫레이·상의 아카이브) 및 Unsplash 무료 샘플 사진
            </li>
          </ul>
        </div>

        {/* Column 3: Fonts, Audio & Fictional Notice */}
        <div className="bg-white border border-[#cbd5e1] p-3 rounded-xs flex flex-col gap-2">
          <h4 className="text-xs font-bold text-[#1a365d] pb-1.5 border-b border-dotted border-gray-300">
            폰트 · 오디오 · 가상 인물 고지
          </h4>
          <ul className="flex flex-col gap-1.5 text-xs text-gray-600 leading-relaxed list-disc pl-4">
            <li>
              <b>가상 인물 안내</b>: 방명록·일촌평·파도타기에 등장하는 <b>준호, 소희, 하라, 민우, 익명 1촌</b> 등은 시연을 위해 만든 <b>가상 인물</b>입니다.
            </li>
            <li>
              <b>레트로 웹폰트</b>: NeoDunggeunmo(둥근모꼴), Galmuri11 오픈소스 한글 비트맵 폰트 사용
            </li>
            <li>
              <b>BGM & 효과음</b>: 외부 저작권 음원 대신 브라우저 Web Audio API로 실시간 합성한 레트로 신스 사운드를 사용합니다.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};
