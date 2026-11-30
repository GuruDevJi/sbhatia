const { DateTime } = require("luxon");
const fs = require('fs');

function formatLabelName(id) {
  return String(id)
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function resolveLabelMeta(labelId, configuredLabels = []) {
  const normalized = String(labelId).trim().toLowerCase();
  const found = configuredLabels.find(
    l => l.id.toLowerCase() === normalized || l.name.toLowerCase() === normalized
  );
  if (found) return found;
  return {
    id: normalized.replace(/\s+/g, "-"),
    name: formatLabelName(labelId),
    description: "",
    color: "#94a3b8"
  };
}

module.exports = function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy("src/assets");
  const varContent = fs.readFileSync('./src/_data/var.json', 'utf8').replace(/^\uFEFF/, '');
  eleventyConfig.addGlobalData("var", JSON.parse(varContent));

  const blogConfigContent = fs.readFileSync('./src/_data/blogConfig.json', 'utf8').replace(/^\uFEFF/, '');
  const blogConfig = JSON.parse(blogConfigContent);

  eleventyConfig.addFilter("readableDate", (dateObj) => {
    return DateTime.fromJSDate(new Date(dateObj), { zone: 'utc' }).toFormat("cccc, dd LLLL yyyy");
  });

  eleventyConfig.addFilter("postDate", (dateObj) => {
    return DateTime.fromJSDate(new Date(dateObj), { zone: 'utc' }).toFormat("LLLL d, yyyy");
  });

  eleventyConfig.addFilter("isoDate", (dateObj) => {
    return DateTime.fromJSDate(new Date(dateObj), { zone: 'utc' }).toFormat("yyyy-MM-dd");
  });

  eleventyConfig.addFilter("readingTime", (content = "") => {
    const plainText = String(content).replace(/<[^>]+>/g, " ").trim();
    const words = plainText ? plainText.split(/\s+/).length : 0;
    const minutes = Math.max(1, Math.ceil(words / 220));
    return `${minutes} min read`;
  });

  eleventyConfig.addFilter("contentExcerpt", (content = "", maxChars = 280) => {
    // Strip code blocks, headings, and HTML tags to pull clean opening prose
    const cleaned = String(content)
      .replace(/<pre[\s\S]*?<\/pre>/gi, " ")
      .replace(/<h[1-6][\s\S]*?<\/h[1-6]>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;/gi, " ")
      .replace(/&amp;/gi, "&")
      .replace(/&lt;/gi, "<")
      .replace(/&gt;/gi, ">")
      .replace(/&quot;/gi, '"')
      .replace(/&#39;/gi, "'")
      .replace(/\s+/g, " ")
      .trim();
    if (cleaned.length <= maxChars) return cleaned;
    return cleaned.slice(0, maxChars).replace(/\s+\S*$/, "") + "…";
  });

  eleventyConfig.addFilter("labelMeta", (labelId) => {
    return resolveLabelMeta(labelId, blogConfig.labels);
  });

  eleventyConfig.addFilter("relatedPosts", (currentUrl, currentLabels = [], allPosts = []) => {
    if (!Array.isArray(currentLabels) || currentLabels.length === 0) return [];
    const currentSet = new Set(currentLabels.map(l => resolveLabelMeta(l, blogConfig.labels).id));
    return allPosts
      .filter(post => post.url !== currentUrl && Array.isArray(post.data.labels))
      .map(post => {
        const shared = post.data.labels.filter(l => currentSet.has(resolveLabelMeta(l, blogConfig.labels).id)).length;
        return { post, shared };
      })
      .filter(item => item.shared > 0)
      .sort((a, b) => b.shared - a.shared || b.post.date - a.post.date)
      .slice(0, 3)
      .map(item => item.post);
  });

  // Collection: Published professional blog posts (newest first)
  eleventyConfig.addCollection("blogPosts", function (collectionApi) {
    return collectionApi
      .getFilteredByGlob("src/posts/*.md")
      .filter(post => !post.data.draft)
      .sort((a, b) => b.date - a.date);
  });

  // Collection: All blog labels (configured + any ad-hoc labels used in posts) with post counts
  eleventyConfig.addCollection("blogLabels", function (collectionApi) {
    const posts = collectionApi
      .getFilteredByGlob("src/posts/*.md")
      .filter(post => !post.data.draft);

    const labelMap = new Map();
    for (const cfg of blogConfig.labels) {
      labelMap.set(cfg.id, { ...cfg, count: 0 });
    }

    for (const post of posts) {
      const postLabels = Array.isArray(post.data.labels) ? post.data.labels : [];
      const seenOnPost = new Set();
      for (const raw of postLabels) {
        const meta = resolveLabelMeta(raw, blogConfig.labels);
        if (seenOnPost.has(meta.id)) continue;
        seenOnPost.add(meta.id);
        if (!labelMap.has(meta.id)) {
          labelMap.set(meta.id, { ...meta, count: 0 });
        }
        labelMap.get(meta.id).count += 1;
      }
    }

    return Array.from(labelMap.values());
  });

  return {
    dir: {
      input: "src",
      output: "_site"
    }
  };
};
