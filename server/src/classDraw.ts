import { randomBytes, randomInt } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";

/**
 * Class gift draw ("Таен Дядо Коледа"): a class group where every student
 * gives one present to another, randomly chosen student without them knowing.
 *
 * Groups are kept in memory and saved to server/data/groups.json, so they
 * survive a server restart. Every phone on the same Wi-Fi talks to this server,
 * which is why all students see the same draw.
 */

/** The short "what I like" card a student fills in for whoever draws them. */
export const Likes = z.object({
  age: z.number().int().min(3).max(120).optional(),
  hobbies: z.string().max(500).optional(),
  wishes: z.string().max(1000).optional(),
  dislikes: z.string().max(500).optional(),
});
export type Likes = z.infer<typeof Likes>;

export type Member = {
  id: string;
  name: string;
  /** Secret that proves "I am this member". Only this member's phone has it. */
  token: string;
  likes?: Likes;
  joinedAt: number;
};

export type Group = {
  id: string;
  /** Short code students type to join, e.g. "K7M2QX". */
  code: string;
  name: string;
  priceLimitEur: number;
  exchangeDate?: string;
  /** Secret of the administrator (teacher or the student who created the group). */
  adminToken: string;
  members: Member[];
  /** giver member id -> recipient member id. Empty until the draw. */
  assignments: Record<string, string>;
  drawnAt?: number;
  revealedAt?: number;
  createdAt: number;
};

export const CreateGroupRequest = z.object({
  name: z.string().trim().min(1).max(80),
  priceLimitEur: z.number().min(5).max(1000),
  exchangeDate: z.string().max(40).optional(),
  /** Name of the administrator. If given, they also take part in the draw. */
  adminName: z.string().trim().min(1).max(60).optional(),
});

export const JoinGroupRequest = z.object({
  code: z.string().trim().min(4).max(10),
  name: z.string().trim().min(1).max(60),
});

export const UpdateGroupRequest = z.object({
  priceLimitEur: z.number().min(5).max(1000).optional(),
  exchangeDate: z.string().max(40).optional(),
});

export class DrawError extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}

export const MIN_MEMBERS = 3;

// Letters and digits that are hard to confuse when read from a board (no 0/O, 1/I/L).
const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export function makeCode(length = 6): string {
  let code = "";
  for (let i = 0; i < length; i++) code += CODE_ALPHABET[randomInt(CODE_ALPHABET.length)];
  return code;
}

const makeToken = () => randomBytes(18).toString("base64url");
const makeId = () => randomBytes(6).toString("hex");

