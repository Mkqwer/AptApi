import { Link } from "react-router";
import { format } from "./RegionTable";
import regions from "../data/regions";

// 단지 1개 카드 - 누르면 단지 상세(/apt/단지코드)로 이동
// apt : 서버에서 받은 ComplexDTO {kaptCode, kaptName, sido, sigungu, households}

function Apt({ apt }) {
    
    const region = regions.find((r) => r.name === apt.sido);
    const sidoLabel = region ? region.label : apt.sido;

    return (
        <Link to = {`/apt/${apt.kaptCode}`} className="apt-card">
            <h3>{apt.kaptName}</h3>
             {/* 세종은 시군구가 빈 문자열이라 시도만 표시 */}
             <p className="apt-region">{sidoLabel} {apt.sigungu}</p>
             <p className="apt-housegolds">{format(apt.households)}세대</p>
        </Link>
    )

}

export default Apt;