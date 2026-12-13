const { makeUploadToken } = require("../lib/upload-link");

const [order] = process.argv.slice(2);
if (!order || !process.env.UPLOAD_LINK_SECRET) {
  console.error("Nach bestätigtem Zahlungseingang aufrufen: node scripts/upload-link.js AUFTRAGSNUMMER");
  process.exitCode = 1;
} else {
  try {
    const token = makeUploadToken(order, process.env.UPLOAD_LINK_SECRET);
    console.log("https://www.marketing-cm.at/upload#" + token);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
