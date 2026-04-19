const mongoose=require('mongoose');
const{type}=require('os');
const{start}=require('repl');


const registerSchema=new mongoose.Schema({
    username:{
        type:String,
    },
    email:{
    type:String,
    },

    number:{
    type:Number,
},
password:{
    type:String,
},
resetPasswordToken: String,
    resetPasswordExpires: Date,
})

module.exports=mongoose.model('User',registerSchema);