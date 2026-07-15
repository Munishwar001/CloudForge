const exec = require("child_process").exec;
const path = require("path");
const fs = require("fs");
const { S3Client, PutObjectCommand } = require("@aws-sdk/client-s3");
const mime = require("mime-types");

const s3 = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

const PROJECT_ID = process.env.PROJECT_ID;

async function init() {
  console.log("Executing script.js");
  const outputdirpath = path.join(__dirname, "output");

  const p = exec(`cd ${outputdirpath} && npm install && npm run build`);

  p.stdout.on("data", (data) => {
    console.log(data.toString());
  });
  p.stderr.on("data", (data) => {
    console.error(data.toString());
  });

  p.on("close", async (code) => {
    console.log(`child process exited with code ${code}`);

    const distFolderPath = path.join(outputdirpath, "dist");
    const distFolderContents = fs.readdirSync(distFolderPath, {
      recursive: true,
    });

    for (filepath of distFolderContents) {
      if (fs.lstat(filepath).isDirectory()) {
        continue;
      }
      const command = new PutObjectCommand({
        Bucket: process.env.AWS_BUCKET_NAME,
        Key: `__outputs/${PROJECT_ID}/${filepath}`,
        Body: fs.createReadStream(path.join(distFolderPath, filepath)),
        contentType: mime.lookup(filepath) || "application/octet-stream",
      });
      await s3.send(command);
    }
    console.log("All files uploaded to S3 successfully.");
    console.log("Done...");
  });
}
