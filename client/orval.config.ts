import { defineConfig } from 'orval';

export default defineConfig({
  'trial-master': {
    output: {
      mode: 'tags-split',
      target: 'src/api/generated',
      schemas: 'src/api/model',
      client: 'react-query',
      prettier: true,
      override: {
        mutator: {
          path: './src/lib/axios.ts',
          name: 'customInstance',
        },
      },
    },
    input: {
      target: 'http://localhost:3001/api-json',
    },
  },
});
