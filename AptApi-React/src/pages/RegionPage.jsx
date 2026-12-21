import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router";
import regions from "../data/regions";
import RegionTable, { SummaryCards } from "../components/RegionTable";

// 시군구 비교 화면 : /region/서울특별시
function RegionPage() {
    // 주소의 sido 자리 값 (React Router가 한글로 풀어서 줌)
    const { sido } = useParams();
    const navigate = useNavigate();

    const [stats, setStats] = useState([]); // 시군구별 통계 목록
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // regions.js에서 지금 시도 찾기 (짧은 이름 표시용)
    const region = regions.find((r) => r.name === sido);

    useEffect(() => {
        async function loadStats() {
            setLoading(true);
            setError("");
            try{
                //한글 시도 이름은 인코딩해서 보내기
                const response = await fetch(`/api/regions/sigungu?sido=${encodeURIComponent(sido)}`);
                if(!response.ok)
                {
                    throw new Error("서버오류");
                }
                const data = await response.json();
                setStats(data);
            }
            catch (err)
            {
                setError("통계를 불러오지 못했습니다.");
                console.log(err);
            }
            setLoading(false);
        }
        loadStats();
    }, [sido]); //시도가 바뀔 때마다 다시 불러오기

    // 드롭다운에서 다른 시도를 고르면 그 시도 주소로 이동
    function handleSidoChange(e) {
        navigate(`/region/${encodeURIComponent(e.target.value)}`);
    }

    // 없는 시도 이름으로 들어온 경우
     if (!region) {
        return (
            <div>
                <p className="error">없는 지역입니다.</p>
                <Link to="/">⬅ 시도별 비교로</Link>
            </div>
        );
    }

    return (
        <div>
            <Link to="/">⬅ 시도별 비교로</Link>

            <div className="region-title">
                <h2>{region.label} 시군구별 아파트 현황</h2>
                {/* 다른 시도로 바로 이동 */}
                <select value={sido} onChange={handleSidoChange}>
                    {regions.map((r) => (
                        <option key={r.name} value={r.name}>{r.label}</option>
                    ))}
                </select>
            </div>

            {loading && <p>불러오는 중...</p>}
            {error && <p className="error">{error}</p>}

            {!loading && !error && (
                <>
                    <SummaryCards title={region.label} stats={stats} />
                    {/* 세종처럼 시군구가 없으면(빈 문자열) "세종 전체"로 표시 */}
                    {/* 시군구 이름을 누르면 그 지역의 단지 목록으로 */}
                    <RegionTable
                        stats={stats}
                        nameOf={(s) => s.sigungu || `${region.label} 전체`}
                        linkOf={(s) => `/apt?sido=${encodeURIComponent(s.sido)}`
                            + (s.sigungu ? `&sigungu=${encodeURIComponent(s.sigungu)}` : "")}
                    />
                </>
            )}

            <p className="data-note">
                출처 : 국토교통부 공동주택 단지 기본 정보 (2026년 12월 11일 추출) · 아파트·주상복합 기준
            </p>
        </div>
    );

}

export default RegionPage;