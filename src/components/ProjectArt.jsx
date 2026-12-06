const descriptions = {
  joulhub:
    "JoulHub property management website, with its Khmer homepage and apartment photography.",
  education:
    "Smart Education website showing international mathematics competitions and courses.",
  mlc: "MLC International School website showing its campus and school community.",
  alumni:
    "AUPP Alumni Connect sign-in page with email, Google, and Telegram sign-in options.",
};

export default function ProjectArt({ project }) {
  const smallImage = project.image.replace(/\.webp$/, "-small.webp");
  return (
    <img
      className="project-art"
      src={project.image}
      srcSet={`${smallImage} 600w, ${project.image} 1280w`}
      sizes="(max-width: 760px) calc(100vw - 48px), (min-width: 1520px) 665px, 46vw"
      width="1280"
      height="720"
      alt={descriptions[project.id]}
      loading="lazy"
      decoding="async"
    />
  );
}
