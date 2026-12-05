const express=require('express');
const {MongoClient}=require('mongodb');
const {calculate}=require('./estimate');
const path=require('node:path');
const app=express();
const mongo=new MongoClient(process.env.MONGO_URL||'mongodb://127.0.0.1:27017',{serverSelectionTimeoutMS:4000});
const db=mongo.db('house_construction');
app.use(express.json({limit:'16kb'}));
app.use(express.static(path.join(__dirname,'public')));
app.post('/api/estimates',async(req,res)=>{
  let result;
  try {result=calculate(req.body);} catch {return res.status(400).json({error:'Некорректные параметры дома.'});}
  const {area,floors,foundation,walls,roof,options}=req.body;
  try {
    const saved=await db.collection('estimates').insertOne({area,floors,foundation,walls,roof,options,...result,date:new Date()});
    res.status(201).json({number:saved.insertedId.toString()});
  } catch {res.status(503).json({error:'Не удалось сохранить расчёт. Попробуйте позже.'});}
});
app.post('/api/messages',async(req,res)=>{
  const {name,email,message}=req.body||{};
  if (![name,email,message].every(v=>typeof v==='string' && v.trim()) || name.length>100 || email.length>254 || message.length>2000 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return res.status(400).json({error:'Проверьте имя, почту и сообщение.'});
  try {
    await db.collection('messages').insertOne({name:name.trim(),email:email.trim(),message:message.trim(),date:new Date()});
    res.status(201).json({ok:true});
  } catch {res.status(503).json({error:'Сообщение не отправлено. Попробуйте позже.'});}
});
app.listen(process.env.PORT||3000);
