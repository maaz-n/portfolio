import Image from "next/image";
import { IconExternalLink } from "@tabler/icons-react";
import { experience } from "@/lib/data";

/**
 * Experience: roles and outcomes only. Handwritten annotations sit in
 * the side margins (desktop only, hidden below 1200px in globals.css):
 * real Delicious Handrawn text plus the user's supplied arrow SVGs.
 * The arrows are wiped in by GSAP (components/ScrollFx.tsx); the text
 * never animates. Arrow tips stop exactly at the dashed guide line.
 */

function LeftArrow() {
  return (
    <svg className="proud-arrow" viewBox="0 0 70 15" fill="none" aria-hidden="true">
      <path d="M1 3.36397C0.447715 3.36397 0 3.81168 0 4.36397C0 4.91625 0.447715 5.36397 1 5.36397V4.36397V3.36397ZM1 4.36397V5.36397C2.79057 5.36397 4.54934 5.21959 6.43666 5.09206C8.33498 4.96378 10.4054 4.84874 12.8906 4.89478C17.855 4.98674 24.5299 5.72281 34.7526 8.33288L35 7.36396L35.2474 6.39504C24.9049 3.7544 18.0746 2.99047 12.9276 2.89512C10.3572 2.8475 8.22045 2.96696 6.30182 3.09661C4.37219 3.227 2.70422 3.36397 1 3.36397V4.36397Z" fill="#8e8e96" />
      <path d="M35 7.36397L34.7526 8.33289C42.1489 10.2213 49.1281 10.2166 55.0539 9.74917C58.0137 9.5157 60.724 9.16537 63.0781 8.87717C65.4535 8.58636 67.4306 8.36397 69 8.36397V7.36397V6.36397C67.2865 6.36397 65.1845 6.60435 62.835 6.89199C60.4642 7.18225 57.8035 7.52607 54.8966 7.75536C49.0889 8.21347 42.3511 8.20877 35.2474 6.39505L35 7.36397ZM69.7071 8.07107C70.0976 7.68055 70.0976 7.04739 69.7071 6.65686L63.3431 0.2929C62.9526 -0.0976243 62.3195 -0.0976243 61.9289 0.2929C61.5384 0.683424 61.5384 1.31659 61.9289 1.70711L67.5858 7.36397L61.9289 13.0208C61.5384 13.4113 61.5384 14.0445 61.9289 14.435C62.3195 14.8256 62.9526 14.8256 63.3431 14.435L69.7071 8.07107Z" fill="#8e8e96" />
    </svg>
  );
}

function RightArrows() {
  return (
    <svg className="own-arrows" viewBox="0 0 96 254" fill="none" aria-hidden="true">
      {/* upper arrow: shaft and arrowhead in one single stroke,
          coordinates baked into the canvas, no scale transform */}
      <path
        d="M10.6 20.2L1.3 31.9L9.2 45.6L1.3 31.9C2.4 29.8 3.8 30.2 5.4 30.8C7.1 31.4 9 32.4 11.1 33.6C15.3 36 20.4 39.6 25.6 44.1C36 53.2 47.2 66.2 52.4 82.8C64.7 113.1 79.2 120.1 92 126.7"
        stroke="#8e8e96"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        fill="none"
      />
      {/* lower arrow */}
      <path
        d="M10.6 233.2L1.3 221.5L9.2 207.8L1.3 221.5C2.4 223.5 3.8 223.2 5.4 222.6C7.1 222 9 221 11.1 219.8C15.3 217.4 20.4 213.8 25.6 209.3C36 200.2 47.2 187.2 52.4 170.6C64.7 140.3 79.2 133.3 92 126.7"
        stroke="#8e8e96"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        fill="none"
      />
    </svg>
  );
}

export default function Experience() {
  return (
    <section id="work">
      <h2 className="sec">Experience</h2>
      <p className="sec-sub">
        All my presentable work, who it was for, what I did, and how it turned out. How it&apos;s built
        is down in Projects.
      </p>
      <div className="sec-body">
        {experience.map((group, gi) => (
          <div key={group.group}>
            <p className="sec-group-label">{group.group}</p>
            <div className="exp-list">
              <article className="job">
                {gi === 0 && (
                  <span className="proud-note">
                    <LeftArrow />
                    <span className="proud-text">real clients, real clinics</span>
                  </span>
                )}
                {gi === 1 && (
                  <span className="own-note">
                    <RightArrows />
                    <span className="own-text">mine, and proud of them</span>
                  </span>
                )}
                {group.items.map((item) => (
                  <a
                    key={item.name}
                    href={item.live}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Visit the live ${item.name} site`}
                    className="block hover:no-underline"
                  >
                    <dl className="spec" data-live={item.live}>
                      <dt>Name</dt>
                      <dd className="spec-name">
                        <Image
                          className="spec-logo"
                          src={item.logo}
                          alt=""
                          width={19}
                          height={19}
                        />
                        {item.name}
                      </dd>
                      <dt>Role</dt>
                      <dd>{item.role}</dd>
                      <dt>When</dt>
                      <dd className="when">{item.when}</dd>
                      <dt>Outcome</dt>
                      <dd className="outcome">{item.outcome}</dd>
                      <span className="spec-ext" aria-hidden="true">
                        <IconExternalLink size={14} />
                      </span>
                    </dl>
                  </a>
                ))}
              </article>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
