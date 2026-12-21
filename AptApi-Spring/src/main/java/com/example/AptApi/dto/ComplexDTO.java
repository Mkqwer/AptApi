package com.example.AptApi.dto;

import lombok.Data;
import lombok.NoArgsConstructor;

// CSV 한 줄 = 공동주택 단지 1개
@Data
@NoArgsConstructor
public class ComplexDTO {

	private String kaptCode;     // 단지코드 (단지 상세 API 호출에 사용, 예: A11007001)
	private String kaptName;     // 단지명 (단지 목록·검색에 사용)
	private String sido;         // 시도 (예: 서울특별시)
	private String sigungu;      // 시군구 (예: 강남구, 고양덕양구 / 세종은 빈 문자열)
	private int households;      // 세대수
}
