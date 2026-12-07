import { Router, type Request } from "express";
import { z } from "zod";
import { suggestGifts } from "./ai.js";
import { sendError } from "./http.js";
import {
  CreateGroupRequest,
  DEFAULT_GROUPS_FILE,
  DrawError,
  GroupStore,
  JoinGroupRequest,
  Likes,
  UpdateGroupRequest,
  type Group,
  type Member,
} from "./classDraw.js";
import type { SuggestRequest } from "./schema.js";

const memberToken = (req: Request) => req.header("x-token") || undefined;
const adminToken = (req: Request) => req.header("x-admin-token") || undefined;

const ClassSuggestRequest = z.object({
  refine: z.string().max(300).optional(),
  avoid: z.array(z.string().max(200)).max(50).optional(),
});

/** Builds the AI request for a classmate from their "what I like" card. */
export function recipientRequest(
  group: Group,
  recipient: Member,
  options: z.infer<typeof ClassSuggestRequest>,
): SuggestRequest {
  const likes = recipient.likes ?? {};
  const limitRule =
    `This is a class Secret Santa gift exchange. Every idea MUST cost at most ${group.priceLimitEur} EUR ` +
    "(the price limit set for the whole class). The gift giver is a classmate.";
  return {
    person: {
      name: recipient.name,
      age: likes.age,
      relationship: "classmate (Secret Santa)",
      hobbies: likes.hobbies,
      alreadyHas: likes.dislikes,
      description: likes.wishes
        ? `What they wrote on their own wish card: ${likes.wishes}`
        : likes.hobbies
          ? undefined
          : "They did not fill in a wish card. Suggest safe, popular gifts for a school student.",
      budgetEur: group.priceLimitEur,
    },
    refine: [limitRule, options.refine].filter(Boolean).join(" "),
    avoid: options.avoid,
    language: "bg",
  };
}

export function classRoutes(store = new GroupStore(process.env.GROUPS_FILE || DEFAULT_GROUPS_FILE)) {
  const router = Router();

  const parse = <T>(schema: z.ZodType<T>, body: unknown): T => {
    const parsed = schema.safeParse(body);
    if (!parsed.success) throw new DrawError("Невалидни данни: " + parsed.error.issues.map((i) => i.message).join(", "));
    return parsed.data;
  };

  // Create a class group. The creator becomes the administrator.
  router.post("/", (req, res) => {
    try {
      const { group, member } = store.create(parse(CreateGroupRequest, req.body));
      res.status(201).json({
        groupId: group.id,
        adminToken: group.adminToken,
        memberToken: member?.token,
        group: store.view(group, member?.token, group.adminToken),
      });
    } catch (error) {
      sendError(res, error);
    }
  });

  // Join with the code the administrator shares.
  router.post("/join", (req, res) => {
    try {
      const { group, member } = store.join(parse(JoinGroupRequest, req.body));
      res.status(201).json({ groupId: group.id, memberToken: member.token, group: store.view(group, member.token) });
    } catch (error) {
      sendError(res, error);
    }
  });

  router.get("/:id", (req, res) => {
    try {
      const group = store.get(req.params.id);
      res.json(store.view(group, memberToken(req), adminToken(req)));
    } catch (error) {
      sendError(res, error);
    }
  });

  // Administrator: change the price limit or the exchange date.
  router.put("/:id", (req, res) => {
    try {
      const group = store.get(req.params.id);
      store.update(group, adminToken(req), parse(UpdateGroupRequest, req.body));
      res.json(store.view(group, memberToken(req), adminToken(req)));
    } catch (error) {
      sendError(res, error);
    }
  });

  // A student fills in their "what I like" card for whoever draws them.
  router.put("/:id/likes", (req, res) => {
    try {
      const group = store.get(req.params.id);
      store.setLikes(group, memberToken(req), parse(Likes, req.body));
      res.json(store.view(group, memberToken(req), adminToken(req)));
    } catch (error) {
      sendError(res, error);
    }
  });

  router.delete("/:id/members/:memberId", (req, res) => {
    try {
      const group = store.get(req.params.id);
      store.removeMember(group, adminToken(req), req.params.memberId);
      res.json(store.view(group, memberToken(req), adminToken(req)));
    } catch (error) {
      sendError(res, error);
    }
  });

  for (const action of ["draw", "reset", "reveal"] as const) {
    router.post(`/:id/${action}`, (req, res) => {
      try {
        const group = store.get(req.params.id);
        if (action === "draw") store.draw(group, adminToken(req));
        if (action === "reset") store.resetDraw(group, adminToken(req));
        if (action === "reveal") store.reveal(group, adminToken(req));
        res.json(store.view(group, memberToken(req), adminToken(req)));
      } catch (error) {
        sendError(res, error);
      }
    });
  }

  // Gift ideas for my recipient, within the class price limit.
  router.post("/:id/suggestions", async (req, res) => {
    try {
      const group = store.get(req.params.id);
      const { member } = store.auth(group, memberToken(req));
      if (!member || !group.drawnAt) throw new DrawError("Все още нямате изтеглен човек.", 409);
      const recipient = group.members.find((m) => m.id === group.assignments[member.id]);
      if (!recipient) throw new DrawError("Изтегленият човек вече не е в класа.", 409);

      const result = await suggestGifts(recipientRequest(group, recipient, parse(ClassSuggestRequest, req.body ?? {})));
      // The AI is asked to respect the limit; drop anything that still goes over it.
      const suggestions = result.suggestions.filter((s) => s.estimatedPriceEur <= group.priceLimitEur);
      res.json({ ...result, suggestions });
    } catch (error) {
      sendError(res, error);
    }
  });

  return router;
}
