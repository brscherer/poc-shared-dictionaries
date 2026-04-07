(function () {
  const release = "v2";

  function renderPanel(title, items) {
    const lines = [
      "Shared Dictionaries demo panel",
      "release=" + release,
      "title=" + title,
      "items=" + items.join(", "),
      "summary=This file keeps almost all of the previous bytes and changes only a few labels so the dictionary path is obvious.",
      "notes=The repeated labels, punctuation, and string fragments make delta compression easy to observe.",
      "footer=load v1 first, then request v2 and inspect whether the browser negotiated dcb."
    ];

    return lines.join("\n");
  }

  function buildReport() {
    return [
      renderPanel("catalog", ["almond", "citrus", "olive", "paprika"]),
      renderPanel("pricing", ["standard", "growth", "enterprise", "expanded"]),
      renderPanel("regions", ["us-east", "us-west", "eu-central", "sa-east"]),
      renderPanel("copy", ["careful", "observable", "repeatable", "updated"])
    ].join("\n\n");
  }

  console.log("shared-dictionaries-poc", release);
  console.log(buildReport());
})();
