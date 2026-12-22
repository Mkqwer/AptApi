package com.example.AptApi.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

// 배포용 : React 화면 주소를 새로고침해도 404가 나지 않게 index.html로 넘김
// - /region/서울특별시, /apt, /apt/A13508011 은 Spring 주소가 아니라 React 화면 주소
// - 데이터 주소(/api/...)는 RegionController, AptController가 그대로 받음
@Controller
public class SpaController {

	@GetMapping({ "/region/**", "/apt", "/apt/**" })
	public String forward() {
		return "forward:/index.html";
	}
}
