const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");

dotenv.config();

const app = express();

/* ---------------- Middleware ---------------- */

app.use(express.json());

app.get("/", (req, res) => {
  res.send("Backend is working 🚀");
});

/* ---------------- MongoDB Connection ---------------- */

mongoose.connect(process.env.MONGO_URI)
.then(()=> console.log("MongoDB Connected"))
.catch((err)=> console.log("DB Error:",err));

/* ---------------- Employee Schema ---------------- */

const employeeSchema = new mongoose.Schema({

  fullName:{
    type:String,
    required:true
  },

  email:{
    type:String,
    required:true,
    unique:true
  },

  phoneNumber:{
    type:String,
    required:true
  },

  department:{
    type:String,
    required:true
  },

  designation:{
    type:String,
    required:true
  },

  salary:{
    type:Number,
    required:true,
    min:0
  },

  dateOfJoining:{
    type:Date,
    required:true
  },

  employmentType:{
    type:String,
    enum:["Full-time","Part-time","Contract"],
    required:true
  },

  status:{
    type:String,
    enum:["Active","Inactive"],
    default:"Active"
  }

},{timestamps:true});

const Employee = mongoose.model("Employee",employeeSchema);

/* ---------------- Create Employee ---------------- */

app.post("/employees", async (req,res)=>{
  try{

    const employee = await Employee.create(req.body);

    res.status(201).json(employee);

  }catch(err){
    res.status(400).json({message:err.message});
  }
});

/* ---------------- Get All Employees ---------------- */

app.get("/employees", async (req,res)=>{
  try{

    const employees = await Employee.find();

    res.status(200).json(employees);

  }catch(err){
    res.status(500).json({message:err.message});
  }
});

/* ---------------- Search Employee ---------------- */

app.get("/employees/search", async (req,res)=>{
  try{

    const {name,department} = req.query;

    const employees = await Employee.find({
      $or:[
        {fullName:{$regex:name || "",$options:"i"}},
        {department:{$regex:department || "",$options:"i"}}
      ]
    });

    res.status(200).json(employees);

  }catch(err){
    res.status(500).json({message:err.message});
  }
});

/* ---------------- Get Employee By ID ---------------- */

app.get("/employees/:id", async (req,res)=>{
  try{

    const employee = await Employee.findById(req.params.id);

    if(!employee)
      return res.status(404).json({message:"Employee not found"});

    res.status(200).json(employee);

  }catch(err){
    res.status(500).json({message:err.message});
  }
});

/* ---------------- Update Employee ---------------- */

app.put("/employees/:id", async (req,res)=>{
  try{

    const employee = await Employee.findByIdAndUpdate(
      req.params.id,
      req.body,
      {new:true, runValidators:true}
    );

    if(!employee)
      return res.status(404).json({message:"Employee not found"});

    res.status(200).json(employee);

  }catch(err){
    res.status(400).json({message:err.message});
  }
});

/* ---------------- Delete Employee ---------------- */

app.delete("/employees/:id", async (req,res)=>{
  try{

    const employee = await Employee.findByIdAndDelete(req.params.id);

    if(!employee)
      return res.status(404).json({message:"Employee not found"});

    res.status(200).json({message:"Employee deleted successfully"});

  }catch(err){
    res.status(500).json({message:err.message});
  }
});

/* ---------------- Server ---------------- */

const PORT = process.env.PORT || 5000;

app.listen(PORT,()=>{
  console.log(`Server running on port ${PORT}`);
});