/** Fisher–Yates shuffle. `random(n)` returns a whole number from 0 to n-1. */
export function shuffle<T>(items: readonly T[], random: (n: number) => number = randomInt): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = random(i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Random draw: shuffle everyone into a circle and each person gives to the
 * next one. Nobody gets themselves, everyone gives and gets exactly one gift,
 * and with 3 or more people no two people simply swap gifts.
 */
export function drawPairs(memberIds: readonly string[], random?: (n: number) => number): Record<string, string> {
  if (memberIds.length < 2) throw new DrawError("At least 2 people are needed for a draw.");
  const circle = shuffle(memberIds, random);
  const pairs: Record<string, string> = {};
  circle.forEach((giver, i) => {
    pairs[giver] = circle[(i + 1) % circle.length];
  });
  return pairs;
}

/** What one student is allowed to see about the group. */
export type GroupView = {
  id: string;
  code: string;
  name: string;
  priceLimitEur: number;
  exchangeDate?: string;
  isAdmin: boolean;
  members: { id: string; name: string; hasLikes: boolean }[];
  drawn: boolean;
  revealed: boolean;
  me?: { id: string; name: string; likes?: Likes };
  /** Who I give a gift to. Only after the draw. */
  myRecipient?: { id: string; name: string; likes?: Likes };
  /** Who gave me a gift. Only after the reveal. */
  myGiver?: { id: string; name: string };
  /** Everyone's pairs. Only after the reveal. */
  pairs?: { giver: string; recipient: string }[];
};

export class GroupStore {
  private groups = new Map<string, Group>();

  constructor(private file?: string) {
    if (file && existsSync(file)) {
      try {
        const saved = JSON.parse(readFileSync(file, "utf8")) as Group[];
        for (const g of saved) this.groups.set(g.id, g);
      } catch (error) {
        console.warn(`Could not read ${file}, starting with no class groups.`, error);
      }
    }
  }

  private save() {
    if (!this.file) return;
    mkdirSync(dirname(this.file), { recursive: true });
    const tmp = `${this.file}.tmp`;
    writeFileSync(tmp, JSON.stringify([...this.groups.values()], null, 2));
    renameSync(tmp, this.file);
  }

  create(input: z.infer<typeof CreateGroupRequest>) {
    const codes = new Set([...this.groups.values()].map((g) => g.code));
    let code = makeCode();
    while (codes.has(code)) code = makeCode();

    const group: Group = {
      id: makeId(),
      code,
      name: input.name,
      priceLimitEur: input.priceLimitEur,
      exchangeDate: input.exchangeDate || undefined,
      adminToken: makeToken(),
      members: [],
      assignments: {},
      createdAt: Date.now(),
    };
    this.groups.set(group.id, group);
    const member = input.adminName ? this.addMember(group, input.adminName) : undefined;
    this.save();
    return { group, member };
  }

  join(input: z.infer<typeof JoinGroupRequest>) {
    const code = input.code.toUpperCase().replace(/\s/g, "");
    const group = [...this.groups.values()].find((g) => g.code === code);
    if (!group) throw new DrawError("Няма клас с този код.", 404);
    if (group.drawnAt) throw new DrawError("Тегленето вече е направено. Помолете администратора да го започне отначало.", 409);
    const name = input.name.trim();
    if (group.members.some((m) => m.name.toLocaleLowerCase() === name.toLocaleLowerCase())) {
      throw new DrawError("Вече има участник с това име. Добавете инициал на фамилията.", 409);
    }
    const member = this.addMember(group, name);
    this.save();
    return { group, member };
  }

  private addMember(group: Group, name: string): Member {
    const member: Member = { id: makeId(), name, token: makeToken(), joinedAt: Date.now() };
    group.members.push(member);
    return member;
  }

  get(id: string): Group {
    const group = this.groups.get(id);
    if (!group) throw new DrawError("Класът не е намерен. Може сървърът да е започнат наново.", 404);
    return group;
  }

  /** Works out who is asking: the admin, a member, or both. */
  auth(group: Group, token: string | undefined) {
    const isAdmin = Boolean(token) && token === group.adminToken;
    const member = token ? group.members.find((m) => m.token === token) : undefined;
    if (!isAdmin && !member) throw new DrawError("Нямате достъп до този клас.", 403);
    return { isAdmin, member };
  }

  requireAdmin(group: Group, adminToken: string | undefined) {
    if (!adminToken || adminToken !== group.adminToken) {
      throw new DrawError("Само администраторът може да направи това.", 403);
    }
  }

  view(group: Group, token: string | undefined, adminToken?: string): GroupView {
    const { member } = this.auth(group, token ?? adminToken);
    const isAdmin = Boolean(adminToken) && adminToken === group.adminToken;
    const byId = new Map(group.members.map((m) => [m.id, m]));
    const drawn = Boolean(group.drawnAt);
    const revealed = Boolean(group.revealedAt);

    const view: GroupView = {
      id: group.id,
      code: group.code,
      name: group.name,
      priceLimitEur: group.priceLimitEur,
      exchangeDate: group.exchangeDate,
      isAdmin,
      members: group.members.map((m) => ({ id: m.id, name: m.name, hasLikes: hasLikes(m.likes) })),
      drawn,
      revealed,
    };
    if (member) {
      view.me = { id: member.id, name: member.name, likes: member.likes };
      if (drawn) {
        const recipient = byId.get(group.assignments[member.id]);
        if (recipient) view.myRecipient = { id: recipient.id, name: recipient.name, likes: recipient.likes };
      }
      if (revealed) {
        const giverId = Object.keys(group.assignments).find((g) => group.assignments[g] === member.id);
        const giver = giverId ? byId.get(giverId) : undefined;
        if (giver) view.myGiver = { id: giver.id, name: giver.name };
      }
    }
    if (revealed) {
      view.pairs = Object.entries(group.assignments).map(([g, r]) => ({
        giver: byId.get(g)?.name ?? "?",
        recipient: byId.get(r)?.name ?? "?",
      }));
    }
    return view;
  }

  setLikes(group: Group, token: string | undefined, likes: Likes) {
    const { member } = this.auth(group, token);
    if (!member) throw new DrawError("Само участник може да попълни картичка.", 403);
    member.likes = likes;
    this.save();
  }

  update(group: Group, adminToken: string | undefined, changes: z.infer<typeof UpdateGroupRequest>) {
    this.requireAdmin(group, adminToken);
    if (changes.priceLimitEur !== undefined) group.priceLimitEur = changes.priceLimitEur;
    if (changes.exchangeDate !== undefined) group.exchangeDate = changes.exchangeDate || undefined;
    this.save();
  }

  removeMember(group: Group, adminToken: string | undefined, memberId: string) {
    this.requireAdmin(group, adminToken);
    if (group.drawnAt) throw new DrawError("Първо започнете тегленето отначало.", 409);
    group.members = group.members.filter((m) => m.id !== memberId);
    this.save();
  }

  draw(group: Group, adminToken: string | undefined) {
    this.requireAdmin(group, adminToken);
    if (group.members.length < MIN_MEMBERS) {
      throw new DrawError(`Нужни са поне ${MIN_MEMBERS} участници за теглене.`);
    }
    group.assignments = drawPairs(group.members.map((m) => m.id));
    group.drawnAt = Date.now();
    group.revealedAt = undefined;
    this.save();
  }

  /** Undo the draw so more people can join, then draw again. */
  resetDraw(group: Group, adminToken: string | undefined) {
    this.requireAdmin(group, adminToken);
    group.assignments = {};
    group.drawnAt = undefined;
    group.revealedAt = undefined;
    this.save();
  }

  reveal(group: Group, adminToken: string | undefined) {
    this.requireAdmin(group, adminToken);
    if (!group.drawnAt) throw new DrawError("Първо направете тегленето.");
    group.revealedAt = Date.now();
    this.save();
  }
}

function hasLikes(likes?: Likes): boolean {
  return Boolean(likes && (likes.hobbies || likes.wishes || likes.dislikes || likes.age));
}

export const DEFAULT_GROUPS_FILE = join(dirname(fileURLToPath(import.meta.url)), "..", "data", "groups.json");
