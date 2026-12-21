package com.example.AptApi.service;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.AptApi.dto.ComplexDTO;
import com.example.AptApi.dto.RegionStatDTO;

@Service
public class RegionService {

	@Autowired
	private CsvDataService csvDataService;
	
	// 시도별 통계 (총 세대수가 많은 순서)
	public List<RegionStatDTO> getSidoStats() {
		Map<String, RegionStatDTO> map = new LinkedHashMap<>();
		for (ComplexDTO c : csvDataService.getAll()) {
			// 시도 이름이 처음 나오면 새 통계 만들기, 있으면 꺼내기
			RegionStatDTO stat = map.computeIfAbsent(c.getSido(), key -> newStat(key, ""));
			stat.add(c);
		}
		return finish(map);
	}
	
	// 한 시도 안의 시군구별 통계
	public List<RegionStatDTO> getSigunguStats(String sido) {
		Map<String, RegionStatDTO> map = new LinkedHashMap<>();
		for (ComplexDTO c : csvDataService.getAll()) {
			if(!c.getSido().equals(sido)) continue;
			RegionStatDTO stat = map.computeIfAbsent(c.getSigungu(), key -> newStat(sido, key));
			stat.add(c);
		}
		return finish(map);
	}
	
	private RegionStatDTO newStat(String sido, String sigungu)
	{
		RegionStatDTO stat = new RegionStatDTO();
		stat.setSido(sido);
		stat.setSigungu(sigungu);
		return stat;
	}
	
	// 평균 계산 + 총 세대수 많은 순 정렬
	private List<RegionStatDTO> finish(Map<String, RegionStatDTO> map){
		List<RegionStatDTO> list = new ArrayList<>(map.values());
		for (RegionStatDTO s : list)
		{
			s.calcAvg();
		}
		list.sort((a, b) -> Long.compare(b.getHouseholds(), a.getHouseholds()));
		return list;
	}

	
}
