export default function SectionTitle({
  first = "",
  highlight = "",
  align = "start", // start | center | end
  className = "",
  as: Heading = "h2",
}) {
  return (
    <Heading
      className={`section-title fw-bold mb-4 text-${align} ${className}`}
    >
      {first}{" "}
      <span
        style={{
          background: "linear-gradient(90deg, #ff6a00, #8a2be2)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
        }}
      >
        {highlight}
      </span>
    </Heading>
  );
}
