package com.example.AptApi.service;

import java.net.URI;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import com.example.AptApi.dto.AptDetailDTO;

import tools.jackson.databind.JsonNode;

@Service
public class AptApiService {
	
	// 공동주택 단지 목록제공 서비스
	private static final String LIST_URL  = "https://apis.data.go.kr/1613000/AptListService4";
	// 공동주택 기본 정보제공 서비스
	private static final String BASE_URL = "https://apis.data.go.kr/1613000/AptBasisInfoServiceV5";

	@Value("${apt.api.key}")
	private String serviceKey;
	
//	다른 서버(공공 API)를 부르는 도구 - 한번 만들고 계속 사용
	private final RestClient restClient = RestClient.create();
	
//	단지 상세 : 기본정보 + 상세정보 2번 호출해서 하나로 합치기
	public AptDetailDTO getDetail(String kaptCode)
	{
		JsonNode basic = callApi("/getAphusBassInfoV5", kaptCode);
		JsonNode detail = callApi("/getAphusDtlInfoV5", kaptCode);
		
		AptDetailDTO dto = new AptDetailDTO();
		
		// 기본정보
				dto.setKaptCode(kaptCode);
				dto.setKaptName(basic.path("kaptName").asString(""));
				dto.setAddress(basic.path("doroJuso").asString(""));
				dto.setDongCount(basic.path("kaptDongCnt").asInt(0));
				dto.setTopFloor(basic.path("kaptTopFloor").asInt(0));
				dto.setUseDate(basic.path("kaptUsedate").asString(""));
				dto.setSaleType(basic.path("codeSaleNm").asString(""));
				dto.setHeatType(basic.path("codeHeatNm").asString(""));
				dto.setBuilder(basic.path("kaptBcompany").asString(""));
				dto.setTel(basic.path("kaptTel").asString(""));

				// 상세정보
				dto.setSubwayLine(detail.path("subwayLine").asString(""));
				dto.setSubwayStation(detail.path("subwayStation").asString(""));
				dto.setSubwayTime(detail.path("kaptdWtimesub").asString(""));
				dto.setBusTime(detail.path("kaptdWtimebus").asString(""));
				dto.setParkingGround(detail.path("kaptdPcnt").asInt(0));
				dto.setParkingUnderground(detail.path("kaptdPcntu").asInt(0));
				dto.setEvChargerGround(detail.path("groundElChargerCnt").asInt(0));
				dto.setEvChargerUnderground(detail.path("undergroundElChargerCnt").asInt(0));
				dto.setWelfareFacility(detail.path("welfareFacility").asString(""));
				dto.setConvenientFacility(detail.path("convenientFacility").asString(""));
				dto.setEducationFacility(detail.path("educationFacility").asString(""));

				return dto;
	}
	
	// [공통] API 호출 → body.item(단지 1개) 반환
		private JsonNode callApi(String function, String kaptCode) {
			String url = BASE_URL + function
					+ "?serviceKey=" + serviceKey   // Encoding 키 그대로 (URI.create는 다시 인코딩하지 않음)
					+ "&kaptCode=" + kaptCode;

			JsonNode root = restClient.get()
					.uri(URI.create(url))
					.retrieve()
					.body(JsonNode.class);

			// 처음 연결할 때 응답 구조 확인용 (확인이 끝나면 지워도 됨)
			System.out.println("공동주택 API 응답 : " + root);

			// { "response": { "header": ..., "body": ... } } 로 감싸져 있으면 꺼내고, 아니면 그대로
			JsonNode res = root.has("response") ? root.path("response") : root;

			// 성공 코드 "00" 이 아니면 실패
			String resultCode = res.path("header").path("resultCode").asString("");
			if (!"00".equals(resultCode)) {
				System.out.println("공동주택 API 오류 응답 : " + root);
				throw new RuntimeException("공동주택 API 호출 실패 : " + resultCode);
			}

			// 상세 API는 단지 1개라 item이 객체로 옴 (혹시 배열이면 첫 번째)
			JsonNode item = res.path("body").path("item");
			return item.isArray() ? item.path(0) : item;
		}
	
}
