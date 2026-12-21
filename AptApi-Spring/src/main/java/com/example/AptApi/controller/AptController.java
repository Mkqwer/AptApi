package com.example.AptApi.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.AptApi.dto.AptDetailDTO;
import com.example.AptApi.dto.AptPageDTO;
import com.example.AptApi.dto.ComplexDTO;
import com.example.AptApi.service.AptApiService;
import com.example.AptApi.service.CsvDataService;

@RestController
public class AptController {
	
	@Autowired
	private CsvDataService csvDataService;

	@Autowired
	private AptApiService aptApiService;

	// [단지 목록] GET /api/apts?sido=서울특별시&sigungu=강남구&keyword=래미안&page=1
	@GetMapping("/api/apts")
	public AptPageDTO list(
			@RequestParam(name = "sido", defaultValue = "") String sido,
			@RequestParam(name = "sigungu", defaultValue = "") String sigungu,
			@RequestParam(name = "keyword", defaultValue = "") String keyword,
			@RequestParam(name = "page", defaultValue = "1") int page) {
		return csvDataService.search(sido, sigungu, keyword.trim(), page);
	}

	// [단지 상세] GET /api/apts/A13508011
	@GetMapping("/api/apts/{kaptCode}")
	public ResponseEntity<AptDetailDTO> detail(@PathVariable(name = "kaptCode") String kaptCode) {
		// CSV에 없는 단지코드면 공공 API를 부르지 않고 바로 404
				// (없는 코드로 API를 불러 호출 횟수를 낭비하지 않게)
				ComplexDTO complex = csvDataService.findByCode(kaptCode);
				if (complex == null) {
					return ResponseEntity.notFound().build();
				}

				AptDetailDTO dto = aptApiService.getDetail(kaptCode);
				// 세대수는 CSV 값으로 통일 (지역 통계·단지 목록과 같은 숫자가 나오도록)
				dto.setHouseholds(complex.getHouseholds());
				return ResponseEntity.ok(dto);
	}
	
}
