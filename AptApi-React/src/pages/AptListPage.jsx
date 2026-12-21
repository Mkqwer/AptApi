import { useState, useEffect } from "react";
import { useSearchParams } from "react-router";
import regions from "../data/regions";
import Apt from "../components/Apt";
import Regionspage from "../components/Regionspage";
import { format } from "../components/RegionTable";

// 한 페이지 카드 수 - Spring Boot CsvDataService의 PAGE_SIZE(12)와 같아야 함
const PAGE_SIZE = 12;

// 단지 목록 화면 : /apt?sido=서울특별시&sigungu=강남구&keyword=래미안&page=1
// 검색 조건을 주소(?뒤)에 저장 → 새로고침·뒤로가기를 해도 조건이 유지되고,
//                                 시군구 화면에서 링크로 바로 들어올 수 있음
function AptListPage() {
    // useSearchParams() : 주소의 ?sido=...&page=... 값을 읽고 바꾸는 함수
    const [searchParams, setSearchParams] = useSearchParams();
    const sido = searchParams.get("sido") || "";
    const sigungu = searchParams.get("sigungu") || "";
    const keyword = searchParams.get("keyword") || "";
    const page = Number(searchParams.get("page")) || 1;

    const [keywordInput, setKeywordInput] = useState(keyword); // 검색창에 치는 중인 글자
    const [sigunguList, setSigunguList] = useState([]); // 시군구 드롭다운 목록

    const [apts, setApts] = useState([]);
    const [totalCount, setTotalCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // 주소 바꾸기 (바꿀 값만 넘기면 나머지는 그대로 유지)
    function updateParams(changes) {
        const next = { sido, sigungu, keyword, page, ...changes };    
        const params = {};
        if (next.sido) params.sido = next.sido;
        if (next.sigungu) params.sigungu = next.sigungu;
        if (next.keyword) params.keyword = next.keyword;
        if (next.page > 1) params.page = next.page;
        setSearchParams(params);
    }

    // 뒤로가기 등으로 주소의 검색어가 바뀌면 검색창도 맞추기
    useEffect(() => {
        setKeywordInput(keyword);
    }, [keyword]);

    // 시도가 바뀌면 시군구 드롭다운 목록 다시 받아오기
    useEffect(() => {
        if (!sido) {
            setSigunguList([]);
            return;
        }
        async function loadSigungu() {
            try{
                const response = await fetch(`/api/regions/sigungu?sido=${encodeURIComponent(sido)}`);
                if (!response.ok) throw new Error("서버 오류");
                const data = await response.json();
                // 이름순 정렬, 세종처럼 빈 이름("")은 빼기
                const names = data.map((s) => s.sigungu).filter((n) => n !== "").sort();
                setSigunguList(names);
            }
            catch (err)
            {
                setSigunguList([]);
                console.log(err);
            }
        }
        loadSigungu();
    }, [sido]);

        // 검색 조건이 바뀔 때마다 단지 목록 불러오기
    useEffect(() => {
        async function loadApts() {
            setLoading(true);
            setError("");
            try {
                const url = `/api/apts?sido=${encodeURIComponent(sido)}`
                    + `&sigungu=${encodeURIComponent(sigungu)}`
                    + `&keyword=${encodeURIComponent(keyword)}`
                    + `&page=${page}`;
                const response = await fetch(url);
                if (!response.ok) throw new Error("서버 오류");
                const data = await response.json();
                setApts(data.items);
                setTotalCount(data.totalCount);
            } catch (err) {
                setError("단지 목록을 불러오지 못했습니다.");
                console.log(err);
            }
            setLoading(false);
        }
        loadApts();
    }, [sido, sigungu, keyword, page]);

      // 시도를 바꾸면 시군구는 "전체"로, 1페이지부터
    function handleSidoChange(e) {
        updateParams({ sido: e.target.value, sigungu: "", page: 1 });
    }

    function handleSigunguChange(e) {
        updateParams({ sigungu: e.target.value, page: 1 });
    }

    // 검색 버튼 / Enter
    function handleSearch(e) {
        e.preventDefault(); // 새로고침 방지
        updateParams({ keyword: keywordInput.trim(), page: 1 });
    }

    const totalPages = Math.ceil(totalCount / PAGE_SIZE);

    return (
        <div>
            <h2>단지 찾기</h2>

            {/* 검색 조건 */}
            <div className="toolbar">
                <select value={sido} onChange={handleSidoChange}>
                    <option value="">전국</option>
                    {regions.map((r) => (
                        <option key={r.name} value={r.name}>{r.label}</option>
                    ))}
                </select>

                {/* 시군구 : 시도를 골라야 선택 가능, 세종은 목록이 비어 "전체"만 */}
                <select value={sigungu} onChange={handleSigunguChange}
                        disabled={!sido || sigunguList.length === 0}>
                    <option value="">전체</option>
                    {sigunguList.map((name) => (
                        <option key={name} value={name}>{name}</option>
                    ))}
                </select>

                <form onSubmit={handleSearch}>
                    <input value={keywordInput}
                           onChange={(e) => setKeywordInput(e.target.value)}
                           placeholder="단지명 입력" />
                    <button type="submit">검색</button>
                </form>
            </div>

            {loading && <p>불러오는 중...</p>}
            {error && <p className="error">{error}</p>}

            {!loading && !error && (
                <>
                    <p>총 {format(totalCount)}개 단지</p>
                    {apts.length === 0 && <p>검색 결과가 없습니다.</p>}

                    <div className="card-list">
                        {apts.map((a) => (
                            <Apt key={a.kaptCode} apt={a} />
                        ))}
                    </div>

                    <Regionspage page={page} totalPages={totalPages}
                                onChange={(p) => updateParams({ page: p })} />
                </>
            )}
        </div>
    );
}

export default AptListPage;