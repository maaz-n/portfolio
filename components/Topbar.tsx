import { links } from "@/lib/data";

export default function Topbar() {
  return (
    <header className="topbar">
      <div className="topbar-in">
        <a href="#top" className="brand">
          maaz
        </a>
        <nav aria-label="Main">
          <a href="#top" className="nav-home">
            Home
          </a>
          <a href="#projects">Projects</a>
          <a href="#uses">Setup</a>
          <a href={links.resume} download>
            Resume
          </a>
          <a href="#connect" className="nav-support">
            Support
          </a>
        </nav>
      </div>
    </header>
  );
}
