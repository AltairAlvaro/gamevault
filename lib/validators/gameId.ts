// ============================================================================
// GAME VALIDATION TYPES
// Each game uses a specific ID format for top-up
// ============================================================================

/**
 * Validation modes:
 * - "numeric"      : Standard numeric User ID (most games: ML, FF, PUBG, etc.)
 * - "username-tag" : username#TAG format (Valorant: e.g. "PlayerName#1234")
 * - "username"     : Plain username (some games)
 * - "none"         : No ID needed (vouchers, pulsa)
 */
export type ValidationMode = "numeric" | "username-tag" | "username" | "none";

export interface GameValidationConfig {
  mode: ValidationMode;
  requiresServerId?: boolean;
  idLabel?: string;      // Label for the input field
  idPlaceholder?: string;
  serverIdLabel?: string;
  serverIdPlaceholder?: string;
}

// Per-game validation configuration
const GAME_CONFIGS: Record<string, GameValidationConfig> = {
  // Games with numeric ID + Server ID
  "mobile-legends": {
    mode: "numeric",
    requiresServerId: true,
    idLabel: "User ID",
    idPlaceholder: "Contoh: 123456789",
    serverIdLabel: "Zone ID",
    serverIdPlaceholder: "Contoh: 1234",
  },
  "honor-of-kings": {
    mode: "numeric",
    requiresServerId: true,
    idLabel: "User ID",
    idPlaceholder: "Contoh: 123456789",
    serverIdLabel: "Server ID",
    serverIdPlaceholder: "Contoh: 1234",
  },
  // Games with username#TAG format
  "valorant": {
    mode: "username-tag",
    idLabel: "Riot ID",
    idPlaceholder: "Contoh: PlayerName#1234",
  },
  // Games with plain username
  "pubg-mobile": {
    mode: "numeric",
    idLabel: "Player ID",
    idPlaceholder: "Masukkan Player ID",
  },
  // Pulsa & Dana - no ID needed
  "telkomsel": { mode: "none" },
  "xl-axis": { mode: "none" },
  "indosat": { mode: "none" },
  "tri": { mode: "none" },
  "smartfren": { mode: "none" },
  // Vouchers - no ID needed
  "steam-wallet": { mode: "none" },
  "google-play": { mode: "none" },
  "roblox": { mode: "none" },
  "hago": { mode: "none" },
  "hiya": { mode: "none" },
};

// Default config for games not listed (numeric ID)
const DEFAULT_CONFIG: GameValidationConfig = {
  mode: "numeric",
  idLabel: "User ID / Game ID",
  idPlaceholder: "Masukkan User ID",
};

export function getGameConfig(gameSlug: string): GameValidationConfig {
  return GAME_CONFIGS[gameSlug] ?? DEFAULT_CONFIG;
}

// Mock username pools
const MOCK_USERNAMES_NUMERIC: Record<string, string> = {
  "0": "DragonSlayer", "1": "NightRaider", "2": "StarForge",
  "3": "IronWolf", "4": "SkyBreaker", "5": "VoidHunter",
  "6": "CrimsonAce", "7": "ThunderKing", "8": "SilverArrow", "9": "PhantomX",
};

export interface ValidationResult {
  valid: boolean;
  username?: string;
  error?: string;
}

// ============================================================================
// VALIDATORS PER MODE
// ============================================================================

function validateNumeric(gameId: string, serverId: string | null, config: GameValidationConfig): ValidationResult | null {
  // Returns null if validation passes (proceed to mock), ValidationResult if error
  if (!gameId || gameId.trim().length === 0) {
    return { valid: false, error: `${config.idLabel ?? "Game ID"} tidak boleh kosong` };
  }
  if (!/^\d+$/.test(gameId.trim())) {
    return { valid: false, error: `${config.idLabel ?? "Game ID"} harus berupa angka` };
  }
  if (gameId.trim().length < 5) {
    return { valid: false, error: `${config.idLabel ?? "Game ID"} minimal 5 digit` };
  }
  if (gameId.trim().length > 20) {
    return { valid: false, error: `${config.idLabel ?? "Game ID"} maksimal 20 digit` };
  }
  if (config.requiresServerId) {
    if (!serverId || serverId.trim().length === 0) {
      return { valid: false, error: `${config.serverIdLabel ?? "Server ID"} wajib diisi` };
    }
    if (!/^\d+$/.test(serverId.trim())) {
      return { valid: false, error: `${config.serverIdLabel ?? "Server ID"} harus berupa angka` };
    }
  }
  return null;
}

function validateUsernameTag(gameId: string): ValidationResult | null {
  // Format: username#TAG — e.g. "PlayerName#1234"
  if (!gameId || gameId.trim().length === 0) {
    return { valid: false, error: "Riot ID tidak boleh kosong" };
  }
  const trimmed = gameId.trim();
  if (!trimmed.includes("#")) {
    return { valid: false, error: "Format Riot ID: NamaAkun#TAG (contoh: PlayerName#1234)" };
  }
  const [username, tag] = trimmed.split("#");
  if (!username || username.length < 3) {
    return { valid: false, error: "Nama akun minimal 3 karakter" };
  }
  if (!tag || tag.length < 2) {
    return { valid: false, error: "TAG minimal 2 karakter setelah #" };
  }
  return null; // valid
}

function validateUsername(gameId: string): ValidationResult | null {
  if (!gameId || gameId.trim().length === 0) {
    return { valid: false, error: "Username tidak boleh kosong" };
  }
  if (gameId.trim().length < 3) {
    return { valid: false, error: "Username minimal 3 karakter" };
  }
  return null;
}

// ============================================================================
// MAIN VALIDATOR
// ============================================================================

/**
 * Validates a game user identifier.
 *
 * Phase 1 (current): format validation + 800ms mock delay.
 * Phase 2 (future): replace mock block with real API call per game.
 * Function signature remains unchanged between phases.
 *
 * @param gameId   The user identifier (numeric ID, username#tag, or username)
 * @param serverId Server/Zone ID (required for some games, null otherwise)
 * @param gameSlug The game's slug (e.g. "valorant", "mobile-legends")
 */
export async function validateGameId(
  gameId: string,
  serverId: string | null,
  gameSlug: string
): Promise<ValidationResult> {
  const config = getGameConfig(gameSlug);

  // No validation needed for pulsa/voucher
  if (config.mode === "none") {
    return { valid: true, username: "—" };
  }

  // Run format validation
  let formatError: ValidationResult | null = null;
  if (config.mode === "numeric") {
    formatError = validateNumeric(gameId, serverId, config);
  } else if (config.mode === "username-tag") {
    formatError = validateUsernameTag(gameId);
  } else if (config.mode === "username") {
    formatError = validateUsername(gameId);
  }

  if (formatError) return formatError;

  // Phase 1: Mock API call (replace this block in Phase 2 with real API per game)
  await new Promise((resolve) => setTimeout(resolve, 800));

  // Generate mock username based on input
  let username: string;
  if (config.mode === "username-tag") {
    // For username#tag, return the username part as confirmation
    username = gameId.trim().split("#")[0];
  } else if (config.mode === "numeric") {
    const lastDigit = gameId.trim().slice(-1);
    username = MOCK_USERNAMES_NUMERIC[lastDigit] ?? "Player" + gameId.slice(-4);
  } else {
    username = gameId.trim();
  }

  return { valid: true, username };
}
