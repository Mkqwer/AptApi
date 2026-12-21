package com.example.AptApi.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.AptApi.dto.AptPageDTO;
import com.example.AptApi.dto.RegionStatDTO;
import com.example.AptApi.service.CsvDataService;
import com.example.AptApi.service.RegionService;

@RestController
public class RegionController {

	@Autowired
	private RegionService regionService;

	@Autowired
	private CsvDataService csvDataService;
	
	
	// [시도별 통계] GET /api/regions/sido
	@GetMapping("/api/regions/sido")
	public List<RegionStatDTO> sido() {
		return regionService.getSidoStats();
	}
	
	// [시군구별 통계] GET /api/regions/sigungu?sido=서울특별시
	@GetMapping("/api/regions/sigungu")
	public List<RegionStatDTO> sigungu(@RequestParam(name = "sido") String sido) {
		return regionService.getSigunguStats(sido);
	}

}
