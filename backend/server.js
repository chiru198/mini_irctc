const  express=require('express');
const cors=require('cors');
const dotenv=require('dotenv');
dotenv.config();


const app=express();

app.use(express.json());
app.use(cors());
const authRoutes=require('./routes/authRoutes');
const trainRoutes=require('./routes/trainRoutes');
const bookingRoutes=require('./routes/bookingRoutes');
// const searchRoutes=require('./routes/searchRoutes');

app.use('/api/auth',authRoutes);
app.use('/api/trains',trainRoutes);
app.use('/api/bookings',bookingRoutes);
// app.use('/api/search',searchRoutes);

const PORT=process.env.PORT ;
app.listen(PORT , ()=>{
    console.log(`server is running on port : ${PORT}`);
});

