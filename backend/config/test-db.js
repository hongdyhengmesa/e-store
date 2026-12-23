const { Client } = require('pg');

const config = {
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 5432),
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '1234',
  database: process.env.DB_NAME || 'ecommerce',
};

console.log('Testing PostgreSQL connection with:');
console.log(`Host: ${config.host}`);
console.log(`Port: ${config.port}`);
console.log(`User: ${config.user}`);
console.log(`Database: ${config.database}`);

const client = new Client(config);

client.connect()
  .then(() => {
    console.log('✅ Connected to PostgreSQL database successfully!');
    return client.end();
  })
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('❌ Failed to connect to PostgreSQL:', err.message);
    if (err.code === 'ECONNREFUSED') {
      console.log('\n💡 PostgreSQL might not be running on the configured port.');
    } else if (err.code === '28P01') {
      console.log('\n💡 Wrong username/password.');
    } else if (err.code === '3D000') {
      console.log('\n💡 Database does not exist. Create it first, for example:');
      console.log(`createdb -U ${config.user} ${config.database}`);
    }
    process.exit(1);
  });
