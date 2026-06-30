import React, { Fragment } from "react";
import { UserBadgeFragment } from "../__generated__/graphql";

interface UserBadgeProps {
  user: UserBadgeFragment;
}

export function UserBadge({ user }: UserBadgeProps) {
  return (
    <Fragment>
      <span className="user-badge">
        <span className="name">{user.name ?? "Anonymous"}</span>
        {user.username && <span className="username">@{user.username}</span>}
      </span>
    </Fragment>
  );
}
