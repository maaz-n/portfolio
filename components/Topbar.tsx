import { links } from "@/lib/data";
import { Reveal } from "./Motion";

export default function Topbar() {
  return (
    <Reveal delay={0}>
      <header className="topbar">
        <div className="topbar-in">
          <a href="#top" className="brand">
            maaz
          </a>
          <nav>
            <a href="#work">Experience</a>
            <a href="#projects">Projects</a>
            <a href="#uses">Setup</a>
            <a href="#connect">Connect</a>
          </nav>
        </div>
      </header>
    </Reveal>
  );
}
