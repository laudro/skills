// The OpenBadge component that the "Open now" example in opening-hours.md writes. Keep the props
// the same as that example.
import type { LocationHours } from "@laudrohq/contracts";
import type { SiteLang } from "@laudrohq/site-kit";

export declare function OpenBadge(props: {
  hours: Pick<LocationHours, "days">;
  timeZone: string;
  lang: SiteLang;
}): React.JSX.Element | null;
