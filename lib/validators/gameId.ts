// Games that require a Server/Zone ID in addition to User ID
const GAMES_REQUIRING_SERVER_ID = new Set([
  "mobile-legends",
  "arena-of-valor",
  "honor-of-kings",
]);

// Mock usernames keyed by last digit of game ID for deterministic results
const MOCK_USERNAMES: Record<string, string> = {
  "0": "DragonSlayer",
  "1": "NightRaider",
  "2": "StarForge",
  "3": "IronWolf",
  "4": "SkyBreaker",
  "5": "VoidHunter",
  "6": "CrimsonAce",
  "7": "ThunderKing",
  "8": "SilverArrow",
  "9": "PhantomX",
};

export interface ValidationResult {
  valid: boolean;
  username?: string;
  error?: string;
}

/**
 * Validates a game user ID.
 * Phase 1 (current): format validation + 800ms mock delay + mock username.
 * Phase 2 (future): replace the mock block below with a real API call.
 * The function signature and ValidationResult interface remain unchanged.
 */
export async function validateGameId(
  gameId: string,
  serverId: string | null,
  gameSlug: string
): Promise<ValidationResult> {
  if (!gameId || gameId.trim().length === 0) {
    return { valid: false, error: "Game ID tidak boleh kosong" };
  }

  if (!/^\d+$/.test(gameId.trim())) {
    return { valid: false, error: "Game ID harus berupa angka" };
  }

  if (gameId.trim().length < 5) {
    return { valid: false, error: "Game ID minimal 5 digit" };
  }

  if (gameId.trim().length > 20) {
    return { valid: false, error: "Game ID maksimal 20 digit" };
  }

  if (GAMES_REQUIRING_SERVER_ID.has(gameSlug)) {
    if (!serverId || serverId.trim().length === 0) {
      return { valid: false, error: "Server ID wajib diisi untuk game ini" };
    }
    if (!/^\d+$/.test(serverId.trim())) {
      return { valid: false, error: "Server ID harus berupa angka" };
    }
  }

  // Phase 1: Mock API call (replace this block in Phase 2)
  await new Promise((resolve) => setTimeout(resolve, 800));

  const lastDigit = gameId.trim().slice(-1);
  const username = MOCK_USERNAMES[lastDigit] ?? "Player" + gameId.slice(-4);

  return { valid: true, username };
}
