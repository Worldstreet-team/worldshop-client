/**
 * Where legacy overlays (Modal, RowMenu) portal to.
 *
 * They portal out of their page so a clipping table or card cannot cut them off,
 * but the legacy styles only apply inside a `.ws-legacy` wrapper (styles/main.scss).
 * Portaled straight to <body>, a menu or dialog lost every style and rendered as
 * plain buttons at the foot of the page. This is one wrapper at the end of <body>
 * for all of them; `--portal` drops the page background and height the wrapper
 * otherwise carries.
 */
export function legacyPortalRoot(): HTMLElement {
  let root = document.getElementById('ws-legacy-portal');
  if (!root) {
    root = document.createElement('div');
    root.id = 'ws-legacy-portal';
    root.className = 'ws-legacy ws-legacy--portal';
    document.body.appendChild(root);
  }
  return root;
}
