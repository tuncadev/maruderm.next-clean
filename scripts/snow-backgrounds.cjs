// Shade the authored surface colors before Tailwind runs. Keep palette tokens
// intact because the same tokens also supply text, icons and borders.
module.exports = ({ brightness }) => {
  const shade = (channel) => Math.round(channel * brightness);
  const color = /#[\da-f]{8}\b|#[\da-f]{6}\b|#[\da-f]{3,4}\b|rgba?\([\d.,% /]+\)|var\(--[\w-]+\)/gi;

  function darken(value) {
    if (value.startsWith("var(")) {
      return `color-mix(in srgb, ${value} ${brightness * 100}%, black)`;
    }

    // Scale only the three RGB channels, preserving any transparency.
    if (value.startsWith("#")) {
      const hex = value.length <= 5 ? value.slice(1).replace(/./g, "$&$&") : value.slice(1);
      const rgb = hex.slice(0, 6).replace(/../g, (pair) =>
        shade(parseInt(pair, 16)).toString(16).padStart(2, "0")
      );
      return "#" + rgb + hex.slice(6);
    }
    let channel = 0;
    return value.replace(/[\d.]+/g, (n) => ++channel <= 3 ? String(shade(Number(n))) : n);
  }

  return {
    postcssPlugin: "snow-backgrounds",
    Once(root) {
      root.walkDecls(/^background(?:-color|-image)?$/, (decl) => {
        const file = decl.source?.input.file ?? "";
        if (!/[/\\]src[/\\](app|components)[/\\]/.test(file)) return;
        if (/payment-brands|bank-payment-qr/.test(file)) return;
        // The seasonal hero already has a dark, hand-tuned palette.
        if (file.endsWith("holiday.module.css")) return;
        if (/language-switcher__flag|footer-socials/.test(decl.parent.selector)) return;
        if (/url\(|var\(--menu-art\)|color-mix\(/.test(decl.value)) return;
        decl.value = decl.value.replace(color, darken);
      });
    },
  };
};
