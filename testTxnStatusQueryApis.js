const { getTransactionStatus } = require("./txnStatusQueryApis");

const mid = "Vendol68359406167913";
const key = "kJT40rh8uUl@epW6";
const orderId = "Paytm75144066858844911";

getTransactionStatus(mid, key, orderId)
	.then(response => {
		console.log("Transaction Status Response:");
		console.log(JSON.stringify(response, null, 2));

		const txnId = response?.body?.txnId || "N/A";
		console.log("txnId:", txnId);
	})
	.catch(err => {
		console.error("Transaction Status Error:", err.message);
	});
