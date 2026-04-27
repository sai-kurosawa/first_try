const path = require('path');

module.exports = (options) => {
  return {
    ...options,
    entry: {
      main: './src/main.ts',
      'batch-runner': './src/batch-runner.ts',
    },
    output: {
      ...options.output,
      filename: '[name].js',
      path: path.resolve(__dirname, 'dist'),
    },
  };
};
