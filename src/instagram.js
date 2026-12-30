import { Composio } from "@composio/core";

const TOOLKIT = "instagram";
const MEDIA_TOOL = "INSTAGRAM_GET_IG_USER_MEDIA";

// Insights (views, watch time) are left out on purpose: Instagram rejects the
// whole request if any post predates the switch to a business/creator account.
const MEDIA_FIELDS =
  "id,caption,media_type,media_product_type,permalink,timestamp,like_count,comments_count";

const CONNECT_TIMEOUT_MS = 5 * 60 * 1000;

/** Opens a Composio session limited to Instagram for one user. */
export function openSession(userId) {
  return new Composio().create(userId, { toolkits: [TOOLKIT] });
}

/** Makes sure Instagram is connected, showing a Connect Link if it isn't. */
export async function ensureConnected(session, showLink) {
  const { items } = await session.toolkits({ toolkits: [TOOLKIT] });
  if (items.some((t) => t.slug === TOOLKIT && t.connection?.isActive)) return;

  const request = await session.authorize(TOOLKIT);
  showLink(request.redirectUrl);
  await request.waitForConnection(CONNECT_TIMEOUT_MS);
}

/** Fetches every post, page by page, and returns the reels among them. */
export async function fetchReels(session) {
  const posts = [];
  let after;
  let logId;

  do {
    const result = await session.execute(MEDIA_TOOL, {
      ig_user_id: "me",
      limit: 100,
      fields: MEDIA_FIELDS,
      ...(after && { after }),
    });
    logId = result.logId;
    if (result.resultType !== "completed") {
      throw new Error(`${MEDIA_TOOL} ${result.resultType}: ${result.error} (log ${logId})`);
    }

    const page = result.data;
    posts.push(...(page.data ?? []));
    after = page.paging?.next ? page.paging.cursors?.after : undefined;
  } while (after);

  const reels = posts.filter((p) => p.media_product_type === "REELS").map(toReel);
  return { reels, postCount: posts.length, logId };
}

function toReel(post) {
  const caption = post.caption ?? "";
  return {
    id: post.id,
    // The first line is what viewers see before tapping "more".
    captionHook: caption.split("\n")[0].trim(),
    caption,
    likes: post.like_count ?? null,
    comments: post.comments_count ?? null,
    postedAt: post.timestamp,
    url: post.permalink,
  };
}
