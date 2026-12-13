import { links } from "@/lib/data";

export default function Topbar() {
  return (
    <header className="topbar">
      <div className="topbar-in">
        <a href="#top" className="brand" aria-label="Maaz, home">
          <span className="ltr" aria-hidden="true">m</span>
          <span className="ltr" aria-hidden="true">a</span>
          <span className="ltr" aria-hidden="true">a</span>
          <span className="ltr" aria-hidden="true">z</span>
          <span className="ltr dot" aria-hidden="true">.</span>
        </a>
        <nav aria-label="Main">
          <a href="#top" className="nav-home">Home</a>
          <a href="#projects">Projects</a>
          <a href="#uses">Setup</a>
          <a href={links.resume} download>Resume</a>
          <a href="#connect" className="nav-support">Support</a>
        </nav>
      </div>
    </header>
  );
}
