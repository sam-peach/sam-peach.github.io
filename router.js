const loadContent = async (page) => {
  try {
    // Revalidate with the server on every load so post edits show up straight
    // away instead of after GitHub Pages' 10-minute cache expires. Unchanged
    // posts come back as a cheap 304.
    const response = await fetch(`posts/${page}.html`, { cache: "no-cache" });
    const text = await response.text();

    // Post pages are standalone documents so crawlers can read their metadata;
    // pull just the article out of them. The home list is a bare fragment, so
    // fall back to the body.
    const parser = new DOMParser();
    const doc = parser.parseFromString(text, "text/html");
    const newContent = doc.querySelector("#post-content") || doc.body;

    return newContent;
  } catch (error) {
    console.error("Error loading content:", error);
  }
};

const renderContent = async (path, push = true) => {
  const pageName = path.match(/(?<=.*#\/).+$/g);

  const pageContent = await loadContent(pageName || "_home");

  if (pageContent) {
    document.querySelector("#spa-content").replaceChildren(pageContent);
    const url = pageName ? `/#/${pageName}` : "/";
    push ? history.pushState(url, "", url) : history.replaceState(url, "", url); // Update browser history

    document.querySelectorAll("pre").forEach(pre => pre.classList.add("line-numbers"));
    Prism.highlightAll();
  }
};

const interceptRouting = async (event) => {
  event.preventDefault();

  await renderContent(event.target.href);
};

document.addEventListener("click", async (e) => {
  if (e.target.dataset["nav"] === "true") {
    e.preventDefault();

    e.target.href !== location.href && (await renderContent(e.target.href));
  }
});

window.addEventListener("popstate", async (_event) => {
  await renderContent(location.hash, false);
});

(async () => {
  await renderContent(location.hash, false);
})();
