import 'dotenv/config';
import app from './src/app.js';
import config from './src/config/index.js';

app.listen(config.port, () => {
  console.log(`\n🚀 API running → http://localhost:${config.port}`);
  console.log(`   Environment : ${config.nodeEnv}\n`);
});
