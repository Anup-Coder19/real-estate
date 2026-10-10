import app from './src/app.js';
import { envConfig } from './src/config/env.config.js';

const port = envConfig.PORT;

app.get('/', (req, res)=>{
    res.send('App is working..');
});

app.listen(port, ()=>{
    console.log(`App is listening at port: http://localhost:${port}`);
});