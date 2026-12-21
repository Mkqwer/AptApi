// 페이지 버튼 : ⏪ 처음 · ◀ 이전 · 번호 10개 · 다음 ▶ · 마지막 ⏩
// page       : 현재 페이지
// totalPages : 전체 페이지 수
// onChange   : 페이지 번호를 받아 이동하는 함수

function Regionspage({ page, totalPages, onChange }) {
    
    // 2페이지 이상일 때 표시
    if (totalPages <= 1) return null;

    // 번호 10개 묶음 : 1 ~ 10, 11 ~ 20
    const start = Math.floor((page - 1) / 10) * 10 + 1;
    const end = Math.min(start + 9, totalPages);
    const numbers = [];
    for (let i = start; i <= end; i++)
    {
        numbers.push(i);
    }

    // 1보다 작거나 마지막 보다 큰 페이지로 가지 않게 막기
    function stop(p) {
        onChange(Math.min(Math.max(p, 1), totalPages));
    }

    return (
        <div className="regionspage">
            <button onClick={() => stop(1)} disabled={page === 1}>⏪</button>
            <button onClick={() => stop(page - 1)} disabled={page === 1}>◀</button>
            {numbers.map((n) => (
                <button key={n} className={n === page ? "active" : ""} onClick={() => stop(n)}>{n}</button>
            ))}
            <button onClick={() => stop(page + 1)} disabled={page === totalPages}>▶</button>
            <button onClick={() => stop(totalPages)} disabled={page === totalPages}>⏩</button>
        </div>
    )
}



export default Regionspage;