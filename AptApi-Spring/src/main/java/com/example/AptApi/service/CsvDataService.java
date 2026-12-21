package com.example.AptApi.service;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Set;

import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVParser;
import org.apache.commons.csv.CSVRecord;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;

import com.example.AptApi.dto.AptPageDTO;
import com.example.AptApi.dto.ComplexDTO;

import jakarta.annotation.PostConstruct;

// 서버가 켜질 때 CSV를 한 번 읽고난 뒤 메모리에 보관
// - 지역 합계(RegionService)와 단지 목록 검색이 모두 이 목록을 사용
@Service
public class CsvDataService {
	
	// resuources/data/ 안의 CSV 파일
	private static final String CSV_PATH = "data/apt_info.csv";
	
	// 아파트로 셀 단지 분류 (여기만 고치면 된다)
	// CSV 값 : 아파트, 주상복함, 연립주택, 다세대, 도시형 생활주택(아파트)
	private static final Set<String> APT_TYPES = Set.of("아파트", "주상복합");
	
	// 한 페이지에 보여줄 단지 수 (React와 동일해야함)
	private static final int PAGE_SIZE = 12;
	
	//아파트만 걸러낸 전체 단지 목록
	private List<ComplexDTO> complexes = new ArrayList<>();
	
	
	// @POSTConstruct : 스프링이 이 객체를 만든 직후 1번 자동 실행
	@PostConstruct
	public void load() throws Exception {
			ClassPathResource resource = new ClassPathResource(CSV_PATH);
			
			// UTF-8로 읽기 (엑셀 -> CSV UTF-8로 변환해 저장한 파일)
			try (BufferedReader reader = new BufferedReader(
					new InputStreamReader(resource.getInputStream(), StandardCharsets.UTF_8))) {

				// 1번째 줄은 안내 문구라서 버리기 → 2번째 줄이 열 이름
				// (파일 맨 앞의 BOM(보이지 않는 글자)도 이 줄에 있어서 같이 버려짐)
				reader.readLine();

				// 열 이름 줄을 헤더로 사용 → record.get("단지명") 처럼 꺼낼 수 있음
				// (주소·시설 칸 안에 쉼표가 있어서 split(",")으로 자르면 안 됨)
				CSVFormat format = CSVFormat.DEFAULT.builder()
						.setHeader()
						.setSkipHeaderRecord(true)
						.get();

				try (CSVParser parser = CSVParser.builder().setReader(reader).setFormat(format).get()) {
					for (CSVRecord r : parser) {
						String type = r.get("단지분류");
						if (!APT_TYPES.contains(type)) {
							continue; // 아파트가 아니면 건너뛰기
						}
						complexes.add(toComplex(r));
					}
				}
			}
			System.out.println("CSV 읽기 완료 : 아파트 " + complexes.size() + "개 단지");
		}
	
// CSV 한 줄 -> ComplexDTO
private ComplexDTO toComplex(CSVRecord r) {
		ComplexDTO dto = new ComplexDTO();
		dto.setKaptCode(r.get("단지코드"));
		dto.setKaptName(r.get("단지명"));
		dto.setSido(r.get("시도"));
		dto.setSigungu(r.get("시군구"));
		dto.setHouseholds(toInt(r.get("세대수")));   // "150.0" 처럼 소수점으로 들어 있음
		return dto;
}
	
//"150.0", "12", "" → 숫자 (비어 있거나 이상하면 0)
	private int toInt(String value) {
		if (value == null || value.isBlank()) {
			return 0;
		}
		try {
			return (int) Double.parseDouble(value.trim());
		} catch (NumberFormatException e) {
			return 0;
		}
	}

	// 전체 아파트 목록 (수정 못 하게 읽기 전용으로 전달)
	public List<ComplexDTO> getAll() {
		return Collections.unmodifiableList(complexes);
	}

	// 단지 목록 검색 + 페이징
	// sido, sigungu, keyword 가 비어 있으면 그 조건은 무시
	public AptPageDTO search(String sido, String sigungu, String keyword, int page) {
		List<ComplexDTO> filtered = new ArrayList<>();
		for (ComplexDTO c : complexes) {
			if (!sido.isBlank() && !c.getSido().equals(sido)) continue;
			if (!sigungu.isBlank() && !c.getSigungu().equals(sigungu)) continue;
			if (!keyword.isBlank() && !c.getKaptName().contains(keyword)) continue;
			filtered.add(c);
		}

		// 페이지 자르기 : 1페이지 = 0~11, 2페이지 = 12~23 ...
		int from = Math.max(0, (page - 1) * PAGE_SIZE);
		int to = Math.min(from + PAGE_SIZE, filtered.size());

		AptPageDTO result = new AptPageDTO();
		result.setTotalCount(filtered.size());
		result.setItems(from < to ? filtered.subList(from, to) : new ArrayList<>());
		return result;
	}

	// 단지코드로 1개 찾기 (없으면 null)
	public ComplexDTO findByCode(String kaptCode) {
		for (ComplexDTO c : complexes) {
			if (c.getKaptCode().equals(kaptCode)) {
				return c;
			}
		}
		return null;
	
	}
}
