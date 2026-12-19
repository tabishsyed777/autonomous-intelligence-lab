import Link from "next/link";
import { DEPARTMENTS, DIVISIONS, DIVISION_ACCENTS } from "@/lib/data";
import RobotArt from "./RobotArt";

const branches = DIVISIONS.map(div => ({
  ...div, agents: DEPARTMENTS.filter(d => d.division === div.id),
  style: {"--branch": DIVISION_ACCENTS[div.id].accent} as React.CSSProperties
}));
const profile = (uid:string) => "/map/?agent="+encodeURIComponent(uid);

export default function Hierarchy(){
  return <section className="tree" aria-label="Business agent hierarchy">
    <div className="treeRoot">
      <Link href={profile("robert:business")} className="rootProfile">
        <span className="halo"><img src={(process.env.NEXT_PUBLIC_BASE_PATH || "") + "/robert.webp"} alt=""/></span>
        <strong>Robert</strong><small>01 · Primary agent</small>
      </Link>
    </div>
    <div className="treeLevel"><b>02</b> Direct reports <span>7 agents</span></div>
    <div className="branches">
      {branches.map(d=><Link className="branch" style={d.style} key={d.id} href={profile("coordinator:"+d.id)}>
        <RobotArt kind="coordinator" size={54} division={d.id} accent={DIVISION_ACCENTS[d.id].accent}/>
        <strong>{d.name}</strong><small>Coordinator</small>
      </Link>)}
      {(["manager","reporting"] as const).map(id=><Link className={"branch "+id} key={id} href={profile(id+":business")}>
        <RobotArt kind={id} size={54} accent={id==="manager"?"#0064E0":"#4B5C6B"}/>
        <strong>{id==="manager"?"Manager":"Reporting"}</strong><small>{id==="manager"?"Oversight":"Owner brief"}</small>
      </Link>)}
    </div>
    <div className="treeLevel"><b>03</b> Department specialists <span>5 teams · 50 agents</span></div>
    <div className="teams">
      {branches.map(d=><table key={d.id} style={d.style}>
        <thead><tr><th scope="col"><Link href={profile("coordinator:"+d.id)}>{d.name} <span>↗</span></Link></th></tr></thead>
        <tbody>{d.agents.map((a,i)=><tr key={a.id} style={{animationDelay:(520+i*42)+"ms"}}><td>
          <Link href={profile("dept:"+a.id)}><small>{a.id}</small>{a.name}</Link>
        </td></tr>)}</tbody>
      </table>)}
    </div>
    <p className="small muted">Each coordinator leads ten specialists. Manager monitors all five teams. Reporting prepares the owner brief. Select any agent for responsibilities and budget.</p>
  </section>
}
