/** A project exhibited at Puerta 18, unlocked by scanning its QR code. */
export interface Stand {
  id: string
  /** Unique code embedded in the stand's QR URL. */
  hashToken: string
  name: string
  zone: string
  creators: string[]
  technologies: string[]
  /** A fun fact or technical challenge the team solved. */
  plotTwist: string
  imageUrl: string
  /** Hex color used to accent this stand's card. */
  themeColor: string
}

/** Outcome of trying to unlock a stand from a scanned token. */
export interface UnlockResult {
  success: boolean
  stand: Stand | null
  isAlreadyUnlocked: boolean
  message: string
}

/** History state handed to the album view after a scan attempt. */
export interface AlbumLocationState {
  unlockResult: UnlockResult
}

/** Outcome of asking the server to register a prize hand-out (POST /api/redeem). */
export type RedeemOutcome =
  | { kind: 'authorized'; message: string }
  | { kind: 'already_redeemed'; message: string; redeemedAt: string | null }
  /** The scanned code is not a visitor passport (wrong QR, garbage). */
  | { kind: 'invalid'; message: string }
  /** Network down, timeout or server failure: nothing was decided, retry. */
  | { kind: 'error'; message: string }
