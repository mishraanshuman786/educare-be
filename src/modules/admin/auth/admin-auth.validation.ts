import {z} from "zod";
export const adminLoginSchema=z.object({
    email:z.string().trim().email("Enter a valid email address").transform((value)=>value.toLowerCase()),
    password: z.string().trim().min(1,"Password is required.")
});

export type AdminLoginInput=z.infer<typeof adminLoginSchema>;
