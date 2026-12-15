import { links } from "@/lib/data";
import { Reveal } from "./Motion";

export default function Topbar() {
  return (
    <header className="topbar">
      <div className="topbar-in">
        <Reveal delay={0} className="brand-wrap">
          <a href="#top" className="brand">
            maaz
          </a>
        </Reveal>
        <Reveal delay={0} className="nav-wrap">
          <nav>
            <a href="#work">Experience</a>
            <a href="#projects">Projects</a>
            <a href="#uses">Setup</a>
            <a href="#connect">Connect</a>
          </nav>
        </Reveal>
      </div>
    </header>
  );
}
