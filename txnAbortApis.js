const https = require("https");
const PaytmChecksum = require("paytmchecksum");

function getCurrentTimestamp() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

function generateUniqueTransactionId() {
    const prefix = "Paytm";
    const timestamp = Date.now();
    const randomPart = Math.floor(Math.random() * 90000 + 10000); // 5-digit random
    const uniqueId = String(timestamp % 1000000000000).padStart(10, '0') + randomPart;
    return prefix + uniqueId;
}

exports.txnAbortApi = async function (
    merchantId,
    encryptDecryptKey,
    terminalId,
    
) {
    const orderId = generateUniqueTransactionId();
    const transactionTime = getCurrentTimestamp();

    const requestBody = {
        paytmMid: merchantId,
        paytmTid: terminalId,
        
        merchantTransactionId: "Paytm75456737237512904",
        transactionDateTime: transactionTime,
       
        
    };

    try {
        const checksum = await PaytmChecksum.generateSignature(requestBody, encryptDecryptKey);
        console.log("Generated Checksum:", checksum);
        requestBody.merchantExtendedInfo = {
            autoAccept: "True",
            paymentMode: "CARD"
        };

        const paytmParams = {
            body: requestBody,
            head: {
                version: "3.1",
                requestTimeStamp: transactionTime,
                channelId: "RIL",
                checksum: checksum
            }
        };

        const postData = JSON.stringify(paytmParams);

        const responseData = await new Promise((resolve, reject) => {
            const options = {
                hostname: 'securegw-edc.paytm.in',
                port:443,
                path:'/ecr/abort/txn',
                method:'POST',
              
                headers: {
                    'Content-Type': 'application/json',
                    'Content-Length': Buffer.byteLength(postData)
                }
            };

            const req = https.request(options, (res) => {
                let data = "";
                res.on("data", (chunk) => data += chunk);
                res.on("end", () => {
                    if (res.statusCode === 200) {
                        resolve(data);
                    } else {
                        reject(new Error(`Unexpected HTTP Status: ${res.statusCode}. Response: ${data}`));
                    }
                });
            });

            req.on("error", (err) => {
                reject(new Error(`HTTPS Request Error: ${err.message}`));
            });

            req.write(postData);
            req.end();
        });

        const jsonResponse = JSON.parse(responseData);

        if (jsonResponse.body && jsonResponse.body.resultInfo?.resultStatus === "ACCEPTED_SUCCESS") {
            return jsonResponse;
        } else {
            throw new Error(`Transaction Failed: ${JSON.stringify(jsonResponse)}`);
        }

    } catch (error) {
        console.error("Transaction Error:", error.message);
        throw error;
    }
};