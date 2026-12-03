export type DomainErrorCode =
  | 'NOT_A_PARTICIPANT'
  | 'NOT_MODERATOR'
  | 'NAME_INVALID'
  | 'NAME_TAKEN'
  | 'SESSION_FULL'
  | 'STORY_LIMIT_REACHED'
  | 'STORY_NOT_FOUND'
  | 'STORY_LOCKED'
  | 'INVALID_ORDER'
  | 'ROUND_IN_PROGRESS'
  | 'NO_ACTIVE_ROUND'
  | 'ROUND_REVEALED'
  | 'CARD_NOT_IN_DECK'
  | 'NO_VOTES'
  | 'NOT_A_VOTER'
  | 'ROUND_NOT_REVEALED'
  | 'INVALID_FINAL_VALUE';

export interface DomainError {
  code: DomainErrorCode;
  message: string;
}

export const domainError = (code: DomainErrorCode, message: string): DomainError => ({
  code,
  message,
});
