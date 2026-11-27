import { Router } from "express";
import { db } from "../config/db";
import { sql } from "drizzle-orm";

export const router=Router();

router.get("/",(_req,res)=>{
     res.json({success:true,message:"Educare API is running....."});
});

router.get("/health",async (_req,res)=>{

    await db.execute(sql`select 1`);
    res.json({success:true,database:"Connected....."});

})