"use client";

import * as React from "react";
import {
  Check as CheckIcon,
  Comment as CommentIcon,
  Plus as PlusIcon,
  Store as StoreIcon,
  Verify as VerifyIcon,
} from "reicon-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

type SellerStat = { label: string; value: string };

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function SellerCard({
  name,
  href,
  avatar,
  verified = false,
  location,
  memberSince,
  stats = [],
  following,
  defaultFollowing = false,
  onFollowChange,
  onMessage,
  verifiedLabel = "ID and address checked by us",
  badges,
  children,
  className,
  ...props
}: React.ComponentProps<"section"> & {
  name: string;
  href: string;
  avatar?: string;
  verified?: boolean;
  location?: string;
  memberSince?: string;
  stats?: SellerStat[];
  following?: boolean;
  defaultFollowing?: boolean;
  onFollowChange?: (following: boolean) => void;
  onMessage?: () => void;
  verifiedLabel?: string;
  badges?: React.ReactNode;
}) {
  const id = React.useId();
  const [localFollowing, setLocalFollowing] = React.useState(defaultFollowing);
  const isFollowing = following ?? localFollowing;
  const meta = [location, memberSince && `Selling since ${memberSince}`].filter(Boolean);

  const toggleFollow = () => {
    setLocalFollowing(!isFollowing);
    onFollowChange?.(!isFollowing);
  };

  return (
    <section
      data-slot="seller-card"
      aria-labelledby={`${id}-name`}
      className={cn(
        "@container flex flex-col gap-stack-md rounded-card bg-surface-default p-card-sm @sm:p-card",
        className,
      )}
      {...props}
    >
      <div className="flex items-center gap-stack-sm">
        <Avatar size="lg">
          {avatar && <AvatarImage src={avatar} alt="" />}
          <AvatarFallback>{initials(name)}</AvatarFallback>
        </Avatar>
        <div className="flex min-w-0 flex-col gap-1">
          <p className="type-caption text-fg-muted">Sold by</p>
          <h2 id={`${id}-name`} className="flex items-center gap-1 type-heading-4 text-fg">
            <a href={href} className="truncate rounded-xs hover:underline hover:underline-offset-4">
              {name}
            </a>
            {verified && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <span tabIndex={0} className="inline-flex shrink-0 rounded-pill text-brand-text">
                    <VerifyIcon weight="Filled" aria-label="Verified seller" className="size-icon-sm" />
                  </span>
                </TooltipTrigger>
                <TooltipContent>{verifiedLabel}</TooltipContent>
              </Tooltip>
            )}
          </h2>
          {meta.length > 0 && <p className="truncate type-body-sm text-fg-muted">{meta.join(" · ")}</p>}
        </div>
      </div>

      {stats.length > 0 && (
        <dl className="grid grid-cols-3 py-stack-sm">
          {stats.map((stat, index) => (
            <div
              key={stat.label}
              className={cn(
                "flex flex-col gap-1 px-stack-sm first:pl-0",
                index > 0 && "pl-stack-xs",
              )}
            >
              <dt className="order-last type-caption text-fg-muted">{stat.label}</dt>
              <dd className="type-label text-fg tabular-nums">{stat.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {badges}
      {children}

      <div className="flex flex-wrap gap-stack-sm">
        <Button variant="outline" onClick={onMessage} className="flex-1">
          <CommentIcon />
          Message
        </Button>
        {onFollowChange && <Button
          variant={isFollowing ? "secondary" : "outline"}
          aria-pressed={isFollowing}
          onClick={toggleFollow}
          className="flex-1"
        >
          {isFollowing ? <CheckIcon /> : <PlusIcon />}
          {isFollowing ? "Following" : "Follow"}
        </Button>}
      </div>

      <Button asChild variant="link" className="self-start">
        <a href={href}>
          <StoreIcon />
          Visit shop
        </a>
      </Button>
    </section>
  );
}

export { SellerCard, type SellerStat };
