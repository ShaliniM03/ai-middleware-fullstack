
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({ baseUrl: 'http://localhost:8000' }),
  endpoints: (builder) => ({
    prompt: builder.mutation({
      query: ({ prompt, targetLanguage, page=1, pageSize=10 }) => ({
        url: '/api/prompt?page=' + page + '&pageSize=' + pageSize,
        method: 'POST',
        body: { prompt, targetLanguage }
      })
    })
  })
})

export const { usePromptMutation } = api
