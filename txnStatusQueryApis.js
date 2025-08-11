const https = require("https");
const PaytmChecksum = require("paytmchecksum");


exports.getTransactionStatus = function (
	merchantId,
	merchantKey,
	orderId
) {
	const requestBody = {
		mid: merchantId,
		orderId: orderId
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
					hostname: 'securegw-edc.paytm.in',
					port: 443,
					path: '/v3/order/status',
					method: 'POST',
					headers: {
						'Content-Type': 'application/json',
						'Content-Length': Buffer.byteLength(postData)
					}
				};

				let responseData = "";

				const req = https.request(options, (res) => {
					res.on('data', (chunk) => {
						responseData += chunk;
					});

					res.on('end', () => {
						try {
							const jsonResponse = JSON.parse(responseData);
							resolve(jsonResponse);
						} catch (err) {
							reject(new Error("Failed to parse Paytm status response: " + err.message));
						}
					});
				});

				req.on('error', (error) => {
					console.error("HTTPS Error:", error.message);
					reject(error);
				});

				req.write(postData);
				req.end();
			})
			.catch((error) => {
				console.error("Checksum Generation Error:", error.message);
				reject(error);
			});
	});
};

