import 'dotenv/config';
import app from './src/app.js';

const port = 4000;

app.get('/', (req, res)=>{
    res.send('App is working..');
});

app.listen(port, ()=>{
    console.log(`App is listening at port: http://localhost:${port}`);
});