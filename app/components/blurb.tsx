import { HubPrice } from "app/components/hub-price";
import { employer, jobTitle } from "app/lib/site";

/**
 * The home-page intro, written once. The visible copy puts HubPrice (the
 * linked employer with its share price) between `before` and `after`; the
 * meta description is the same sentences with the employer's plain name.
 */
const before = `I'm an ${jobTitle} at `;
const after = `, one of Australia's largest wealth platforms. I hold degrees in both Computer Science and Law from UNSW; a combination I use deliberately to build AI systems that are technically rigorous and regulation-aware. I work across the full stack, from infrastructure to application layer, with a focus on solutions that are genuinely useful in complex, regulated environments.`;

export const blurb = `${before}${employer.name}${after}`;

export const blurbWithLink = (
  <>
    {before}
    <HubPrice />
    {after}
  </>
);
