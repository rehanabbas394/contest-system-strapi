export enum UserRole {
  ADMIN = 'ADMIN',
  VIP = 'VIP',
  USER = 'USER',  // NORMAL USER
}

export enum ParticipantStatus {
  IN_PROGRESS = 'IN_PROGRESS',
  SUBMITTED = 'SUBMITTED',
}

export enum ContestType {
  NORMAL = 'NORMAL',
  VIP = 'VIP',
}

export enum ContestStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  COMPLETED = 'COMPLETED',
}

export enum QuestionType {
  SINGLE_SELECT = 'SINGLE_SELECT',
  MULTI_SELECT = 'MULTI_SELECT',
  TRUE_FALSE = 'TRUE_FALSE',
}
