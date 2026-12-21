import { BrowserRouter, Routes, Route, Link, NavLink, useLocation } from "react-router";
import "./App.css";
import HomePage from "./pages/HomePage";
import AptListPage from "./pages/AptListPage";
import AptDetailPage from "./pages/AptDetailPage";

// 모든 화면 위에 항상 보이는 헤더
function Header() {
  // 지금 주소 : "/" 나 "/region/..." 이면 "지역 비교" 메뉴를 강조
  const { pathname } = useLocation();
  const isRegion = pathname === "/" || pathname.startsWith("/region");

  return (
    <header className="header">
      <Link to="/" className="logo">전국 아파트 현황</Link>
      <nav>
        <Link to="/" className={isRegion ? "active" : ""}>지역 비교</Link>
        {/* NavLink : 지금 주소가 /apt 로 시작하면 active 클래스가 붙음 */}
        <NavLink to="/apt">단지 찾기</NavLink>
      </nav>
    </header>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Header />
      <main className="main">
        <Routes>
          {/* 전국 · 시도 · 시군구 모두 HomePage 하나로 보여줌 */}
          <Route path="/" element={<HomePage />} />
          <Route path="/region/:sido" element={<HomePage />} />
          <Route path="/apt" element={<AptListPage />} />
          <Route path="/apt/:kaptCode" element={<AptDetailPage />} />
          <Route path="*" element={<p>없는 페이지입니다.</p>} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}

export default App;