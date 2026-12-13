import {
  IconBrandLinkedin,
  IconBrandX,
  IconDownload,
  IconExternalLink,
  IconFileText,
  IconMail,
} from "@tabler/icons-react";
import Bio from "@/components/Bio";
import Experience from "@/components/Experience";
import Footer from "@/components/Footer";
import { MotionButton, Reveal } from "@/components/Motion";
import Projects from "@/components/Projects";
import ScrollFx from "@/components/ScrollFx";
import SmoothScroll from "@/components/SmoothScroll";
import ShippingRhythm from "@/components/ShippingRhythm";
import { links, tools } from "@/lib/data";
import Topbar from "@/components/Topbar";
import ClickFx from "@/components/ClickFx";

/**
 * Page composition. Server component by default; only the interactive
 * pieces (Bio chip, Projects, shader, GSAP scroll effects, Motion
 * reveals/buttons) are client components.
 * Load order: Reveal delays increase top to bottom so the whole page
 * settles in about 1.2s. There is no cipher scramble anywhere, only
 * the blur stagger.
 */
function Line({ delay = 0 }: { delay?: number }) {
  return (
    <Reveal delay={delay}>
      <div className="section-line" aria-hidden="true" />
    </Reveal>
  );
}

export default function Home() {
  return (
    <>
      <ScrollFx />
      <ClickFx />
      <SmoothScroll />
      <Topbar />

      <main className="col" id="top">
        <Reveal delay={0.1}>
          <Bio />
        </Reveal>
        <Line delay={0.15} />
        <Reveal delay={0.2}>
          <Experience />
        </Reveal>
        <Line delay={0.25} />
        <Reveal delay={0.3}>
          <ShippingRhythm />
        </Reveal>
        <Line delay={0.35} />
        <Reveal delay={0.4}>
          <Projects />
        </Reveal>
        <Line delay={0.45} />
        <Reveal delay={0.5}>
          <section id="uses">
            <h2 className="sec">
              Setup <span className="path">/tools</span>
            </h2>
            <p className="sec-sub">What I build with, layer by layer.</p>
            <div className="setup-spec">
              {tools.map((row) => (
                <div className="setup-row" key={row.label}>
                  <span className="setup-label">{row.label}</span>
                  <p className="setup-tools">
                    {row.items.map((item, i) => (
                      <span key={item}>
                        {i > 0 && <span className="sep"> · </span>}
                        {item}
                      </span>
                    ))}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </Reveal>
        <Line delay={0.55} />
        <Reveal delay={0.6}>
          <section id="connect">
            <div>
              <h2 className="sec">Let’s Connect</h2>
              <span className="icon-sep connect-sep" aria-hidden="true" />
              <span className="connect-resume">
                <MotionButton href={links.resume} download>
                  <IconFileText size={14} /> Resume <IconDownload size={14} />
                </MotionButton>
              </span>
            </div>
            <p className="sec-sub">
              I’m open to remote roles and new builds. Email me or find me on my socials and let's get started.
            </p>
            <div className="connect-links">
              <MotionButton href={links.email}>
                <IconMail size={14} /> Email
              </MotionButton>
              <span className="icon-sep" aria-hidden="true" />
              <MotionButton href={links.linkedin} external>
                <IconBrandLinkedin size={14} /> LinkedIn{" "}
                <IconExternalLink size={14} />
              </MotionButton>
              <span className="icon-sep" aria-hidden="true" />
              <MotionButton href={links.x} external>
                <IconBrandX size={14} /> X <IconExternalLink size={14} />
              </MotionButton>
            </div>
          </section>
        </Reveal>
        <Line delay={0.65} />
      </main>
      <Reveal delay={0.7}>
        <Footer />
      </Reveal>
    </>
  );
}
