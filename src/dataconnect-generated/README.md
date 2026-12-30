# Generated TypeScript README
This README will guide you through the process of using the generated JavaScript SDK package for the connector `meetball`. It will also provide examples on how to use your generated SDK to call your Data Connect queries and mutations.

**If you're looking for the `React README`, you can find it at [`dataconnect-generated/react/README.md`](./react/README.md)**

***NOTE:** This README is generated alongside the generated SDK. If you make changes to this file, they will be overwritten when the SDK is regenerated.*

# Table of Contents
- [**Overview**](#generated-javascript-readme)
- [**Accessing the connector**](#accessing-the-connector)
  - [*Connecting to the local Emulator*](#connecting-to-the-local-emulator)
- [**Queries**](#queries)
  - [*ListCourtComments*](#listcourtcomments)
- [**Mutations**](#mutations)
  - [*CreateCourtComment*](#createcourtcomment)
  - [*ReplyToCourtComment*](#replytocourtcomment)

# Accessing the connector
A connector is a collection of Queries and Mutations. One SDK is generated for each connector - this SDK is generated for the connector `meetball`. You can find more information about connectors in the [Data Connect documentation](https://firebase.google.com/docs/data-connect#how-does).

You can use this generated SDK by importing from the package `@dataconnect/generated` as shown below. Both CommonJS and ESM imports are supported.

You can also follow the instructions from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#set-client).

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig } from '@dataconnect/generated';

const dataConnect = getDataConnect(connectorConfig);
```

## Connecting to the local Emulator
By default, the connector will connect to the production service.

To connect to the emulator, you can use the following code.
You can also follow the emulator instructions from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#instrument-clients).

```typescript
import { connectDataConnectEmulator, getDataConnect } from 'firebase/data-connect';
import { connectorConfig } from '@dataconnect/generated';

const dataConnect = getDataConnect(connectorConfig);
connectDataConnectEmulator(dataConnect, 'localhost', 9399);
```

After it's initialized, you can call your Data Connect [queries](#queries) and [mutations](#mutations) from your generated SDK.

# Queries

There are two ways to execute a Data Connect Query using the generated Web SDK:
- Using a Query Reference function, which returns a `QueryRef`
  - The `QueryRef` can be used as an argument to `executeQuery()`, which will execute the Query and return a `QueryPromise`
- Using an action shortcut function, which returns a `QueryPromise`
  - Calling the action shortcut function will execute the Query and return a `QueryPromise`

The following is true for both the action shortcut function and the `QueryRef` function:
- The `QueryPromise` returned will resolve to the result of the Query once it has finished executing
- If the Query accepts arguments, both the action shortcut function and the `QueryRef` function accept a single argument: an object that contains all the required variables (and the optional variables) for the Query
- Both functions can be called with or without passing in a `DataConnect` instance as an argument. If no `DataConnect` argument is passed in, then the generated SDK will call `getDataConnect(connectorConfig)` behind the scenes for you.

Below are examples of how to use the `meetball` connector's generated functions to execute each query. You can also follow the examples from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#using-queries).

## ListCourtComments
You can execute the `ListCourtComments` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
listCourtComments(vars: ListCourtCommentsVariables, options?: ExecuteQueryOptions): QueryPromise<ListCourtCommentsData, ListCourtCommentsVariables>;

interface ListCourtCommentsRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: ListCourtCommentsVariables): QueryRef<ListCourtCommentsData, ListCourtCommentsVariables>;
}
export const listCourtCommentsRef: ListCourtCommentsRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listCourtComments(dc: DataConnect, vars: ListCourtCommentsVariables, options?: ExecuteQueryOptions): QueryPromise<ListCourtCommentsData, ListCourtCommentsVariables>;

interface ListCourtCommentsRef {
  ...
  (dc: DataConnect, vars: ListCourtCommentsVariables): QueryRef<ListCourtCommentsData, ListCourtCommentsVariables>;
}
export const listCourtCommentsRef: ListCourtCommentsRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listCourtCommentsRef:
```typescript
const name = listCourtCommentsRef.operationName;
console.log(name);
```

### Variables
The `ListCourtComments` query requires an argument of type `ListCourtCommentsVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface ListCourtCommentsVariables {
  courtId: string;
}
```
### Return Type
Recall that executing the `ListCourtComments` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ListCourtCommentsData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface ListCourtCommentsData {
  courtComments: ({
    id: UUIDString;
    courtId: string;
    parentId?: UUIDString | null;
    body: string;
    createdAt: TimestampString;
  } & CourtComment_Key)[];
}
```
### Using `ListCourtComments`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, listCourtComments, ListCourtCommentsVariables } from '@dataconnect/generated';

// The `ListCourtComments` query requires an argument of type `ListCourtCommentsVariables`:
const listCourtCommentsVars: ListCourtCommentsVariables = {
  courtId: ..., 
};

// Call the `listCourtComments()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listCourtComments(listCourtCommentsVars);
// Variables can be defined inline as well.
const { data } = await listCourtComments({ courtId: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await listCourtComments(dataConnect, listCourtCommentsVars);

console.log(data.courtComments);

// Or, you can use the `Promise` API.
listCourtComments(listCourtCommentsVars).then((response) => {
  const data = response.data;
  console.log(data.courtComments);
});
```

### Using `ListCourtComments`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, listCourtCommentsRef, ListCourtCommentsVariables } from '@dataconnect/generated';

// The `ListCourtComments` query requires an argument of type `ListCourtCommentsVariables`:
const listCourtCommentsVars: ListCourtCommentsVariables = {
  courtId: ..., 
};

// Call the `listCourtCommentsRef()` function to get a reference to the query.
const ref = listCourtCommentsRef(listCourtCommentsVars);
// Variables can be defined inline as well.
const ref = listCourtCommentsRef({ courtId: ..., });

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = listCourtCommentsRef(dataConnect, listCourtCommentsVars);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.courtComments);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.courtComments);
});
```

# Mutations

There are two ways to execute a Data Connect Mutation using the generated Web SDK:
- Using a Mutation Reference function, which returns a `MutationRef`
  - The `MutationRef` can be used as an argument to `executeMutation()`, which will execute the Mutation and return a `MutationPromise`
- Using an action shortcut function, which returns a `MutationPromise`
  - Calling the action shortcut function will execute the Mutation and return a `MutationPromise`

The following is true for both the action shortcut function and the `MutationRef` function:
- The `MutationPromise` returned will resolve to the result of the Mutation once it has finished executing
- If the Mutation accepts arguments, both the action shortcut function and the `MutationRef` function accept a single argument: an object that contains all the required variables (and the optional variables) for the Mutation
- Both functions can be called with or without passing in a `DataConnect` instance as an argument. If no `DataConnect` argument is passed in, then the generated SDK will call `getDataConnect(connectorConfig)` behind the scenes for you.

Below are examples of how to use the `meetball` connector's generated functions to execute each mutation. You can also follow the examples from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#using-mutations).

## CreateCourtComment
You can execute the `CreateCourtComment` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
createCourtComment(vars: CreateCourtCommentVariables): MutationPromise<CreateCourtCommentData, CreateCourtCommentVariables>;

interface CreateCourtCommentRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateCourtCommentVariables): MutationRef<CreateCourtCommentData, CreateCourtCommentVariables>;
}
export const createCourtCommentRef: CreateCourtCommentRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
createCourtComment(dc: DataConnect, vars: CreateCourtCommentVariables): MutationPromise<CreateCourtCommentData, CreateCourtCommentVariables>;

interface CreateCourtCommentRef {
  ...
  (dc: DataConnect, vars: CreateCourtCommentVariables): MutationRef<CreateCourtCommentData, CreateCourtCommentVariables>;
}
export const createCourtCommentRef: CreateCourtCommentRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the createCourtCommentRef:
```typescript
const name = createCourtCommentRef.operationName;
console.log(name);
```

### Variables
The `CreateCourtComment` mutation requires an argument of type `CreateCourtCommentVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface CreateCourtCommentVariables {
  courtId: string;
  body: string;
}
```
### Return Type
Recall that executing the `CreateCourtComment` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `CreateCourtCommentData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface CreateCourtCommentData {
  courtComment_insert: CourtComment_Key;
}
```
### Using `CreateCourtComment`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, createCourtComment, CreateCourtCommentVariables } from '@dataconnect/generated';

// The `CreateCourtComment` mutation requires an argument of type `CreateCourtCommentVariables`:
const createCourtCommentVars: CreateCourtCommentVariables = {
  courtId: ..., 
  body: ..., 
};

// Call the `createCourtComment()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await createCourtComment(createCourtCommentVars);
// Variables can be defined inline as well.
const { data } = await createCourtComment({ courtId: ..., body: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await createCourtComment(dataConnect, createCourtCommentVars);

console.log(data.courtComment_insert);

// Or, you can use the `Promise` API.
createCourtComment(createCourtCommentVars).then((response) => {
  const data = response.data;
  console.log(data.courtComment_insert);
});
```

### Using `CreateCourtComment`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, createCourtCommentRef, CreateCourtCommentVariables } from '@dataconnect/generated';

// The `CreateCourtComment` mutation requires an argument of type `CreateCourtCommentVariables`:
const createCourtCommentVars: CreateCourtCommentVariables = {
  courtId: ..., 
  body: ..., 
};

// Call the `createCourtCommentRef()` function to get a reference to the mutation.
const ref = createCourtCommentRef(createCourtCommentVars);
// Variables can be defined inline as well.
const ref = createCourtCommentRef({ courtId: ..., body: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = createCourtCommentRef(dataConnect, createCourtCommentVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.courtComment_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.courtComment_insert);
});
```

## ReplyToCourtComment
You can execute the `ReplyToCourtComment` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
replyToCourtComment(vars: ReplyToCourtCommentVariables): MutationPromise<ReplyToCourtCommentData, ReplyToCourtCommentVariables>;

interface ReplyToCourtCommentRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: ReplyToCourtCommentVariables): MutationRef<ReplyToCourtCommentData, ReplyToCourtCommentVariables>;
}
export const replyToCourtCommentRef: ReplyToCourtCommentRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
replyToCourtComment(dc: DataConnect, vars: ReplyToCourtCommentVariables): MutationPromise<ReplyToCourtCommentData, ReplyToCourtCommentVariables>;

interface ReplyToCourtCommentRef {
  ...
  (dc: DataConnect, vars: ReplyToCourtCommentVariables): MutationRef<ReplyToCourtCommentData, ReplyToCourtCommentVariables>;
}
export const replyToCourtCommentRef: ReplyToCourtCommentRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the replyToCourtCommentRef:
```typescript
const name = replyToCourtCommentRef.operationName;
console.log(name);
```

### Variables
The `ReplyToCourtComment` mutation requires an argument of type `ReplyToCourtCommentVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface ReplyToCourtCommentVariables {
  courtId: string;
  parentId: UUIDString;
  body: string;
}
```
### Return Type
Recall that executing the `ReplyToCourtComment` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ReplyToCourtCommentData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface ReplyToCourtCommentData {
  courtComment_insert: CourtComment_Key;
}
```
### Using `ReplyToCourtComment`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, replyToCourtComment, ReplyToCourtCommentVariables } from '@dataconnect/generated';

// The `ReplyToCourtComment` mutation requires an argument of type `ReplyToCourtCommentVariables`:
const replyToCourtCommentVars: ReplyToCourtCommentVariables = {
  courtId: ..., 
  parentId: ..., 
  body: ..., 
};

// Call the `replyToCourtComment()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await replyToCourtComment(replyToCourtCommentVars);
// Variables can be defined inline as well.
const { data } = await replyToCourtComment({ courtId: ..., parentId: ..., body: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await replyToCourtComment(dataConnect, replyToCourtCommentVars);

console.log(data.courtComment_insert);

// Or, you can use the `Promise` API.
replyToCourtComment(replyToCourtCommentVars).then((response) => {
  const data = response.data;
  console.log(data.courtComment_insert);
});
```

### Using `ReplyToCourtComment`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, replyToCourtCommentRef, ReplyToCourtCommentVariables } from '@dataconnect/generated';

// The `ReplyToCourtComment` mutation requires an argument of type `ReplyToCourtCommentVariables`:
const replyToCourtCommentVars: ReplyToCourtCommentVariables = {
  courtId: ..., 
  parentId: ..., 
  body: ..., 
};

// Call the `replyToCourtCommentRef()` function to get a reference to the mutation.
const ref = replyToCourtCommentRef(replyToCourtCommentVars);
// Variables can be defined inline as well.
const ref = replyToCourtCommentRef({ courtId: ..., parentId: ..., body: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = replyToCourtCommentRef(dataConnect, replyToCourtCommentVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.courtComment_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.courtComment_insert);
});
```

