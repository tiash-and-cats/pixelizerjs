const OkIcons = (function() {
  // 1. Load Noto Emoji in the main document <head> so Shadow DOM reliably accesses it
  if (!document.querySelector('link[href*="Noto+Emoji"]')) {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=Noto+Emoji:wght@300..700&display=swap";
    document.head.appendChild(link);
  }

  // 2. Remove \uFE0F (color force) and append \uFE0E (monochrome text force)
  const icons = {
    info:        { color: "#2196F3", code: "\u2139\uFE0E",    title: "Info" },
    warning:     { color: "#FF9800", code: "\u26A0\uFE0E",    title: "Warning" },
    success:     { color: "#4CAF50", code: "\u2705\uFE0E",    title: "Success" },
    error:       { color: "#F44336", code: "\u274C\uFE0E",    title: "Error" },
    tip:         { color: "#9C27B0", code: "\u{1F4A1}\uFE0E", title: "Tip" },
    note:        { color: "#607D8B", code: "\u{1F4DD}\uFE0E", title: "Note" },
    unstable:    { color: "magenta", code: "\u{1F9EA}\uFE0E", title: "Unstable" },
    __huh_wth__: { color: "red",     code: "\u203D\uFE0E",    title: "Unknown Icon" },
  };
  
  customElements.define("ok-i", class extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
    }

    static get observedAttributes() {
      return ["icon", "title"];
    }

    connectedCallback() {
      this.render();
    }

    attributeChangedCallback(name, oldValue, newValue) {
      if (oldValue !== newValue) {
        this.render();
      }
    }

    render() {
      const iconKey = this.getAttribute("icon");
      const iconData = icons[iconKey] || icons.__huh_wth__;
      const titleText = this.getAttribute("title") || iconData.title;
      
      this.shadowRoot.innerHTML = `
        <style>
          .icon {
            font-family: "Noto Emoji", sans-serif;
            font-variant-emoji: text;
            color: ${iconData.color};
            display: inline-flex;
            align-items: center;
            vertical-align: middle;
          }
        </style>
        <span class="icon" title="${titleText}" role="img" aria-label="${titleText}">${iconData.code}</span>
      `;
    }
  });
  
  return { icons };
})();