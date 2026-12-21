// 시도 목록 (전국공동주택 CSV의 "시도" 값과 글자까지 똑같아야 함)
// - name  : 서버에 보내는 값 (CSV 값 그대로)
// - label : 화면에 보여줄 짧은 이름
// 시군구 목록은 여기에 적지 않고 서버(/api/regions/sigungu?sido=...)에서 받아온다

const regions = [
    { name: "서울특별시",         label: "서울" },
    { name: "부산광역시",         label: "부산" },
    { name: "대구광역시",         label: "대구" },
    { name: "인천광역시",         label: "인천" },
    { name: "전남광주통합특별시", label: "전남광주" },
    { name: "대전광역시",         label: "대전" },
    { name: "울산광역시",         label: "울산" },
    { name: "세종특별자치시",     label: "세종" },
    { name: "경기도",             label: "경기" },
    { name: "강원특별자치도",     label: "강원" },
    { name: "충청북도",           label: "충북" },
    { name: "충청남도",           label: "충남" },
    { name: "전북특별자치도",     label: "전북" },
    { name: "경상북도",           label: "경북" },
    { name: "경상남도",           label: "경남" },
    { name: "제주특별자치도",     label: "제주" },
];

export default regions;
