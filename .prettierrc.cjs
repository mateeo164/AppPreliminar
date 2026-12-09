const ionic = require('@ionic/prettier-config');

module.exports = {
  ...ionic,
  overrides: [
    ...ionic.overrides,
    {
      files: 'src/app/**/*.html',
      options: { parser: 'angular' },
    },
  ],
};
