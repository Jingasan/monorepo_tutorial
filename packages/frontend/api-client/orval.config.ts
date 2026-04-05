import { defineConfig } from 'orval';

export default defineConfig({
  'employee-management': {
    input: '../../isomorphic/openapi/openapi.yaml',
    output: {
      mode: 'single',
      target: './src/client.ts',
      client: 'react-query',
      override: {
        mutator: {
          path: './src/axios-instance.ts',
          name: 'customInstance',
        },
        query: {
          useQuery: true,
          useMutation: true,
        },
      },
    },
  },
});
