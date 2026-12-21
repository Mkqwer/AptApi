package com.example.AptApi.dto;

import lombok.Data;
import lombok.NoArgsConstructor;

// 단지 상세 화면에 보여줄 정보
// 공공 API 2개 (기본정보 getAphusBassInfoV5 + 상세정보 getAphusDtlInfoV5)를 합쳐서 담는다

@Data
@NoArgsConstructor
public class AptDetailDTO {

	// ===== 기본정보 (getAphusBassInfoV5) =====
		private String kaptCode;         // kaptCode     단지코드
		private String kaptName;         // kaptName     단지명
		private String address;          // doroJuso     도로명주소
		private int households;          // 세대수 (CSV 값 사용 - 지역 통계와 같은 기준)
		private int dongCount;           // kaptDongCnt  동수
		private int topFloor;            // kaptTopFloor 최고층수
		private String useDate;          // kaptUsedate  사용승인일 (yyyyMMdd)
		private String saleType;         // codeSaleNm   분양형태
		private String heatType;         // codeHeatNm   난방방식
		private String builder;          // kaptBcompany 시공사
		private String tel;              // kaptTel      관리사무소 연락처

		// ===== 상세정보 (getAphusDtlInfoV5) =====
		private String subwayLine;       // subwayLine          지하철 호선
		private String subwayStation;    // subwayStation       지하철역
		private String subwayTime;       // kaptdWtimesub       지하철역까지 거리(시간)
		private String busTime;          // kaptdWtimebus       버스정류장까지 거리(시간)
		private int parkingGround;       // kaptdPcnt           주차대수(지상)
		private int parkingUnderground;  // kaptdPcntu          주차대수(지하)
		private int evChargerGround;     // groundElChargerCnt      전기차 충전기(지상)
		private int evChargerUnderground;// undergroundElChargerCnt 전기차 충전기(지하)
		private String welfareFacility;  // welfareFacility     부대·복리시설
		private String convenientFacility; // convenientFacility 편의시설
		private String educationFacility;  // educationFacility  교육시설
	
}
