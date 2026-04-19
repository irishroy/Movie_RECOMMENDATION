const mongoose=require('mongoose');
const connectDB=(uri)=>{
    return mongoose.connect(uri, {
        useNewUrlparser:true,
        useUnifiedTopology:true,

    });
};
module.exports=connectDB;