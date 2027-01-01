import { randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { AppError } from "../../utils/app.error.js";

const getProvider = () => process.env.RESUME_STORAGE_PROVIDER ?? (process.env.NODE_ENV === "production" ? "s3" : "local");
const getLocalDirectory = () => path.resolve(process.env.UPLOAD_DIR ?? "uploads", "resumes");
let s3Client: S3Client | null = null;
const s3 = () => {
  const region = process.env.AWS_REGION;
  const bucket = process.env.RESUME_S3_BUCKET;
  if (!region || !bucket) throw new AppError("Private resume object storage is not configured", 503);
  s3Client ??= new S3Client({ region });
  return { client: s3Client, bucket };
};

const validatePdf = (contents: Buffer) => {
  if (!contents.subarray(0, 5).equals(Buffer.from("%PDF-"))) {
    throw new AppError("Resume is not a valid PDF", 415);
  }
};

export const saveResumeObject = async (contents: Buffer) => {
  validatePdf(contents);
  const filename = `${randomUUID()}.pdf`;
  const key = `resumes/${filename}`;
  if (getProvider() === "s3") {
    const { client, bucket } = s3();
    await client.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: contents, ContentType: "application/pdf", ServerSideEncryption: "AES256" }));
    return `s3://${key}`;
  }
  if (getProvider() !== "local") throw new AppError("Unsupported resume storage provider", 503);
  const directory = getLocalDirectory();
  await mkdir(directory, { recursive: true });
  await writeFile(path.join(directory, filename), contents, { flag: "wx" });
  return key;
};

const parseStorageKey = (storageKey: string) => {
  const key = storageKey.startsWith("s3://") ? storageKey.slice("s3://".length) : storageKey;
  const [directory, filename, ...extra] = key.split("/");
  if (directory !== "resumes" || !filename || extra.length > 0 || path.basename(filename) !== filename || !filename.toLowerCase().endsWith(".pdf")) {
    throw new AppError("Resume reference is invalid", 500);
  }
  return { key, filename };
};

export const readResumeObject = async (storageKey: string) => {
  const { key, filename } = parseStorageKey(storageKey);
  let contents: Buffer;
  if (storageKey.startsWith("s3://")) {
    const { client, bucket } = s3();
    try {
      const result = await client.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
      if (!result.Body) throw new AppError("Resume file is unavailable", 404);
      contents = Buffer.from(await result.Body.transformToByteArray());
    } catch (error) {
      if (error instanceof AppError) throw error;
      if (error && typeof error === "object" && "name" in error && error.name === "NoSuchKey") throw new AppError("Resume file is unavailable", 404);
      throw error;
    }
  } else {
    try { contents = await readFile(path.join(getLocalDirectory(), filename)); }
    catch (error) {
      if (error instanceof Error && "code" in error && error.code === "ENOENT") throw new AppError("Resume file is unavailable", 404);
      throw error;
    }
  }
  validatePdf(contents);
  return contents;
};

export const deleteResumeObject = async (storageKey: string) => {
  const { key, filename } = parseStorageKey(storageKey);
  if (storageKey.startsWith("s3://")) {
    const { client, bucket } = s3();
    await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
    return;
  }
  try { await unlink(path.join(getLocalDirectory(), filename)); }
  catch (error) {
    if (!(error instanceof Error && "code" in error && error.code === "ENOENT")) throw error;
  }
};
