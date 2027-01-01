import "dotenv/config";
import { readFile } from "node:fs/promises";
import path from "node:path";
import mysql from "mysql2/promise";
import { DeleteObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

const region = process.env.AWS_REGION;
const bucket = process.env.RESUME_S3_BUCKET;
if (!region || !bucket) throw new Error("AWS_REGION and RESUME_S3_BUCKET are required");
const database = process.env.DB_NAME ?? "first_job";
const connection = await mysql.createConnection({
  host: process.env.DB_HOST ?? "127.0.0.1",
  port: Number(process.env.DB_PORT ?? 3306),
  user: process.env.DB_USER ?? "root",
  password: process.env.DB_PASSWORD ?? "",
  database,
});
const client = new S3Client({ region });
const localDirectory = path.resolve(process.env.UPLOAD_DIR ?? "uploads", "resumes");
let migrated = 0;

try {
  const [rows] = await connection.execute(
    "SELECT user_id, resume_storage_key FROM candidate_profiles WHERE resume_storage_key LIKE 'resumes/%'",
  );
  for (const row of rows) {
    const key = row.resume_storage_key;
    const [directory, filename, ...extra] = key.split("/");
    if (directory !== "resumes" || !filename || extra.length || path.basename(filename) !== filename) {
      throw new Error(`Unsafe resume key for user id ${row.user_id}`);
    }
    const contents = await readFile(path.join(localDirectory, filename));
    if (!contents.subarray(0, 5).equals(Buffer.from("%PDF-"))) throw new Error(`Invalid PDF for user id ${row.user_id}`);
    await client.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: contents, ContentType: "application/pdf", ServerSideEncryption: "AES256" }));
    try {
      await connection.execute("UPDATE candidate_profiles SET resume_storage_key = ? WHERE user_id = ? AND resume_storage_key = ?", [`s3://${key}`, row.user_id, key]);
    } catch (error) {
      await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
      throw error;
    }
    migrated += 1;
  }
} finally {
  await connection.end();
  client.destroy();
}
process.stdout.write(`Migrated ${migrated} resume file(s) to private S3 storage.\n`);
