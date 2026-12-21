import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import { format } from "../components/RegionTable";

// 값이 비어 있으면 "-"로 표시
function show(value)
{
    if (value === null || value === undefined) return "-";
    const text = String(value).trim();
    return text === "" ? "-" : text;
}

// 20100604 -> 2010.06.04
function formatDate(yyyymmdd) {
    if (!yyyymmdd || yyyymmdd.length !== 8) return show(yyyymmdd);
    return `${yyyymmdd.slice(0, 4)}.${yyyymmdd.slice(4, 6)}.${yyyymmdd.slice(6, 8)}`;
}

// 단지 상세 화면 : /apt/A13508011
function AptDetailPage() {
    //주소의 : kaptCode 자리 값
    const { kaptCode } = useParams();
    const navigate = useNavigate();

    const [apt, setApt] = useState(null);   // 단지 정보 - 처음은 없음
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => { 
        async function loadApt() {
            setLoading(true);
            setError("");
            try {
                const response = await fetch(`/api/apts/${kaptCode}`);
                // 404 : CSV에 없는 단지 코드
                if (response.status === 404) {
                    throw new Error("없는 단지입니다.");
                }
                if (!response.ok)
                    {
                        throw new Error("단지 정보를 불러오지 못했습니다.");
                    }
                    const data = await response.json();
                    setApt(data);
                }
                catch (err)
                {
                    setError(err.message);
                }
                setLoading(false);
        }
        loadApt();
    }, [kaptCode]); // 단지코드가 바뀔 때마다 다시 불러오기

    // navigate(-1) : 브라우저 뒤로가기와 같음 -> 보던 목록 페이지 그대로 돌아감
    const backButton = <button className="back-button" onClick={() => navigate(-1)}>⬅ 목록으로</button>;

    if (loading) return <p>불러오는 중...</p>;

    if (error)
    {
        return (
            <div>
                {backButton}
                <p className="error">{error}</p>
            </div>
        );
    }

    const mapUrl = `https://map.kakao.com/link/search/${encodeURIComponent(apt.address || apt.kaptName)}`;

    return (
        <div>
            {backButton}

            {/* 단지 이름 주소 */}
            <div className="detail-header">
                <h2>{apt.kaptName}</h2>
                <p>{show(apt.address)}</p>
                {/* target="_blank" : 새 탭에서 열기 */}
                <a className="map-link" href={mapUrl} target="_blank" rel="noreferrer">🗺 카카오맵에서 위치 보기</a>
            </div>

            {/* 기본 정보 */}
            <section className="detail-section">
                <h3>기본 정보</h3>
                <table className="info-table">
                    <tbody>
                        <tr><th>세대수</th><td>{format(apt.households)}세대</td></tr>
                        <tr><th>동수</th><td>{apt.dongCount ? `${apt.dongCount}개 동` : "-"}</td></tr>
                        <tr><th>최고층수</th><td>{apt.topFloor ? `${apt.topFloor}층` : "-"}</td></tr>
                        <tr><th>사용승인일</th><td>{formatDate(apt.useDate)}</td></tr>
                        <tr><th>분양형태</th><td>{show(apt.saleType)}</td></tr>
                        <tr><th>난방방식</th><td>{show(apt.heatType)}</td></tr>
                        <tr><th>시공사</th><td>{show(apt.builder)}</td></tr>
                        <tr><th>관리사무소</th><td>{show(apt.tel)}</td></tr>
                    </tbody>
                </table>
            </section>

             {/* 교통 · 주차 */}
            <section className="detail-section">
                <h3>교통 · 주차</h3>
                <table className="info-table">
                    <tbody>
                        <tr>
                            <th>지하철</th>
                            <td>
                                {apt.subwayStation
                                    ? `${show(apt.subwayLine)} ${apt.subwayStation} (${show(apt.subwayTime)})`
                                    : "-"}
                            </td>
                        </tr>
                        <tr><th>버스정류장</th><td>{show(apt.busTime)}</td></tr>
                        <tr><th>주차대수</th><td>지상 {apt.parkingGround}대 · 지하 {apt.parkingUnderground}대</td></tr>
                        <tr><th>전기차 충전기</th><td>지상 {apt.evChargerGround}대 · 지하 {apt.evChargerUnderground}대</td></tr>
                    </tbody>
                </table>
            </section>

            {/* 주변 · 단지 시설 */}
            <section className="detail-section">
                <h3>시설</h3>
                <table className="info-table">
                    <tbody>
                        <tr><th>부대·복리시설</th><td>{show(apt.welfareFacility)}</td></tr>
                        <tr><th>편의시설</th><td>{show(apt.convenientFacility)}</td></tr>
                        <tr><th>교육시설</th><td>{show(apt.educationFacility)}</td></tr>
                    </tbody>
                </table>
            </section>

            <p className="data-note">출처 : 국토교통부 공동주택 기본 정보제공 서비스 · 세대수는 CSV(2026년 12월 11일 추출) 기준</p>
        </div>
    );

}

export default AptDetailPage;