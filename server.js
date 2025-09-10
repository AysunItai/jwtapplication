import express from 'express';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import cors from 'cors';
import { fileURLToPath } from 'url';


dotenv.config();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());
app.use(cors());

const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret';

//SIMULATED USER DATABASE

const users = [
    {
        id: 1,
        email: "aysun@example.com",
        password: bcrypt.hashSync("test123" , 10)
    }
];


//create a route for login

app.post ('/login', async (req, res)=>{
    const {email, password} = req.body;
    
    const user = users.find(u => u.email === email);
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({message : "Invalid credentials"});

    //create JWT token 

    const token = jwt.sign({id:user.id, email: user.email}, JWT_SECRET, {expiresIn:"1h"});
    res.json({token})
})

function authenticateToken(req, res, next){
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];
    if(!token) return res.status(401).json({message: "Token missing"});
    jwt.verify(token, JWT_SECRET , (err, decoded)=>{
        if (err) return res.status(403).json({message:"Invalid or expaired token"});
        req.user = decoded;
        next();
    }) 
}

//protected route

app.get("/profile", authenticateToken, (req, res)=>{
    res.json({
        message: "welcome to your profile!",
        user: req.user
    })
})

app.listen(PORT, ()=>console.log('server is running at ', PORT));