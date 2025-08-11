const {txnAbortApi} = require('./txnAbortApis');
txnAbortApi(
    "Vendol68359406167913",     
    "kJT40rh8uUl@epW6",
     "25975285"
    ).then(
        response => {
            console.log("Transaction Abort Success:", response);
        }
    ) .catch(error=>{
        console.error("Transaction Abort Failed:", error.message);
    })   