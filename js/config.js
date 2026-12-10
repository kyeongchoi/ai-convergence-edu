/**
 * AI 융합교육 연구회 웹사이트 설정 파일
 *
 * Google Apps Script 배포 후 발급된 웹 앱 URL을 아래 GAS_WEB_APP_URL에 입력하세요.
 * URL이 비어 있으면 로컬 미리보기용 데모 모드(브라우저 저장소)로 자동 동작합니다.
 */
const SITE_CONFIG = {
  // 예: 'https://script.google.com/macros/s/AKfycbx.../exec'
  GAS_WEB_APP_URL: 'https://script.google.com/macros/s/AKfycbxNCH1phWTAJL-Ijfh4UjdzsGnCaC7Z0tI-oNuj0HIiW_1ivZXkpxBUeuknAXiwXE3NAw/exec',

  SITE_NAME: 'AI 융합교육 연구회',
  SITE_SUBTITLE: 'AI Convergence Education Research Association',
  CONTACT_EMAIL: 'kyeong@mokwon.ac.kr',

  GEOGEBRA_LINKS: {
    korea: {
      name: 'GeoGebra 한국 공식 사이트',
      url: 'http://www.geogebra.or.kr',
      description: '국내 수학교육 연구자 및 교사들이 공유하는 한국어 GeoGebra 자료, 연수 소식 및 커뮤니티'
    },
    global: {
      name: 'GeoGebra 글로벌 공식 사이트',
      url: 'http://www.geogebra.org',
      description: '전 세계 수학·과학 인터랙티브 애플릿, 그래프 계산기, 기하·3D 도구 및 수업 리소스'
    }
  },

  // 데모 모드(GAS URL 미설정 시) 전용 초기 예시 데이터
  DEMO_EVENTS: [
    {
      id: 'evt_demo_1',
      title: '2026 AI 기반 수학·과학 융합 수업 설계 워크숍',
      category: '워크숍',
      startDate: '2026-12-19',
      endDate: '2026-12-19',
      time: '14:00 - 17:00',
      location: '목원대학교 사범대학 세미나실 / 온라인 병행',
      summary: '생성형 AI와 GeoGebra를 결합한 탐구 중심 수학·과학 수업 설계 실습을 진행합니다.',
      details: '본 워크숍에서는 AI 프롬프트 엔지니어링을 활용한 맞춤형 수학 문항 생성, GeoGebra 애플릿과의 연계 시각화, 과학 실험 데이터 분석 수업 사례를 함께 실습합니다.',
      registerUrl: '',
      status: '모집중',
      createdAt: '2026-12-01'
    },
    {
      id: 'evt_demo_2',
      title: '제12회 AI 융합교육 연구회 정기 학술 세미나',
      category: '세미나',
      startDate: '2027-01-16',
      endDate: '2027-01-16',
      time: '15:00 - 17:30',
      location: '온라인 (Zoom)',
      summary: '중·고등학교 교과 현장 적용 사례 발표 및 AI 리터러시 평가 루브릭 토론',
      details: '수학, 물리, 생명과학, 정보 교과 교사들의 2학기 AI 융합 수업 운영 결과를 공유하고, 2027년 공동 연구 주제를 논의합니다.',
      registerUrl: '',
      status: '예정',
      createdAt: '2026-12-05'
    },
    {
      id: 'evt_demo_3',
      title: 'GeoGebra와 AI로 여는 동적 기하 탐구 특강',
      category: '연수',
      startDate: '2026-11-21',
      endDate: '2026-11-21',
      time: '10:00 - 13:00',
      location: '목원대학교 창조관',
      summary: 'GeoGebra 3D 및 CAS 기능과 AI 튜터를 활용한 고등학교 기하·미적분 지도법',
      details: 'GeoGebra 한국 커뮤니티 우수 사례를 중심으로 학생 주도형 시각화 탐구 수업 자료를 직접 제작해 보는 연수였습니다.',
      registerUrl: '',
      status: '종료',
      createdAt: '2026-11-01'
    }
  ],

  DEMO_RESOURCES: [
    {
      id: 'res_demo_1',
      title: 'GeoGebra + AI 활용 미적분 시각화 탐구 활동지',
      subject: '수학',
      author: 'AI 융합교육 연구회',
      description: '도함수와 정적분의 기하학적 의미를 GeoGebra 동적 애플릿과 AI 질의응답으로 탐구하는 고등학교 수업 지도안 및 활동지입니다.',
      fileUrl: 'http://www.geogebra.or.kr',
      fileName: '미적분_시각화_탐구자료.pdf',
      fileId: '',
      tags: 'GeoGebra, 미적분, AI프롬프트',
      createdAt: '2026-12-08'
    },
    {
      id: 'res_demo_2',
      title: '생성형 AI를 활용한 물리 운동 데이터 분석 수업안',
      subject: '과학',
      author: 'AI 융합교육 연구회',
      description: '스마트폰 센서로 측정한 진자 운동 및 자유낙하 데이터를 AI와 파이썬으로 분석·시각화하는 과학 탐구 수업 자료입니다.',
      fileUrl: 'http://www.geogebra.org',
      fileName: '물리_데이터분석_수업안.pdf',
      fileId: '',
      tags: '물리, 데이터분석, 탐구실험',
      createdAt: '2026-12-03'
    },
    {
      id: 'res_demo_3',
      title: '교과 융합 AI 리터러시 프로젝트 평가 루브릭',
      subject: '융합',
      author: 'AI 융합교육 연구회',
      description: '수학·과학·인문 교과에서 학생들의 AI 활용 과정을 공정하게 평가할 수 있는 과정 중심 평가 기준표와 예시입니다.',
      fileUrl: 'http://www.geogebra.org',
      fileName: 'AI_융합_평가루브릭.pdf',
      fileId: '',
      tags: '평가, 루브릭, 융합교육',
      createdAt: '2026-11-25'
    }
  ]
};
