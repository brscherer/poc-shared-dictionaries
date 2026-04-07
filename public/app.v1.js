(function () {
  const release = "v1";

  function renderPanel(title, items) {
    const lines = [
      "Shared Dictionaries demo panel",
      "release=" + release,
      "title=" + title,
      "items=" + items.join(", "),
      "summary=This file is intentionally verbose so the next version can reuse most of its bytes as a dictionary source.",
      "notes=The repeated labels, punctuation, and string fragments make delta compression easy to observe.",
      "footer=seed the dictionary first, then request v2 to compare transfer size."
    ];

    return lines.join("\n");
  }

  function buildReport() {
    return [
      renderPanel("catalog", ["almond", "citrus", "olive", "pepper"]),
      renderPanel("pricing", ["standard", "growth", "enterprise", "custom"]),
      renderPanel("regions", ["us-east", "us-west", "eu-central", "sa-east"]),
      renderPanel("copy", ["careful", "observable", "repeatable", "small"])
    ].join("\n\n");
  }

  console.log("shared-dictionaries-poc", release);
  console.log(buildReport());
})();
