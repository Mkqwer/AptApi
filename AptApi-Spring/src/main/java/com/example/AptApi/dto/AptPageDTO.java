package com.example.AptApi.dto;

import java.util.List;

import lombok.Data;
import lombok.NoArgsConstructor;

// 단지 목록 + 전체 개수
@Data
@NoArgsConstructor
public class AptPageDTO {

	private int totalCount; // 조건에 맞는 전체 단지 수 (페이지 계산용)
	private List<ComplexDTO> items; // 해당 페이지의 단지 목록
}
