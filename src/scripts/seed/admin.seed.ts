import { db } from "../../config/db";
import { env } from "../../config/env";
import { userRoleEnum, users } from "../../db/schema";
import { hashPassword } from "../../utils/password";
import { usersRepository } from "../../common/repositories/users.repository";

const seedAdmin=async ()=>{
    const {ADMIN_NAME, ADMIN_EMAIL, ADMIN_MOBILE, ADMIN_PASSWORD}=env;

    if(!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_MOBILE || !ADMIN_PASSWORD){
        throw new Error("Missing admin environment variables. Please configure ADMIN_NAME, ADMIN_EMAIL, ADMIN_MOBILE and ADMIN_PASSWORD.");
    }

    const existingEmail=await usersRepository.findByEmail(ADMIN_EMAIL);

    if(existingEmail){
        if(existingEmail.role !== "ADMIN"){
            throw new Error("The configured admin email already belongs to a non-admin account. Admin was not created.");
        }

        if(existingEmail.mobile!== ADMIN_MOBILE){
            throw new Error("The configured admin email belongs to an admin with a different mobile number. Check your environment variables.");
        }

        console.log("Admin account already exists. No Changes Made.");
        return;
    }

    const existingMobile=await usersRepository.findByMobile(ADMIN_MOBILE);

    if(existingMobile){
        throw new Error("The configured admin mobile number is already registered to another account.");
    }

    const passwordHash=await hashPassword(ADMIN_PASSWORD);
    const now=new Date();

    const [admin]=await db.insert(users).values({
        fullName: ADMIN_NAME,
        email: ADMIN_EMAIL,
        mobile: ADMIN_MOBILE,
        passwordHash,
        role: "ADMIN",
        status:"ACTIVE",
        isActive:true,
        mobileVerifiedAt: now,
        registrationCompletedAt: now,
        termsAcceptedAt: now
    }).returning({
        id: users.id,
        fullName: users.fullName,
        email:users.email,
        role: users.role
    });

    if(!admin){
        throw new Error("Enable to create admin account");
    }

    console.log("Admin account created successfully.");

    console.log({
        id: admin.id,
        name: admin.fullName,
        email: admin.email,
        role: admin.role
    });
};

seedAdmin().catch((error)=>{
    console.error("Admin seeding failed: ", error);
    process.exitCode=1;
})
.finally(async ()=>{
    const {closeDatabase}=await import("../../config/db");
    await closeDatabase();
})
