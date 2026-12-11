import sanitizeHtml from "sanitize-html";

const allowedTags = [
  ...sanitizeHtml.defaults.allowedTags,
  "img",
  "h1",
  "h2",
  "h3",
  "h4",
  "figure",
  "figcaption",
  "iframe",
  "blockquote",
  "span",
];

export function sanitizeContent(html: string) {
  return sanitizeHtml(html, {
    allowedTags,
    allowedAttributes: {
      ...sanitizeHtml.defaults.allowedAttributes,
      img: ["src", "alt", "title", "width", "height", "class", "loading"],
      a: ["href", "name", "target", "rel", "class"],
      // Marker the rich-text editor needs to re-hydrate YouTube embeds when an article is edited.
      div: ["data-youtube-video"],
      iframe: [
        "src",
        "width",
        "height",
        "allow",
        "allowfullscreen",
        "frameborder",
        "title",
        "class",
        "loading",
      ],
      "*": ["class", "id"],
    },
    allowedIframeHostnames: ["www.youtube.com", "youtube.com", "www.youtube-nocookie.com"],
    transformTags: {
      a: sanitizeHtml.simpleTransform("a", {
        rel: "noopener noreferrer",
      }),
    },
  });
}
