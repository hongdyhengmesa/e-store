require('dotenv').config();

const common = {
  ...(process.env.DATABASE_URL
    ? { use_env_variable: 'DATABASE_URL' }
    : {
        username: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT || 5432),
      }),
  dialect: process.env.DB_DIALECT || 'postgres',
  timezone: '+07:00',
  seederStorage: 'sequelize',
  seederStorageTableName: 'SequelizeData'
};

module.exports = {
  development: { ...common },

  test: { ...common },

  production: {
    ...common,
    dialectOptions:
      process.env.DB_SSL === 'false'
        ? {}
        : {
            ssl: {
              require: true,
              rejectUnauthorized: process.env.DB_SSL !== 'unverified',
            },
          },
  }
};
