const { initPosTxn } = require("./txnInitApis");

initPosTxn(
	"Vendol68359406167913",       
	"kJT40rh8uUl@epW6",           
	"25975285",                   
	"100",                       

).then(response => {
	console.log("POS Payment Success:", response);
}).catch(error => {
	console.error("POS Payment Failed:", error.message);
});
