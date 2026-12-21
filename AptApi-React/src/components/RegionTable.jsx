import { useState } from "react";
import { Link } from "react-router";

// 숫자에 쉼표 (1745123 → 1,745,123)
export function format(n) {
    return n.toLocaleString();
}

// (예전 시군구 화면용 요약 카드 - 지금 화면에서는 StatCards를 써서 안 쓰임. 지워도 됨)
export function SummaryCards({ title, stats }) {
    const totalComplex = stats.reduce((sum, s) => sum + s.complexCount, 0);
    const totalHouseholds = stats.reduce((sum, s) => sum + s.households, 0);
    const avg = totalComplex === 0 ? 0 : Math.round(totalHouseholds / totalComplex);
    return (
        <div className="summary">
            <div className="summary-card"><span>{title} 아파트 단지</span><strong>{format(totalComplex)}개</strong></div>
            <div className="summary-card"><span>{title} 아파트 세대</span><strong>{format(totalHouseholds)}세대</strong></div>
            <div className="summary-card"><span>단지당 평균</span><strong>{format(avg)}세대</strong></div>
        </div>
    );
}

// 정렬 탭
const TABS = [
    { key: "households", label: "세대수 많은 순" },
    { key: "complexCount", label: "단지 수 많은 순" },
    { key: "avgHouseholds", label: "단지당 평균 큰 순" },
];

// 지역별 순위 (토스증권 실시간 차트 참고)
// - 줄 간격 넓게, 순위 숫자는 작고 흐리게
// - 정렬 기준 값만 굵고 진하게, 나머지는 흐리게
// - 휴대폰에서는 표가 아니라 목록 (이름 아래 보조 정보, 오른쪽에 값)
// stats  : 서버에서 받은 RegionStatDTO 목록
// nameOf : 한 줄에 보여줄 지역 이름을 정하는 함수
// linkOf : 지역 이름을 눌렀을 때 갈 주소를 정하는 함수 (없으면 글자만)
function RegionTable({ stats, nameOf, linkOf }) {
    const [sortKey, setSortKey] = useState("households");

    const sorted = [...stats].sort((a, b) => b[sortKey] - a[sortKey]);

    // 한 칸 : 정렬 기준이면 굵게
    function cell(key, value, unit) {
        const active = sortKey === key;
        return (
            <div className={active ? "toss-cell active" : "toss-cell"}>
                <span className="toss-num">{format(value)}<small>{unit}</small></span>
            </div>
        );
    }

    return (
        <div className="toss-rank">
            {/* 정렬 탭 */}
            <div className="toss-tabs">
                {TABS.map((t) => (
                    <button key={t.key}
                            className={sortKey === t.key ? "active" : ""}
                            onClick={() => setSortKey(t.key)}>
                        {t.label}
                    </button>
                ))}
            </div>

            {/* 머리글 (휴대폰에서는 숨김) */}
            <div className="toss-row toss-head">
                <span>순위</span>
                <span>지역</span>
                <span>세대수</span>
                <span>단지 수</span>
                <span>단지당 평균</span>
            </div>

            {sorted.map((s, index) => {
                const name = nameOf(s);
                const body = (
                    <>
                        <span className="toss-rank-no">{index + 1}</span>
                        <div className="toss-name">
                            <strong>{name}</strong>
                            {/* 휴대폰에서만 보이는 보조 정보 */}
                            <span className="toss-sub">
                                단지 {format(s.complexCount)}개 · 평균 {format(s.avgHouseholds)}세대
                            </span>
                        </div>
                        {cell("households", s.households, "세대")}
                        {cell("complexCount", s.complexCount, "개")}
                        {cell("avgHouseholds", s.avgHouseholds, "세대")}
                    </>
                );
                // 링크가 있으면 줄 전체를 눌러서 이동
                return linkOf
                    ? <Link key={s.sido + s.sigungu} to={linkOf(s)} className="toss-row toss-item">{body}</Link>
                    : <div key={s.sido + s.sigungu} className="toss-row toss-item">{body}</div>;
            })}
        </div>
    );
}

export default RegionTable;
