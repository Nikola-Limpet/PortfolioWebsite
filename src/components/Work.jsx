import { useState } from "react";
import { FiArrowUpRight, FiPlus } from "react-icons/fi";
import { projects } from "../data";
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
      <div className="section-wrap work-intro" data-reveal>
        <h2 id="work-title">Selected projects</h2>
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
      <div className="project-list section-wrap">
        {visible.map((project, index) => (
          <article
            className="project-entry"
            key={project.id}
            aria-labelledby={`project-${project.id}`}
            data-reveal="0.44"
            data-delay={index % 2 ? 0.065 : 0}
          >
            <a
              className="window"
              href={project.url}
              target="_blank"
              rel="noreferrer"
              aria-label={`Open ${project.name}`}
            >
              <ProjectArt project={project} />
            </a>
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
