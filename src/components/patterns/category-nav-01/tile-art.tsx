import type * as React from "react";

type CategoryNavTile = { label: string; href: string; image?: string; icon?: React.ReactNode };

// the picture inside a section tile; photos are on white, so multiplying drops it into the tile's colour
function TileArt({ tile }: { tile: CategoryNavTile }) {
  return (
    <span className="grid aspect-square w-full place-items-center overflow-hidden rounded-card bg-surface-default">
      {tile.image ? <img src={tile.image} alt="" loading="lazy" className="size-full object-contain p-2 mix-blend-multiply" /> : tile.icon}
    </span>
  );
}

export { TileArt, type CategoryNavTile };
