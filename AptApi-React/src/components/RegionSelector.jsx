import { useState, useEffect } from "react";
import regions from "../data/regions";

// 시도 이름 → 짧은 이름 (서울특별시 → 서울)
export function labelOf(sido) {
    const found = regions.find((r) => r.name === sido);
    return found ? found.label : sido;
}

// 아실처럼 "시도 선택 › 시군구 선택" 단계 + 버튼 표
// sido, sigungu   : 지금 선택된 값 (없으면 "")
// sigunguNames    : 선택한 시도의 시군구 이름 목록
// loading         : 시군구 목록을 불러오는 중인지
// onNation        : "전국 보기"를 눌렀을 때
// onSido(name)    : 시도 버튼을 눌렀을 때
// onSigungu(name) : 시군구 버튼을 눌렀을 때
function RegionSelector({ sido, sigungu, sigunguNames, loading, onNation, onSido, onSigungu }) {
    // 지금 펼쳐진 버튼 표 : "sido"(시도 16개) 또는 "sigungu"(시군구)
    const [panel, setPanel] = useState(sido ? "sigungu" : "sido");

    // 시도가 바뀌면 자동으로 알맞은 표 펼치기
    useEffect(() => {
        setPanel(sido ? "sigungu" : "sido");
    }, [sido]);

    function handleSido(name) {
        setPanel("sigungu");
        onSido(name);
    }

    return (
        <div className="selector">
            {/* 단계 탭 : 시도 선택 › 시군구 선택 */}
            <div className="selector-steps">
                <button className={panel === "sido" ? "active" : ""} onClick={() => setPanel("sido")}>
                    <small>시도</small>
                    {sido ? labelOf(sido) : "선택"}
                </button>
                <span className="selector-arrow">›</span>
                <button className={panel === "sigungu" ? "active" : ""}
                        onClick={() => setPanel("sigungu")} disabled={!sido}>
                    <small>시군구</small>
                    {sigungu || "선택"}
                </button>

                {sido && <button className="selector-reset" onClick={onNation}>전국 보기</button>}
            </div>

            {/* 시도 버튼 16개 */}
            {panel === "sido" && (
                <div className="selector-grid">
                    {regions.map((r) => (
                        <button key={r.name} className={r.name === sido ? "active" : ""}
                                onClick={() => handleSido(r.name)}>
                            {r.label}
                        </button>
                    ))}
                </div>
            )}

            {/* 시군구 버튼 */}
            {panel === "sigungu" && (
                loading ? (
                    <p className="selector-empty">불러오는 중...</p>
                ) : sigunguNames.length === 0 ? (
                    <p className="selector-empty">{labelOf(sido)}은(는) 시군구 구분이 없습니다.</p>
                ) : (
                    <div className="selector-grid">
                        {sigunguNames.map((name) => (
                            <button key={name} className={name === sigungu ? "active" : ""}
                                    onClick={() => onSigungu(name)}>
                                {name}
                            </button>
                        ))}
                    </div>
                )
            )}
        </div>
    );
}

export default RegionSelector;
