const { initRefundTxn } = require("./refundApis");

initRefundTxn(
	"Vendol68359406167913",          
	"kJT40rh8uUl@epW6",               
	"20250730011070000157262501831701289",  
	"Paytm75385144967041965",        
	"1.00"                           
).then(response => {
	console.log("Refund Success Response:");
	console.log(JSON.stringify(response, null, 2));
}).catch(error => {
	console.error("Refund Failed:");
	console.error(error.message);
});
