package com.example.AptApi.dto;

import lombok.Data;
import lombok.NoArgsConstructor;

// 지역 1곳의 통계 (시도 또는 시군구)
@Data
@NoArgsConstructor
public class RegionStatDTO {

	private String sido;           // 시도
	private String sigungu;        // 시군구 (시도별 통계에서는 빈 문자열)
	private int complexCount;      // 단지 수
	private long households;       // 총 세대수
	private int avgHouseholds;     // 단지당 평균 세대수 (총 세대수 ÷ 단지 수)

	// 합계에 단지 1개 더하기
	public void add(ComplexDTO c) {
		complexCount++;
		households += c.getHouseholds();
	}

	// 다 더한 뒤 평균 계산
	public void calcAvg() {
		avgHouseholds = (complexCount == 0) ? 0 : (int) Math.round((double) households / complexCount);
	}
}
