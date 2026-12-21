import { format } from "./RegionTable";

// R-ONE처럼 "분류 · 기준일 · 제목 · 큰 숫자 · 보조 설명" 카드
// cards : [{ category, title, value, unit, sub, primary }]
// date  : 카드 오른쪽 위에 붙는 기준일
function StatCards({ cards, date }) {
    return (
        <div className="stat-cards">
            {cards.map((c) => (
                <div key={c.title} className={c.primary ? "stat-card primary" : "stat-card"}>
                    <div className="stat-card-head">
                        <span>{c.category}</span>
                        <span className="stat-date">{date}</span>
                    </div>
                    <p className="stat-title">{c.title}</p>
                    <p className="stat-value">
                        {typeof c.value === "number" ? format(c.value) : c.value}
                        {c.unit && <small>{c.unit}</small>}
                    </p>
                    {c.sub && <p className="stat-sub">{c.sub}</p>}
                </div>
            ))}
        </div>
    );
}

export default StatCards;
