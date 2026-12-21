import { useState, useEffect } from "react";
import { useParams, useSearchParams, useNavigate, Link } from "react-router";
import regions from "../data/regions";
import RegionTable from "../components/RegionTable";
import RegionSelector, { labelOf } from "../components/RegionSelector";
import StatCards from "../components/StatCards";

// 데이터 기준일 (CSV 추출일)
const DATA_DATE = "2026.12.11 기준";

// 여러 지역 통계를 하나로 합치기 (전국 합계용)
function total(stats) {
    const complexCount = stats.reduce((sum, s) => sum + s.complexCount, 0);
    const households = stats.reduce((sum, s) => sum + s.households, 0);
    const avgHouseholds = complexCount === 0 ? 0 : Math.round(households / complexCount);
    return { complexCount, households, avgHouseholds };
}

// 세대수 순위 (1부터)
function rankOf(list, target) {
    const sorted = [...list].sort((a, b) => b.households - a.households);
    return sorted.indexOf(target) + 1;
}

// 전체 중 비율 (12.3%)
function percent(part, whole) {
    return whole === 0 ? "0" : ((part / whole) * 100).toFixed(1);
}

// 평균 비교 문구 (+82세대 / -15세대)
function diffText(value, base) {
    const diff = value - base;
    return `${diff > 0 ? "+" : ""}${diff.toLocaleString()}세대`;
}

