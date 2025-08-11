const https = require("https");
const PaytmChecksum = require("paytmchecksum");


function generateRefundId() {
	const prefix = "Refund";
	const timestamp = Date.now();
	const randomPart = Math.floor(Math.random() * (99999 - 10000 + 1)) + 10000;
	const uniqueNumber = (timestamp % 1000000000000).toString().padStart(10, '0') + randomPart.toString();
	return prefix + uniqueNumber;
}


exports.initRefundTxn = function (
	merchantId,
	merchantKey,
	txnId,
	orderId,
	refundAmount
) {
	const refundId = generateRefundId();

	const requestBody = {
		mid: merchantId,
		txnType: "REFUND",
		txnId: txnId,
		orderId: orderId,
		refId: refundId,
		refundAmount: refundAmount
	};

	return new Promise((resolve, reject) => {
		PaytmChecksum.generateSignature(JSON.stringify(requestBody), merchantKey)
			.then((checksum) => {
				const paytmParams = {
					body: requestBody,
					head: {
						signature: checksum
					}
				};

				const postData = JSON.stringify(paytmParams);

				const options = {
					hostname: 'securegw.paytm.in',
					port: 443,
					path: '/refund/apply',
					method: 'POST',
					headers: {
						'Content-Type': 'application/json',
						'Content-Length': Buffer.byteLength(postData)
					}
				};

				let responseData = "";

				const req = https.request(options, (res) => {
					res.on("data", (chunk) => {
						responseData += chunk;
					});

					res.on("end", () => {
						try {
							const jsonResponse = JSON.parse(responseData);
							const status = jsonResponse.body.resultInfo?.resultStatus;

							if (status === "SUCCESS" || status === "PENDING") {
								resolve(jsonResponse);
							} else {
								reject(new Error("Refund Failed: " + JSON.stringify(jsonResponse)));
							}
						} catch (parseErr) {
							reject(new Error("Failed to parse refund response: " + parseErr.message));
						}
					});
				});

				req.on("error", (error) => {
					console.error("Refund HTTPS Error:", error.message);
					reject(error);
				});

				req.write(postData);
				req.end();
			})
			.catch((error) => {
				console.error("Checksum Error:", error.message);
				reject(error);
			});
	});
};
