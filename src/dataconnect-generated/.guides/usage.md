# Basic Usage

Always prioritize using a supported framework over using the generated SDK
directly. Supported frameworks simplify the developer experience and help ensure
best practices are followed.




### React
For each operation, there is a wrapper hook that can be used to call the operation.

Here are all of the hooks that get generated:
```ts
import { useListCourtComments, useCreateCourtComment, useReplyToCourtComment } from '@dataconnect/generated/react';
// The types of these hooks are available in react/index.d.ts

const { data, isPending, isSuccess, isError, error } = useListCourtComments(listCourtCommentsVars);

const { data, isPending, isSuccess, isError, error } = useCreateCourtComment(createCourtCommentVars);

const { data, isPending, isSuccess, isError, error } = useReplyToCourtComment(replyToCourtCommentVars);

```

Here's an example from a different generated SDK:

```ts
import { useListAllMovies } from '@dataconnect/generated/react';

function MyComponent() {
  const { isLoading, data, error } = useListAllMovies();
  if(isLoading) {
    return <div>Loading...</div>
  }
  if(error) {
    return <div> An Error Occurred: {error} </div>
  }
}

// App.tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import MyComponent from './my-component';

function App() {
  const queryClient = new QueryClient();
  return <QueryClientProvider client={queryClient}>
    <MyComponent />
  </QueryClientProvider>
}
```



## Advanced Usage
If a user is not using a supported framework, they can use the generated SDK directly.

Here's an example of how to use it with the first 5 operations:

```js
import { listCourtComments, createCourtComment, replyToCourtComment } from '@dataconnect/generated';


// Operation ListCourtComments:  For variables, look at type ListCourtCommentsVars in ../index.d.ts
const { data } = await ListCourtComments(dataConnect, listCourtCommentsVars);

// Operation CreateCourtComment:  For variables, look at type CreateCourtCommentVars in ../index.d.ts
const { data } = await CreateCourtComment(dataConnect, createCourtCommentVars);

// Operation ReplyToCourtComment:  For variables, look at type ReplyToCourtCommentVars in ../index.d.ts
const { data } = await ReplyToCourtComment(dataConnect, replyToCourtCommentVars);


```