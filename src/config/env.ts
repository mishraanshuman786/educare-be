import {z} from "zod";

const envSchema=z.object({
    NODE_ENV:z.enum(["development","production","test"]).default("development"),
    PORT: z.coerce.number().default(5000),
    DATABASE_URL:z.string().default("postgres://postgres:postgres@localhost:5432/educare_dev"),
    FRONTEND_URL:z.string().default("http://localhost:3000")
});

const parsed=envSchema.safeParse(process.env);

if(!parsed.success){
    console.error("Invalid Environment variables:");
    console.error(parsed.error.issues.map((i) => `- ${i.path.join(".")}: ${i.message}`).join("\n"));
  process.exit(1);
}

export const env=parsed.data;