// 지역 비교 화면
//   /                              → 전국 (시도별)
//   /region/서울특별시              → 서울 (시군구별)
//   /region/서울특별시?sigungu=강남구 → 서울 강남구
function HomePage() {
    const { sido = "" } = useParams();               // "/" 이면 ""
    const [searchParams] = useSearchParams();
    const sigungu = searchParams.get("sigungu") || "";
    const navigate = useNavigate();

    const [sidoStats, setSidoStats] = useState([]);       // 시도 16개 통계
    const [sigunguStats, setSigunguStats] = useState([]); // 선택한 시도의 시군구 통계
    const [loading, setLoading] = useState(true);
    const [sigunguLoading, setSigunguLoading] = useState(false);
    const [error, setError] = useState("");
    const [keyword, setKeyword] = useState("");

    // 시도별 통계 : 처음 한 번
    useEffect(() => {
        async function loadSido() {
            setLoading(true);
            setError("");
            try {
                const response = await fetch("/api/regions/sido");
                if (!response.ok) throw new Error("서버 오류");
                setSidoStats(await response.json());
            } catch (err) {
                setError("통계를 불러오지 못했습니다.");
                console.log(err);
            }
            setLoading(false);
        }
        loadSido();
    }, []);

    // 시군구별 통계 : 시도가 바뀔 때마다
    useEffect(() => {
        if (!sido) {
            setSigunguStats([]);
            return;
        }
        async function loadSigungu() {
            setSigunguLoading(true);
            try {
                const response = await fetch(`/api/regions/sigungu?sido=${encodeURIComponent(sido)}`);
                if (!response.ok) throw new Error("서버 오류");
                setSigunguStats(await response.json());
            } catch (err) {
                setSigunguStats([]);
                console.log(err);
            }
            setSigunguLoading(false);
        }
        loadSigungu();
    }, [sido]);

    // 지역을 바꾸면 화면 맨 위로 (표 아래쪽에서 눌러도 카드가 보이게)
    useEffect(() => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    }, [sido, sigungu]);

    // ----- 선택 이동 (주소를 바꾸면 화면이 따라 바뀜) -----
    function goNation() {
        navigate("/");
    }
    function goSido(name) {
        navigate(`/region/${encodeURIComponent(name)}`);
    }
    function goSigungu(name) {
        navigate(`/region/${encodeURIComponent(sido)}?sigungu=${encodeURIComponent(name)}`);
    }

    // 검색 : 지금 고른 지역 안에서 단지명 검색
    function handleSearch(e) {
        e.preventDefault();
        const params = new URLSearchParams();
        if (sido) params.set("sido", sido);
        if (sigungu) params.set("sigungu", sigungu);
        if (keyword.trim()) params.set("keyword", keyword.trim());
        navigate(`/apt?${params.toString()}`);
    }

    // 없는 시도 이름으로 들어온 경우
    if (sido && !regions.some((r) => r.name === sido)) {
        return (
            <div>
                <p className="error">없는 지역입니다.</p>
                <Link to="/">⬅ 전국으로</Link>
            </div>
        );
    }

    if (loading) return <p>불러오는 중...</p>;
    if (error) return <p className="error">{error}</p>;

    // ----- 지금 선택한 지역의 숫자 계산 -----
    const nation = total(sidoStats);
    const sidoLabel = sido ? labelOf(sido) : "";
    const sidoStat = sidoStats.find((s) => s.sido === sido);
    const sigunguStat = sigunguStats.find((s) => s.sigungu === sigungu);

    // 화면 제목 : 전국 / 서울 / 서울 강남구
    const placeName = !sido ? "전국" : sigungu ? `${sidoLabel} ${sigungu}` : sidoLabel;

    // 시군구 버튼 목록 : 이름순, 빈 이름(세종) 제외
    const sigunguNames = sigunguStats.map((s) => s.sigungu).filter((n) => n !== "").sort();

    let cards = [];
    if (!sido) {
        // 전국
        const top = [...sidoStats].sort((a, b) => b.households - a.households)[0];
        cards = [
            { category: "아파트 단지", title: "전국 아파트 단지 수", value: nation.complexCount, unit: "개",
              sub: `${sidoStats.length}개 시도 합계`, primary: true },
            { category: "아파트 세대", title: "전국 아파트 세대수", value: nation.households, unit: "세대",
              sub: "아파트·주상복합 기준" },
            { category: "단지 규모", title: "단지당 평균 세대수", value: nation.avgHouseholds, unit: "세대",
              sub: "총 세대수 ÷ 단지 수" },
            { category: "순위", title: "세대수 1위 지역", value: top ? labelOf(top.sido) : "-",
              sub: top ? `${top.households.toLocaleString()}세대` : "" },
        ];
    } else if (sidoStat && !sigungu) {
        // 시도 선택
        cards = [
            { category: "아파트 단지", title: `${sidoLabel} 아파트 단지 수`, value: sidoStat.complexCount, unit: "개",
              sub: `전국의 ${percent(sidoStat.complexCount, nation.complexCount)}%`, primary: true },
            { category: "아파트 세대", title: `${sidoLabel} 아파트 세대수`, value: sidoStat.households, unit: "세대",
              sub: `전국의 ${percent(sidoStat.households, nation.households)}%` },
            { category: "단지 규모", title: "단지당 평균 세대수", value: sidoStat.avgHouseholds, unit: "세대",
              sub: `전국 평균보다 ${diffText(sidoStat.avgHouseholds, nation.avgHouseholds)}` },
            { category: "순위", title: "전국 세대수 순위", value: rankOf(sidoStats, sidoStat), unit: "위",
              sub: `${sidoStats.length}개 시도 중` },
        ];
    } else if (sidoStat && sigunguStat) {
        // 시군구 선택
        cards = [
            { category: "아파트 단지", title: `${sigungu} 아파트 단지 수`, value: sigunguStat.complexCount, unit: "개",
              sub: `${sidoLabel}의 ${percent(sigunguStat.complexCount, sidoStat.complexCount)}%`, primary: true },
            { category: "아파트 세대", title: `${sigungu} 아파트 세대수`, value: sigunguStat.households, unit: "세대",
              sub: `${sidoLabel}의 ${percent(sigunguStat.households, sidoStat.households)}%` },
            { category: "단지 규모", title: "단지당 평균 세대수", value: sigunguStat.avgHouseholds, unit: "세대",
              sub: `${sidoLabel} 평균보다 ${diffText(sigunguStat.avgHouseholds, sidoStat.avgHouseholds)}` },
            { category: "순위", title: `${sidoLabel} 안 세대수 순위`, value: rankOf(sigunguStats, sigunguStat), unit: "위",
              sub: `${sigunguStats.length}개 시군구 중` },
        ];
    }

    // 단지 목록으로 가는 주소 (지금 선택한 지역 그대로)
    const listParams = new URLSearchParams();
    if (sido) listParams.set("sido", sido);
    if (sigungu) listParams.set("sigungu", sigungu);
    const listCount = sigunguStat ? sigunguStat.complexCount : sidoStat ? sidoStat.complexCount : nation.complexCount;

    return (
        <div>
            {/* 단지명 검색 */}
            <form className="search-hero" onSubmit={handleSearch}>
                <span className="search-icon">🔍</span>
                <input value={keyword} onChange={(e) => setKeyword(e.target.value)}
                       placeholder={`${placeName} 아파트명을 검색해보세요.`} />
                <button type="submit">검색</button>
            </form>

            {/* 시도 · 시군구 선택 */}
            <RegionSelector
                sido={sido}
                sigungu={sigungu}
                sigunguNames={sigunguNames}
                loading={sigunguLoading}
                onNation={goNation}
                onSido={goSido}
                onSigungu={goSigungu}
            />

            {/* 선택한 지역의 통계 카드 */}
            <div className="section-head">
                <h2>{placeName} 아파트 현황</h2>
                <Link className="cta-link" to={`/apt?${listParams.toString()}`}>
                    단지 {listCount.toLocaleString()}개 보기 →
                </Link>
            </div>
            {sido && sigungu && sigunguLoading ? (
                <p>불러오는 중...</p>
            ) : (
                <StatCards cards={cards} date={DATA_DATE} />
            )}

            {/* 순위 표 : 전국이면 시도별, 시도를 고르면 시군구별 */}
            <h3 className="section-title">
                {sido ? `${sidoLabel} 시군구별 순위` : "시도별 순위"}
            </h3>
            {sido ? (
                sigunguLoading ? <p>불러오는 중...</p> : (
                    <RegionTable
                        stats={sigunguStats}
                        nameOf={(s) => s.sigungu || `${sidoLabel} 전체`}
                        linkOf={(s) => s.sigungu
                            ? `/region/${encodeURIComponent(sido)}?sigungu=${encodeURIComponent(s.sigungu)}`
                            : `/region/${encodeURIComponent(sido)}`}
                    />
                )
            ) : (
                <RegionTable
                    stats={sidoStats}
                    nameOf={(s) => labelOf(s.sido)}
                    linkOf={(s) => `/region/${encodeURIComponent(s.sido)}`}
                />
            )}

            <p className="data-note">
                출처 : 국토교통부 공동주택 단지 기본 정보 (2026년 12월 11일 추출) · 아파트·주상복합 기준
            </p>
        </div>
    );
}

export default HomePage;
