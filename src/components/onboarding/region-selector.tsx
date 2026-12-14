"use client";

import { FAVORITE_REGIONS, type FavoriteRegionKey } from "@/lib/regions";

interface RegionSelectorProps {
  value: FavoriteRegionKey | null;
  onChange: (region: FavoriteRegionKey | null) => void;
}

export function RegionSelector({ value, onChange }: RegionSelectorProps) {
  const handleToggle = (region: FavoriteRegionKey) => {
    onChange(value === region ? null : region);
  };

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
      {FAVORITE_REGIONS.map((region) => {
        const isSelected = value === region.value;

        return (
          <button
            key={region.value}
            type="button"
            onClick={() => handleToggle(region.value)}
            className={`px-3 py-2 rounded-lg border text-sm font-medium transition-all ${
              isSelected
                ? "border-primary bg-primary/10 text-primary"
                : "border-border hover:border-primary/50 text-foreground"
            }`}
          >
            {region.label}
          </button>
        );
      })}
    </div>
  );
}
