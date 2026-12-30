import { ListCourtCommentsData, ListCourtCommentsVariables, CreateCourtCommentData, CreateCourtCommentVariables, ReplyToCourtCommentData, ReplyToCourtCommentVariables } from '../';
import { UseDataConnectQueryResult, useDataConnectQueryOptions, UseDataConnectMutationResult, useDataConnectMutationOptions} from '@tanstack-query-firebase/react/data-connect';
import { UseQueryResult, UseMutationResult} from '@tanstack/react-query';
import { DataConnect } from 'firebase/data-connect';
import { FirebaseError } from 'firebase/app';


export function useListCourtComments(vars: ListCourtCommentsVariables, options?: useDataConnectQueryOptions<ListCourtCommentsData>): UseDataConnectQueryResult<ListCourtCommentsData, ListCourtCommentsVariables>;
export function useListCourtComments(dc: DataConnect, vars: ListCourtCommentsVariables, options?: useDataConnectQueryOptions<ListCourtCommentsData>): UseDataConnectQueryResult<ListCourtCommentsData, ListCourtCommentsVariables>;

export function useCreateCourtComment(options?: useDataConnectMutationOptions<CreateCourtCommentData, FirebaseError, CreateCourtCommentVariables>): UseDataConnectMutationResult<CreateCourtCommentData, CreateCourtCommentVariables>;
export function useCreateCourtComment(dc: DataConnect, options?: useDataConnectMutationOptions<CreateCourtCommentData, FirebaseError, CreateCourtCommentVariables>): UseDataConnectMutationResult<CreateCourtCommentData, CreateCourtCommentVariables>;

export function useReplyToCourtComment(options?: useDataConnectMutationOptions<ReplyToCourtCommentData, FirebaseError, ReplyToCourtCommentVariables>): UseDataConnectMutationResult<ReplyToCourtCommentData, ReplyToCourtCommentVariables>;
export function useReplyToCourtComment(dc: DataConnect, options?: useDataConnectMutationOptions<ReplyToCourtCommentData, FirebaseError, ReplyToCourtCommentVariables>): UseDataConnectMutationResult<ReplyToCourtCommentData, ReplyToCourtCommentVariables>;
