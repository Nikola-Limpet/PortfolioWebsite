import { useState } from "react";
import { FiArrowUpRight, FiPlus } from "react-icons/fi";
import { projects } from "../data";
import DepthSprite from "./DepthSprite";
import ProjectArt from "./ProjectArt";

const filters = ["All work", "Platforms", "Websites"];
const count = (filter) =>
  String(
    projects.filter((p) => filter === "All work" || p.category === filter)
      .length,
  ).padStart(2, "0");

export default function Work() {
  const [filter, setFilter] = useState("All work");
  const visible = projects.filter(
    (project) => filter === "All work" || project.category === filter,
  );
  return (
    <section className="work" id="projects" aria-labelledby="work-title">
      <div className="section-wrap work-intro">
        <h2 id="work-title">Selected projects</h2>
        <p>
          Useful products. Thoughtful experiences. From the first idea to the
          people using it.
        </p>
        <div className="work-filters" role="group" aria-label="Filter projects">
          {filters.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={filter === item}
              onClick={() => setFilter(item)}
            >
              {item}
              <span>{count(item)}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="rooftops" aria-hidden="true">
        <img
          className="rooftops-strip"
          src="/world/rooftops.webp"
          width="1536"
          height="304"
          alt=""
          loading="lazy"
        />
        <img
          className="rooftops-cat"
          src="/world/cat-dish.webp"
          width="420"
          height="467"
          alt=""
          loading="lazy"
        />
        {/* The owl keeps watch over the servers from an antenna mast. */}
        <img
          className="rooftops-owl"
          src="/world/owl-sentinel.webp"
          width="300"
          height="682"
          alt=""
          loading="lazy"
        />
      </div>
      <div className="project-list section-wrap">
        <DepthSprite
          className="sprite-lantern sprite-lantern-work"
          name="potion-lantern"
          width={220}
          height={344}
          depth={0.4}
          tilt={5}
          max={88}
          float={false}
        />
        {visible.map((project) => (
          <article
            className="project-entry"
            key={project.id}
            aria-labelledby={`project-${project.id}`}
            data-reveal
          >
            <div className="window">
              <div className="window-glass">
                <ProjectArt project={project} />
              </div>
              <img
                className="window-frame"
                src="/world/window-facade.webp"
                width="1100"
                height="825"
                alt=""
                loading="lazy"
                aria-hidden="true"
              />
            </div>
            <div className="project-info">
              <h3 id={`project-${project.id}`}>{project.name}</h3>
              <p className="project-meta">
                <span>{project.category}</span>
                <span>{project.domain}</span>
              </p>
              <p className="project-tagline">{project.tagline}</p>
              <dl className="project-metrics">
                {project.metrics.map(([number, label]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{number}</dd>
                  </div>
                ))}
              </dl>
              <a
                className="text-link"
                href={project.url}
                target="_blank"
                rel="noreferrer"
                aria-label={`Visit project: ${project.name}`}
              >
                Visit project <FiArrowUpRight aria-hidden="true" />
              </a>
              <details className="project-details">
                <summary>
                  Behind the project <FiPlus aria-hidden="true" />
                </summary>
                <p>{project.description}</p>
                <ul className="tech-list" aria-label="Technologies">
                  {project.tech.map((tech) => (
                    <li key={tech}>{tech}</li>
                  ))}
                </ul>
              </details>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
