import { ConnectorConfig, DataConnect, QueryRef, QueryPromise, ExecuteQueryOptions, MutationRef, MutationPromise, DataConnectSettings } from 'firebase/data-connect';

export const connectorConfig: ConnectorConfig;
export const dataConnectSettings: DataConnectSettings;

export type TimestampString = string;
export type UUIDString = string;
export type Int64String = string;
export type DateString = string;




export interface Attendee_Key {
  id: UUIDString;
  __typename?: 'Attendee_Key';
}

export interface Ball_Key {
  id: UUIDString;
  __typename?: 'Ball_Key';
}

export interface CourtComment_Key {
  id: UUIDString;
  __typename?: 'CourtComment_Key';
}

export interface CreateCourtCommentData {
  courtComment_insert: CourtComment_Key;
}

export interface CreateCourtCommentVariables {
  courtId: string;
  body: string;
}

export interface ListCourtCommentsData {
  courtComments: ({
    id: UUIDString;
    courtId: string;
    parentId?: UUIDString | null;
    body: string;
    createdAt: TimestampString;
  } & CourtComment_Key)[];
}

export interface ListCourtCommentsVariables {
  courtId: string;
}

export interface Message_Key {
  id: UUIDString;
  __typename?: 'Message_Key';
}

export interface Rating_Key {
  id: UUIDString;
  __typename?: 'Rating_Key';
}

export interface ReplyToCourtCommentData {
  courtComment_insert: CourtComment_Key;
}

export interface ReplyToCourtCommentVariables {
  courtId: string;
  parentId: UUIDString;
  body: string;
}

export interface User_Key {
  id: UUIDString;
  __typename?: 'User_Key';
}

interface ListCourtCommentsRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: ListCourtCommentsVariables): QueryRef<ListCourtCommentsData, ListCourtCommentsVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: ListCourtCommentsVariables): QueryRef<ListCourtCommentsData, ListCourtCommentsVariables>;
  operationName: string;
}
export const listCourtCommentsRef: ListCourtCommentsRef;

export function listCourtComments(vars: ListCourtCommentsVariables, options?: ExecuteQueryOptions): QueryPromise<ListCourtCommentsData, ListCourtCommentsVariables>;
export function listCourtComments(dc: DataConnect, vars: ListCourtCommentsVariables, options?: ExecuteQueryOptions): QueryPromise<ListCourtCommentsData, ListCourtCommentsVariables>;

interface CreateCourtCommentRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateCourtCommentVariables): MutationRef<CreateCourtCommentData, CreateCourtCommentVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateCourtCommentVariables): MutationRef<CreateCourtCommentData, CreateCourtCommentVariables>;
  operationName: string;
}
export const createCourtCommentRef: CreateCourtCommentRef;

export function createCourtComment(vars: CreateCourtCommentVariables): MutationPromise<CreateCourtCommentData, CreateCourtCommentVariables>;
export function createCourtComment(dc: DataConnect, vars: CreateCourtCommentVariables): MutationPromise<CreateCourtCommentData, CreateCourtCommentVariables>;

interface ReplyToCourtCommentRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: ReplyToCourtCommentVariables): MutationRef<ReplyToCourtCommentData, ReplyToCourtCommentVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: ReplyToCourtCommentVariables): MutationRef<ReplyToCourtCommentData, ReplyToCourtCommentVariables>;
  operationName: string;
}
export const replyToCourtCommentRef: ReplyToCourtCommentRef;

export function replyToCourtComment(vars: ReplyToCourtCommentVariables): MutationPromise<ReplyToCourtCommentData, ReplyToCourtCommentVariables>;
export function replyToCourtComment(dc: DataConnect, vars: ReplyToCourtCommentVariables): MutationPromise<ReplyToCourtCommentData, ReplyToCourtCommentVariables>;

